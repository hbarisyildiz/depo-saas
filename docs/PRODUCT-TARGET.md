# Product Target

Son guncelleme: 2026-04-21

## 1. Ne kuruyoruz

Adim adim gelistirilen bir `Depo SaaS` sistemi kuruyoruz.

Bu urun:

- tenant bazli calisir
- farkli paketlerle satilir
- ayni cekirdekten farkli yetenek seviyeleri acar
- platform owner, musteri ve operator icin ayri deneyimler sunar

Bu bir demo RFID paneli degil.
Bu bir stok ve depo operasyon urunudur.
RFID bu urunu guclendiren katmandir, urunun kendisi degildir.

## 2. Iki repo rolu

Bu bolumdeki karar artik gecici degil, resmidir.

### `depo`

Bu repo referans cekirdektir.

Burada bulunanlar:

- backend domain mantigi
- tenant yapisi
- auth ve rol mantigi
- RFID ingest
- movement / tag state omurgasi
- inventory ve stock davranisi
- gozlemlenebilirlik ve operasyonel temel

Kisa tanim:

- `depo` = referans motor

### `depo-saas`

Bu repo yeni urunun resmi repo'sudur.

Burada netlesen seyler:

- paket mantigi
- workspace ayrimi
- onboarding
- platform owner deneyimi
- customer admin deneyimi
- operator deneyimi
- ekran sozlesmeleri
- backend'e nasil baglanacagimiz
- yeni kodun ve yeni mimarinin birikecegi yer

Kisa tanim:

- `depo-saas` = resmi urun repo'su

## 3. Ana ticari hedef

Tek bir WMS/RFID cekirdeginden:

- farkli seviyelerde satilabilen
- kucukten buyuge farkli isletmelere uyarlanabilen
- paket ve capability mantigi ile acilip kapanabilen
- platform owner tarafindan yonetilebilen

bir SaaS urun cikarmak.

## 4. Paket mantigi

Paketler:

- `BASIC`
- `STANDARD`
- `PROFESSIONAL`
- `ENTERPRISE`

Paket sadece fiyat etiketi degildir.
Paket su konulari da belirler:

- hangi moduller acik
- hangi akislar sade veya sikidir
- kac depo / cihaz / kullanici desteklenir
- ne kadar operasyon derinligi vardir
- musteri neyi gorebilir

## 5. Workspace modeli

### Platform workspace

Platform owner ve ic ekip kullanir.

Amaclar:

- musteri acmak
- tenant hazirlamak
- paket atamak
- deployment profile belirlemek
- destek ve saglik izlemek
- override vermek

### Customer workspace

Musteri admini kullanir.

Amaclar:

- stoklari gormek
- urun kartlarini yonetmek
- giris / cikis yapmak
- hizli sayim yapmak
- son gorulme ve stok izini takip etmek

### Operator workspace

Daha sade saha akislarina ayrilacak.

Amaclar:

- hizli operasyon
- az karar
- saha/terminal odakli akis

## 6. Temel urun ilkeleri

### 6.1 Urun dili

Ekranlar:

- teknik RFID diliyle degil
- stok ve depo operasyon diliyle konusmali

### 6.2 Basitlik once gelir

Ozellikle `BASIC` paket:

- sade olmali
- kullaniciyi yormamali
- web-first ilerleyebilmeli
- barkod + manuel + RFID birlikte yasayabilmeli

### 6.3 Katmanlar karismamali

Bu ayrim korunur:

- `Urunler` = master data
- `Stoklar` = urun bazli stok ozeti
- `Tekil stok` = fiziksel birim / EPC seviyesi

### 6.4 Mevcut cekirdek cope atilmaz

`depo` reposundaki domain bilgisi korunur.

Yaklasim:

- rewrite degil
- kontrollu urunlestirme ve yeniden cerceveleme
- ama uygulama hedefi `depo-saas` icinde toplanir

## 7. Gelistirme yontemi

Izlenecek sira:

1. `depo-saas` icinde urun kararlarini ve ekran sozlesmelerini dondur
2. `depo` icinde benzer davranislar varsa incele
3. Gerekli read-model ve summary endpointlerini yeni resmi urun yonunde kur
4. Ekranlari gercek backend verisine bagla
5. Paket ve rol davranislarini gercek hale getir
6. Sonra operator workspace ve ileri paketleri derinlestir

## 8. Ilk teknik hedef

Ilk gercek backend baglama adimi:

- `GET /inventory/stock-summary`

Neden:

- `Stoklar` ekranini gercek veriye baglar
- urun/stok/tekil stok ayrimini bozmadan ilerler
- write flow acmadan deger uretir
- sonraki endpoint olan `GET /inventory/stock-summary/:productId` icin zemin hazirlar

## 9. Kisa karar cumlesi

Bu proje, `depo` reposunu referans alarak `depo-saas` icinde farkli paketlerde satilabilen gercek bir depo SaaS urunu kurma calismasidir.
