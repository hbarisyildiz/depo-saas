# Yol Haritasi

Son guncelleme: 2026-07-12

Bu dokuman uc kaynagin sentezidir:

1. `C:\development\depo` derin incelemesi (senior mimari gozuyle)
2. `depo-saas` derin incelemesi (kod + dokuman tutarliligi)
3. Dunya geneli RFID/WMS SaaS best-practice arastirmasi (Zoho, Cin7, Sortly, Katana, inFlow, Manhattan/Blue Yonder; RAIN RFID / GS1 / EPCIS pratikleri; multi-tenant SaaS mimarisi; MVP kapsam disiplini)

Amac: hem kucuk hem buyuk isletmelere hitap eden, RFID destekli stok kontrol SaaS'ini **kontrollu buyume** ile insa etmek. Onceki donemde `depo` reposunda yasanan kontrol kaybinin tekrarini onlemek bu dokumanin birincil gorevidir.

---

## 1. Durum tespiti ozeti

### 1.1 depo (referans repo)

- 4 gunde 105 commit ile yazilmis: 16k satir NestJS backend (93 endpoint, 23 entity), 14k satir React frontend, 900 satir Android iskeleti.
- **En degerli parca:** RFID ingest hatti — EPC pencere dedupe, RSSI skorlama, idempotent event processor, `tag_states`/`movement_logs` sema tasarimi. Ders kitabi kalitesinde.
- **En buyuk eksik:** Mobil RFID SDK entegrasyonu hic yapilmamis (Chainway bridge tamamen TODO stub). Sistemin ana deger onerisi hic uctan uca dogrulanmadi; tum kalibrasyon esikleri tahmini.
- **Scope creep kaniti:** tek musteri ve tek cihaz yokken eklenenler — enterprise readiness merkezi, 4 paket tier'i + 12 feature flag, ERP webhook outbox, karar motoru, simulasyon/dogruluk servisleri, SLA/incident runbook'lari, 70k EPC benchmark.
- **Kritik teknik riskler:** admin API key frontend bundle'ina gomulu; RLS `FORCE` olmadigi icin fiilen etkisiz; Redis dedupe anahtarlari tenant-scoped degil; `tenants` tablosu yok (tenant sadece string); sema yonetimi TypeORM synchronize + elle SQL karisimi; en karmasik is mantigi (kapi FSM, event processor, decision engine) testsiz.

### 1.2 depo-saas (resmi urun)

- 13 ekranlik statik prototip; `data/components/pages` katmanlamasi tutarli; dokuman disiplini (karar -> kontrat -> plan -> kod zinciri) istisnai seviyede iyi.
- `Urunler / Stoklar / Tekil stok` semantik ayrimi hem dokumanda hem UI dilinde korunmus — domain modelinin en degerli kismi.
- Stoklar ekrani backend'e hazir (adapter + fallback); ancak birkac gercek bug var (Faz 0'da listeli).
- Prototip -> urun gecisi icin hicbir altyapi karari alinmamis: backend yok, auth yok, tenant context hard-coded, package.json/lint/test/CI yok, kontratlar makine-dogrulanamaz markdown.

### 1.3 Dunya pratigi ile kiyas — neyimiz eksik

