# Session Handoff

Son guncelleme: 2026-07-12

Bu dosya, `depo-saas` projesi ayri bir IDE/pencere olarak acildiginda prompt gecmisi olmadan da calismaya devam etmek icin hazirlandi.

## 1. Repo amaci

Bu repo yeni urunun resmi repo'sudur.

Amac:

- `C:\development\depo` icindeki mevcut RFID + WMS bilgisinden faydalanmak
- ama yeni urunu kontrollu sekilde `depo-saas` icinde insa etmek
- paket, tenant, workspace ve onboarding katmanini kalici olarak burada toplamak

Kisa tanim:

- `depo` = referans domain kaynagi
- `depo-saas` = yeni resmi urun

## 2. Bugune kadar netlesen ana urun kararlari

### 2.1 Ticari model

- Sistem sahibi platform owner sensin.
- Musteri = 1 tenant
- Paket secimi musteri tarafindan degil, platform tarafindan yapilir.
- Deployment profile, paketten ayri bir kavramdir.
- Ilk fazda billing otomasyonu yok; ac/kapat ve takip manuel olabilir.

### 2.2 Workspace ayrimi

- Platform workspace = musteri acma, paket atama, destek, saglik, owner takibi
- Customer workspace = musteri admininin gunluk stok operasyonu
- Operator workspace = daha sonra gelecek sade saha/terminal akislar

### 2.3 Basic paket hedefi

Basic paket:

- tek depo
- sade web-first WMS hissi
- RFID zorunlu degil
- barkod + manuel + RFID birlikte yasayabilir
- kullaniciyi yormayan is akislarina odaklanir

Customer tarafinda temel ekranlar:

- mini dashboard
- stoklar
- urunler
- giris / cikis
- son gorulme
- tekil stok
- hizli sayim

## 3. En kritik domain ayrimi

Bu repo icinde en onemli netlestirme su oldu:

### `Urunler`

- urun karti / master data
- urun adi
- urun kodu
- barkod
- kategori
- birim
- RFID politikasi

### `Stoklar`

- urun bazli operasyonel stok ozeti
- toplam adet
- alan / son iz ozeti
- RFID'li / RFID'siz dagilim
- son hareket

### `Tekil stok`

- her fiziksel birim ayri satir
- EPC / tekil kimlik burada anlamli
- fiziksel urun izi burada takip edilir

Kural:

- urun seviyesinde tekil EPC gosterilmez
- stok ozeti seviyesinde tek bir birimin izi tum urunun izi gibi anlatilmaz
- tekil takip gerekiyorsa `Tekil stok` ekranina gecilir

## 4. Ekran durumu

### Platform

- [index.html](../index.html)
- [onboarding.html](../onboarding.html)
- [customer-detail.html](../customer-detail.html)
- [package-features.html](../package-features.html)
- [support-health.html](../support-health.html)

### Customer

- [customer-home.html](../customer-home.html)
- [stocks.html](../stocks.html)
- [products.html](../products.html)
- [unique-stock.html](../unique-stock.html)
- [entry-exit.html](../entry-exit.html)
- [finder.html](../finder.html)
- [stock-trace.html](../stock-trace.html)
- [quick-count.html](../quick-count.html)

## 5. Kod organizasyonu

Referans pattern:

- `src/data/*`
- `src/components/*`
- `src/pages/*`

Bu pattern'e tasinmis ekranlar:

- customers
- onboarding
- customer detail
- package features
- support health
- customer home
- stocks
- products
- entry / exit
- finder
- stock trace
- quick count
- unique stock

Ortak customer kabugu:

- [customer-shell.js](../customer-shell.js)
- [src/data/customer-context.js](../src/data/customer-context.js)

## 6. Docs sirasi

Detaya inmek icin:

1. [README.md](../README.md)
2. [IMPLEMENTATION-ORDER.md](./IMPLEMENTATION-ORDER.md)
3. [SCREEN-CONTRACTS.md](./SCREEN-CONTRACTS.md)
4. [BASIC-DATA-MAPPING.md](./BASIC-DATA-MAPPING.md)
5. [BASIC-API-BACKLOG.md](./BASIC-API-BACKLOG.md)

## 7. Son bilinen checkpointler

Onemli commitler:

