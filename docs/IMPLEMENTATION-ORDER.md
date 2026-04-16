# Implementation Order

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

## 2. Customer Core Flow
- Mini dashboard
- Stoklar
- Urunler
- Giris / cikis
- Son gorulme
- Stok detayi
- Hizli sayim

Neden sonra burasi:
- asıl urun degeri burada
- starter paket deneyimi burada kuruluyor

## 3. Shared App Foundation
- sol menu shell
- topbar / panel-head aksiyon standardi
- detail rail davranisi
- toast / demo action feedback

## 4. Data Contracts
- customer summary
- stock list item
- product list item
- stock trace item
- quick count session summary
- support risk summary

## 5. Real Frontend Transition
- platform ekranlarini component bazli tasima
- customer ekranlarini component bazli tasima
- static demo data yerine mock store
- sonra API baglama