- **Paketleme:** giris katmani = tek depo + temel akislar; seri/parti takibi ve coklu depo ust katman. RFID'yi giris planina koyan SMB urunu yok — orta katman farklilastiricisi olarak konumlanmali. Solo gelistirici icin 2 (en fazla 3) plan; kademelendirme once kullanici/lokasyon/hacim gibi olculebilir eksenlerde.
- **RFID mimarisi:** sistemin sozlesmesi okuyucu protokolu degil, kendi read-event ingest API'si olmali (HTTP batch; ileride MQTT). Ham okuma append-only log + `tag_state` ayri katman; is olaylari read'lerden turetilir. `rssi` ve `read_count` alanlari birinci gunden tutulmali (stray-read filtresi icin). EPC alaninda hem SGTIN-96 hem tenant-scoped ozel sema desteklenmeli.
- **Stok modeli:** kanitlanmis desen — stok satiri SKU bazinda adet; EPC'li urunlerde adet "present" durumdaki EPC sayisindan turetilir, barkodlu/manuel urunlerde hareketlerle guncellenir. Tek gercek kaynak hareket + tag_state; stok listesi bir read model. (Mevcut STOCK-SUMMARY-CONTRACT bu desenle zaten uyumlu.)
- **Multi-tenancy:** shared schema + `tenant_id` + Postgres RLS (FORCE ile) bu olcek icin acik varsayilan. `tenants` tablosu birinci gunden var olmali.
- **Solo gelistirici icin erken YAPILMAYACAKLAR (kaynak dogrulamali):** billing otomasyonu (10+ odeyen musteriye kadar manuel), derin RBAC (2 rol yeter), her tiklamayi loglayan audit, LLRP/sabit okuyucu stack'i (donanim + musteri kaniti gelene kadar), 3+ plan matrisi.
- **Erken YAPILACAKLAR:** ince is-olayi audit'i (hareket-temelli model bunu bedavaya verir), server-side plan kontrolu tek `can(tenant, feature)` fonksiyonunda, contract-first API (OpenAPI) + mock ile donanimdan bagimsiz ilerleme.

---

## 2. Stratejik kararlar

### K1 — depo dondurulur

`depo` artik salt referans kutuphanesidir. Icine yeni ozellik yazilmaz; sadece okunur. Gerekce: kritik guvenlik hatalari mimariye gomulu (admin key, RLS, Redis scoping), 4 gunluk uretimin dogal borcu tasinabilir degil. **Kod degil, desen ve sema tasinir** (hasat listesi: Bolum 4).

Not: STOCK-SUMMARY-IMPLEMENTATION-PLAN'in "endpoint'i depo backend'ine yaz" adimi bu kararla degisir — endpoint yeni backend'e yazilir (K2).

### K2 — resmi backend depo-saas icinde sifirdan kurulur

`backend/` klasoru olarak, NestJS + PostgreSQL + TypeORM (asinalik ve dogrudan desen hasadi icin ayni stack) ama birinci gunden dogru temellerle:

- `tenants` tablosu ve tenant yasam dongusu
- shared schema + `tenant_id` + RLS `FORCE ROW LEVEL SECURITY` + uygulama icin tablo-sahibi-olmayan DB rolu
- TypeORM migration altyapisi (synchronize kapali, elle SQL yok)
- secret'lar icin fallback yok; admin islevleri ayri authenticated yuzeyde, asla frontend bundle'inda
- Redis kullanilirsa tum anahtarlar tenant-prefix'li

### K3 — tek is akisi MVP

MVP tek dongudur: **urun tanimla -> giris/cikis yap -> stok listesini gor -> hizli sayim yap** (manuel + barkod). Bu dongu gercek backend ile uctan uca calismadan baska hicbir ozellik eklenmez. EPC/tekil katman veri modelinde birinci gunden hazir durur ama UI'da minimal kalir.

### K4 — RFID contract-first ilerler

Donanim gelmeden RFID kodu yazilmaz; sozlesme yazilir:

- `POST /read-events` (batch) OpenAPI kontrati: `deviceId, antenna, epc, rssi, readCount, timestampUtc, clientEventId`
- Mock/simulator ile UI ve ingest dogrulanir
- Gercek SDK entegrasyonu (Chainway/Zebra el terminali) donanim eldeyken, tek cihazla, tek musteride yapilir
- Sabit okuyucu / LLRP / MQTT koprusu ancak odeyen musteri kaniti sonrasi

### K5 — paketleme: 2 plan + eklenti