- `197194a` Create SaaS prototype and fix stocks page rendering
- `bfd3258` Migrate customer workflow screens into shared app structure
- `b42b106` Clarify stock layers and add shared platform shell
- `6ec1d40` Wire stocks screen to stock-summary adapter and thread productId across screens
- `cc8271a` Add product roadmap synthesizing depo review, depo-saas review and market research

Not:

- `b42b106` sonrasi platform icin eklenen ust akis cubugu begenilmedi ve geri cikarildi.
- Yani su an hedef durum: global platform flow bar yok.
- Customer tarafinda ortak sol menu var.
- `6ec1d40` ile `Stoklar` ekrani `src/data/stock-summary-api.js` adapter'i uzerinden
  `GET /inventory/stock-summary` endpoint'ine baglanmaya hazir hale geldi
  (endpoint yoksa statik veriye fallback yapar).
- 2026-07-12 itibariyla stratejik plan [ROADMAP.md](./ROADMAP.md) icindedir;
  yeni ise baslamadan once o dosya okunmalidir. Ozet kararlar: `depo` donduruldu
  (kod degil desen/sema tasinir), resmi backend `depo-saas` icinde sifirdan kurulacak,
  frontend ayni fazda gercek build'li yapiya gececek, RFID dilimi cihazlar
  teslim alininca baslar, pilot musteri buyuk bir depo.

## 8. Calisma ilkesi

Dogru calisma sekli:

1. Yeni is once `depo-saas` icinde dusunulur
2. Gerekirse `depo` icinde benzer akis incelenir
3. Uygulama karari `depo-saas` icinde verilir
4. Kalici source of truth `depo-saas` olur

Kural:

- ayni ozelligi iki repoda paralel source of truth yapma

## 9. Su an dikkat edilmesi gereken local durum

Bu repo bazen `depo` penceresinden yonetildigi icin, prompt gecmisi dogrudan `depo-saas` penceresinde gorunmeyebilir.

Bu durumda:

- once bu dosyayi oku
- sonra `git status` ile local degisiklikleri gor
- sonra ilgili ekrani acip kontrol et

Ozellikle son turda degisen alanlar:

