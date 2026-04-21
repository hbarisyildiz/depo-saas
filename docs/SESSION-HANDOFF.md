# Session Handoff

Son guncelleme: 2026-04-21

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

Not:

- `b42b106` sonrasi platform icin eklenen ust akis cubugu begenilmedi ve geri cikarildi.
- Yani su an hedef durum: global platform flow bar yok.
- Customer tarafinda ortak sol menu var.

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

- `finder` metinleri
- `stock-trace` metinleri
- platform shell'in kaldirilmasi
- docs backlog dosyalari

## 10. Bir sonraki mantikli teknik adimlar

Sira onerisi:

1. Customer ve platform prototipini gorsel olarak dondur
2. Data contractlari netlestir
3. `depo` backend ile ilk read-only summary endpoint baglantilarini planla
4. Ilk baglanacak endpoint olarak `GET /inventory/stock-summary` ile basla
5. Sonra `GET /inventory/stock-summary/:productId`
6. Sonra `GET /customer/dashboard-summary`

## 11. Yeni birisi projeye girerse neyi bilmeli

- Bu repo throwaway mockup degil.
- Burasi yeni resmi urun repo'sudur.
- `depo` referans alinacak ama resmi hedef olmayacak.
- Tasarim ve ekran dili "RFID sistemi" degil "stok sistemi" gibi konusmali.
- Basic pakette alarm dili degil sade uyari dili kullanilmali.
- `Urunler / Stoklar / Tekil stok` ayrimi bozulmamalidir.