- **Basic:** tek depo, temel akislar, barkod + manuel, sinirli kullanici
- **Pro:** RFID/tekil takip, coklu kullanici, gelismis rapor
- Buyuk isletme ihtiyaci geldiginde 3. plan veya eklenti (add-on) modeli; simdiden matris kurulmaz
- Enforcement: tenant kaydinda `plan` alani + kucuk entitlement haritasi (`maxUsers`, `maxLocations`, `rfidEnabled`), tek `can(tenant, feature)` fonksiyonu, server-side

### K6 — stok modeli: hareket-temelli read model

- `movements` append-only (ayni zamanda is-olayi audit'i)
- `inventory` / stok ozeti turetilmis goruntu
- EPC'li urunlerde adet `tag_states.present` sayisindan, digerlerinde hareket toplamindan
- Tam event-sourcing framework'u kurulmaz; bu iki-tablo disiplini yeterli

### K7 — buyume bariyerleri (scope-creep sigortasi)

Bolum 5'teki kurallar her yeni is icin on kosuldur.

---

## 3. Fazli plan

### Faz 0 — Hijyen (mevcut prototip, ~1-2 gun)

Bulunan hatalarin duzeltilmesi ve dokuman senkronu:

1. `src/pages/stocks-page.js` — AbortController yarisi: `finally` icinde `activeRequest` yalnizca kendi istegine aitse sifirlanmali
2. `src/pages/unique-stock-page.js:43-48` — bilinmeyen/bos `productId`'de "tum urunleri goster" fallback'i **bos-state**'e cevrilmeli (katman ayrimi kuralinin ihlali); ayni sekilde `stock-trace-page.js`'in sessizce `ilc-001`'e dusmesi
3. `escapeHtml` katmani — adapter backend verisini `innerHTML`'e ham geciriyor; gercek endpoint baglanmadan once sart
4. Filtre normalizasyonu — taninmayan status/rfid degerleri backend'e aynen gitmemeli (`all`'a dus veya select'e gec); status/location/rfid inputlarina da debounce
5. Olu kod temizligi — kok `app.js`, `stocks-page.js` icindeki eski fallback kopyalari (`hasRfid` basan render dahil)
6. Dokuman senkronu — SCREEN-CONTRACTS ve BASIC-API-BACKLOG'daki `hasRfid` kalintilari, SESSION-HANDOFF'un 6ec1d40 sonrasina guncellenmesi, README slice listesi

Kabul: tum ekranlar calisir, dokumanlar kodla tutarli, bilinen bug listesi bos.

### Faz 1 — Backend cekirdegi (tek akis, ~2-4 hafta dilimler halinde)

Her dilim ayri commit/kontrat; siralama:

1. **Iskelet:** NestJS + Postgres + migration altyapisi + docker-compose (dev); `tenants`, `users` tablolari; JWT auth (2 rol: owner/member); RLS FORCE + ayri DB rolu
2. **Master data:** `products` CRUD (urun adi/kodu/barkod/kategori/birim/rfidPolicy)
3. **Hareket + stok:** `movements` (append-only) + `inventory` read model; giris/cikis yazma akisi
4. **Ilk okuma dilimi:** `GET /inventory/stock-summary` — mevcut kontrata gore (STOCK-SUMMARY-CONTRACT.md); OpenAPI semasi yazilir, kontrat markdown'dan makine-dogrulanabilir hale gelir
5. **Frontend baglantisi:** `stocks.html` adapter'i gercek endpoint'e baglanir (apiConfig); login + tenant context frontend'e girer (hard-coded "Nova Eczanesi" gider)
6. **Ikinci okuma dilimi:** `GET /inventory/stock-summary/:productId` + `GET /customer/dashboard-summary`

**Paralel is kolu — frontend'in urunlesmesi (karar 6.1):** backend dilimleriyle es zamanli olarak `frontend/` altinda Vite + TS yapisi kurulur; ekranlar mevcut gorsel dil ve data/components/pages ayrimi korunarak tasinir. Statik prototip, tasinan her ekran icin referans olarak kalir ve faz sonunda emekli edilir. Once en olgun ekran (Stoklar) tasinir; adapter katmani TS'e cevrilirken escapeHtml/tip duzeltmeleri kalici cozume kavusur.

Bu fazda YAPILMAYACAKLAR: RFID ingest implementasyonu (sadece OpenAPI kontrati yazilir), coklu depo, operator workspace, billing, bildirim, rapor motoru.

Kabul: tek akis (urun tanimla -> giris/cikis -> stok listesi -> sayim) gercek veriyle, gercek login'le, iki rol ile calisiyor; her tabloda `tenant_id`; migration'lar temiz; stok listesi pilot olcek hacimde (on binlerce hareket) akici — buyuk depo pilotu nedeniyle performans kabul kriteridir.

### Faz 2 — Gercek kullanim dogrulamasi

- Ilk pilot musteri (veya kendi deposu) ile manuel + barkod akisi canli kullanilir
- Hizli sayim ekrani gercek sayim oturumu modeliyle baglanir (`count_sessions`)
- Ince is-olayi audit goruntusu (hareket log'undan turetilen "kim ne yapti" listesi)
- Deployment: tek VPS + docker-compose + yedekleme; CI (lint + test + migration verify — depo'daki CI deseninden hasat)

Kabul: bir isletme gunluk stok operasyonunu sistemde yurutebiliyor; veri kaybi/yedekleme senaryosu test edilmis.

### Faz 3 — RFID dilimi (cihazlar teslim alinir alinmaz baslar)

- El terminali SDK entegrasyonu (Chainway/Zebra) — depo'daki Android offline kuyruk deseni (Room + WorkManager + clientEventId idempotency) hasat edilir, SDK stub'i degil
- `POST /read-events` ingest: depo'dan dedupe/RSSI skorlama algoritmalari + event processor transaction deseni sadelestirilerek tasinir (gate/anomaly dallari atilir)
- `tag_states` + EPC-urun esleme/encode akisi; `Tekil stok` ekrani gercek veriye baglanir
- RFID'li hizli sayim: lokasyonda gorulen EPC seti vs beklenen set; "okunamadi != kayip" ayrimi UI'da (tekrar tarama akisi)
- Kalibrasyon esikleri (dedupe penceresi, debounce, RSSI) gercek cihazla olculur — tahmini degerle prod'a cikilmaz

Bu fazda YAPILMAYACAKLAR: sabit okuyucu, kapi FSM, LLRP/MQTT, karar motoru, anomali motoru.

Kabul: bir el terminaliyle gercek etiketli urunlerde giris + sayim uctan uca calisiyor; dogruluk olcumu yapilmis.

### Faz 4 — Buyume katmani (musteri kaniti geldikce, sirasi kanita gore)

Tetikleyici -> ozellik eslemesi (tetikleyici gerceklesmeden baslanmaz):

- 2+ depolu musteri talebi -> coklu depo
- Saha personeli yogun musteri -> operator workspace (sade terminal akislari)
- 10+ odeyen musteri -> billing otomasyonu (iyzico/Stripe), self-service plan
- Sevkiyat dogrulama talebi -> manifest karsilastirma (depo'daki mantik referans; EPC listeleri jsonb degil tablo olarak)
- Kapi/gecis otomasyonu talebi -> sabit okuyucu + MQTT + FSM (depo'daki FSM referans, bu kez testli)
- Kurumsal musteri kapida -> derin RBAC, audit export, SGTIN/GS1 tam uyum, EPCIS ihraci

---

## 4. depo'dan hasat listesi (oncelik sirali)

| # | Varlik | Kaynak | Nasil |
|---|---|---|---|
| 1 | EPC pencere dedupe + RSSI skorlama algoritmalari | `backend/src/modules/rfid/algorithms/` (~142 satir, saf) | Faz 3'te dogrudan tasi |
| 2 | `tag_states` + `movement_logs` sema tasarimi | `database/entities/` | Faz 1/3 migration'larina referans (composite PK, version column, occurredAt/On cifti, rssi/antennaPort, index seti) |
| 3 | Event processor transaction deseni | `rfid-event-processor.service.ts:97-282` | Faz 3'te sadelestirerek (idempotency + tag->state senkronu; gate/anomaly dallari atilir) |
| 4 | Redis ingest desenleri + reader-tipi kalibrasyon profilleri | `rfid-ingestion.service.ts`, docker-compose env | Faz 3'te tenant-prefix eklenerek |
| 5 | Device auth modeli (bcrypt secret, allowedReaderIds, rotate) | `device-auth.service.ts` + DEVICE-ONBOARDING-CHECKLIST | Faz 3 |
| 6 | Android offline kuyruk mimarisi | `ScanSessionManager.kt`, `RfidSyncWorker.kt` | Faz 3 (desen; stub degil) |
| 7 | Tenant stamping subscriber'lari + RLS migration | `tenant-stamp.subscriber.ts`, `003_multi_tenant_rls.sql` | Faz 1'de FORCE + ayri rol duzeltmesiyle |
| 8 | CI deseni (lint/typecheck/test/migration-verify) | `.github/workflows/ci.yml` | Faz 2 |
| 9 | Cursor pagination + retention cron + partitioning | migrations 009-011, `movement-retention.cron.ts` | Faz 4 (hacim gelince) |
| 10 | Benchmark/seed scriptleri (70k EPC) | `backend/scripts/*.mjs` | Faz 3/4 dogrulama |

Tasinmayacaklar: enterprise modulu, decision/simulation/accuracy servisleri, ERP outbox, snapshot delta sistemi, 4-tier paket matrisi, 1000+ satirlik sayfa/servis dosyalari.

---

## 5. Scope-creep bariyerleri (disiplin kurallari)

Her yeni is su filtreden gecer:

1. **Tetikleyici kurali:** Faz 4 listesindeki ozellikler tetikleyicisi gerceklesmeden baslanmaz. "Nasilsa lazim olacak" gecerli tetikleyici degildir.
2. **Dilim kurali:** hicbir dilim tek oturumda tamamlanamayacak kadar buyuk tanimlanmaz; her dilimin yazili kabul kriteri vardir (mevcut STOCK-SUMMARY plani ornek sablondur).
3. **Kontrat kurali:** backend'e dokunan her dilim once kontrat (OpenAPI/markdown), sonra kod.
4. **Donanim kurali:** gercek cihazla dogrulanmamis RFID davranisi "bitti" sayilmaz; esik degerleri tahminle prod'a girmez.
5. **Musteri kurali:** ayni anda en fazla 1 "musterisiz ozellik" (kanitsiz yatirim) acik olabilir.
6. **Dokuman kurali:** dilim biterken SESSION-HANDOFF guncellenir; dokuman-kod driftine izin verilmez (depo-saas'in en guclu sigortasi dokuman disiplinidir).
7. **Repo kurali:** depo'ya yeni ozellik yazilmaz; ayni ozellik iki repoda paralel yasamaz (REPO-ROLES).

---

## 6. Netlesen kararlar (2026-07-12)

1. **Frontend:** backend ile ayni anda gercek build'li yapiya gecilir (Vite + TS, mevcut ekran dili ve data/components/pages ayrimi korunarak) — Faz 1'in paralel is kolu.
2. **Donanim:** RFID el terminali siparis edildi, teslimat bekleniyor. Faz 3 cihazlar gelir gelmez baslar; o zamana kadar RFID tarafinda yalnizca kontrat + mock (K4).
3. **Pilot musteri:** hazir — buyuk bir depo. Proje zaten bu aday icin baslatildi. Sonuc: hacim birinci gunden gercek olacak; pagination, index ve sorgu performansi Faz 1'de "sonraya birakilabilir" degil, kabul kriteridir. (Tek depo varsayimi korunur; "buyuk" olan lokasyon sayisi degil hacim.)
4. **Deployment hedefi (hala acik):** VPS + docker-compose ilk faz icin yeterli mi, yoksa yonetilen DB tercih mi? Faz 2 oncesi netlesmeli.