- `Stoklar` ekraninin adapter katmani ve filtre/state yonetimi
- `productId` gecisleri (stocks -> unique-stock / stock-trace)
- Faz 0 hijyen duzeltmeleri (abort yarisi, bos-state'ler, escapeHtml, olu kod)
- [ROADMAP.md](./ROADMAP.md) eklenmesi ve dokuman senkronu

## 10. Bir sonraki mantikli teknik adimlar

Guncel ve baglayici siralama [ROADMAP.md](./ROADMAP.md) Bolum 3'tedir. Ozet:

1. Faz 0 (hijyen) tamamlandi — 2026-07-12
2. Faz 1 / Dilim 1 tamamlandi — backend iskeleti: NestJS + Postgres, tenants/users,
   FORCE RLS + depo_app rolu, JWT auth (owner/member), TenantDbService, /health
3. Faz 1 / Dilim 2 tamamlandi — products CRUD ([PRODUCTS-CONTRACT.md](./PRODUCTS-CONTRACT.md)),
   e2e testli (rol + tenant izolasyonu dahil), seed'de 4 demo urun
4. Faz 1 / Dilim 3 tamamlandi — movements + inventory ([MOVEMENTS-CONTRACT.md](./MOVEMENTS-CONTRACT.md)):
   append-only hareket kaydi (DB seviyesinde UPDATE/DELETE grant'siz), atomik stok
   guncelleme, negatif stok yasagi, member yazabilir; 6 e2e test
5. Faz 1 / Dilim 4 tamamlandi — `GET /inventory/stock-summary`
   ([STOCK-SUMMARY-CONTRACT.md](./STOCK-SUMMARY-CONTRACT.md)): quantity inventory'den,
   traceSummary movements'tan (lateral join), attention basit kural (stok 0 -> review).
   RFID oncesi kisit: rfidSummary hep manual; tagged/mixed filtreleri bos doner.
6. Faz 1 / Dilim 5 tamamlandi — frontend baglama: login.html + src/data/auth.js
   (localStorage oturumu) + api-config.js; stocks.html artik token'li fetch ile gercek
   endpoint'ten okuyor, token yoksa/401'de demo fallback korunuyor; customer context
   login sonrasi gercek tenant adini gosteriyor
7. Faz 1 / Dilim 6 tamamlandi — `GET /inventory/stock-summary/:productId`
   (kontrat Bolum 11): liste satiri modeli + firstMovementAt + son 10 hareket;
   yanlis tenant/olmayan urun 404. Stok detayi ekraninin veri kaynagi hazir.
8. Faz 1 / Dilim 7 tamamlandi — stock-trace.html detay endpoint'ine bagli (bos-state
   duzeltmeleriyle); entry-exit.html gercek POST /movements'a bagli: urun listesi
   API'den, giris/cikis kaydi canli stok defterine yazar, oturum yoksa uyarir.
9. Faz 1 / Dilim 8 tamamlandi — GET /customer/dashboard-summary (DASHBOARD-SUMMARY-CONTRACT.md)
   + customer-home.html canli veriye bagli (toplam urun/stok, bugunku islemler,
   sifir stok uyarisi, son hareket).
10. Faz 1 / Dilim 9 tamamlandi — count-sessions API (COUNT-CONTRACT.md): oturum ac,
    sayim gir (upsert), complete farklari movements defteri uzerinden uygular
    (ayri duzeltme tablosu yok), cancel hicbir sey uygulamaz; 21 e2e test yesil.
    quick-count.html henuz bagli DEGIL — siradaki frontend isi.
11. Faz 1 / Dilim 10 tamamlandi — quick-count.html count-sessions API'sine bagli:
    oturum baslat, sayim gir (eslesti/eksik/beklenmeyen anlik), tamamla/iptal;
    tamamlama stok duzeltmelerini uygular. Sayfa kodu canli API'ye karsi dogrulandi.
12. Faz 1 / Dilim 11 tamamlandi — products.html PRODUCTS API'sine bagli: liste +
    arama/durum filtresi canli, yan panel gercek olustur/duzenle/arsivle formu
    (owner; member 403 mesaji gorur). Tum musteri ana ekranlari artik canli.
13. Faz 1 / Dilim 12 basladi — frontend/ altinda Vite + TS (MPA) kuruldu:
    lib (api/auth/html/format) + customer-shell + login + Stoklar tasindi,
    strict TS ile build yesil. Dev: http://localhost:5173 (statik prototip 4173'te).
14. Faz 1 / Dilim 13 tamamlandi — kalan 7 musteri ekrani Vite+TS'e tasindi
    (customer-home, products, entry-exit, quick-count, stock-trace, unique-stock,
    finder). Tum customer workspace artik frontend/ altinda; tsc strict + vite
    build temiz; 8 ekran gercek Chromium'da (Playwright) canli veriyle sifir
    konsol hatasiyla dogrulandi. unique-stock/finder durust RFID-bekliyor bos-state.
15. Siradaki: eski kok prototipin emekliye ayrilmasi (veya salt-demo olarak isaretlenmesi),
    deployment (VPS + docker-compose), ve RFID icin cihaz bekleniyor (Faz 3).
5. Paralel: frontend'in Vite + TS yapisina tasinmasi (once Stoklar ekrani)
6. Faz 2: pilot musteri (buyuk depo) ile gercek kullanim
7. Faz 3: RFID dilimi — cihazlar teslim alininca

Dev calistirma: [backend/README.md](../backend/README.md); demo giris
tenant=nova, sahip@nova.local / nova-demo-2026 (owner), calisan@nova.local (member).

Not: Eski plandaki "endpoint'i `depo` backend'ine yaz" adimi ROADMAP karari K1/K2 ile
degisti; endpoint yeni `depo-saas` backend'ine yazilacak.

## 11. Yeni birisi projeye girerse neyi bilmeli

- Bu repo throwaway mockup degil.
- Burasi yeni resmi urun repo'sudur.
- `depo` referans alinacak ama resmi hedef olmayacak.
- Tasarim ve ekran dili "RFID sistemi" degil "stok sistemi" gibi konusmali.
- Basic pakette alarm dili degil sade uyari dili kullanilmali.
- `Urunler / Stoklar / Tekil stok` ayrimi bozulmamalidir.
