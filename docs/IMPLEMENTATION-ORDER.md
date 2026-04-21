# Implementation Order

## Product direction
- this repo should always move closer to the real `C:\development\depo` application
- priority is not just screen completion; it is proving the SaaS workspace split and package-based selling model
- every new screen should be attributable to one of three user types: platform, customer admin, operator

## 1. Platform Flow
- Musteriler
- Yeni musteri / onboarding
- Musteri detayi
- Paket ve yetenekler
- Destek ve saglik

Neden once burasi:
- tenant olusturma
- paket atama
- owner paneli
- destek akisi
- ticari teslim akisini platform tarafinda toplama

## 2. Customer Core Flow
- Mini dashboard
- Stoklar
- Urunler
- Giris / cikis
- Son gorulme
- Stok detayi
- Tekil stok
- Hizli sayim

Neden sonra burasi:
- asil urun degeri burada
- starter paket deneyimi burada kuruluyor
- `depo` cekirdeginin musteriye satilan hali burada gorunur

## 3. Operator Workspace
- operator home
- sade giris / cikis
- sade urun bul
- sade hizli sayim

Neden burada:
- ayni cekirdegin farkli rol icin nasil paketlendigi burada gorunur
- mobil/terminal odakli akislar ayri bir is masasi ister
- customer admin ile operator deneyimi ayrismadan SaaS modeli tamamlanmis sayilmaz

## 4. Shared App Foundation
- workspace-aware shell
- topbar / panel-head aksiyon standardi
- detail rail davranisi
- toast / demo action feedback
- package / profile / role badge dili

## 5. Data Contracts
- customer summary
- stock list item
- product list item
- stock trace item
- unique stock item
- quick count session summary
- support risk summary
- operator task summary

## 6. Real Frontend Transition
- platform ekranlarini component bazli tasima
- customer ekranlarini component bazli tasima
- operator ekranlarini component bazli tasima
- static demo data yerine mock store
- sonra `depo` API ve auth/tenant context baglama
