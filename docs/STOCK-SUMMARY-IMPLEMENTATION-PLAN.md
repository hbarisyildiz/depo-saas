# Stock Summary Implementation Plan

Son guncelleme: 2026-04-21

Bu plan, [STOCK-SUMMARY-CONTRACT.md](./STOCK-SUMMARY-CONTRACT.md) icindeki read-only sozlesmeyi gercek implementasyon adimlarina indirir.

Hedef:

- ilk baglanacak customer workspace endpoint'ini netlestirmek
- `Stoklar` ekranini gercek veriye baglamak
- sonraki adim olan `GET /inventory/stock-summary/:productId` icin temiz bir zemin hazirlamak

## 1. Slice tanimi

Bu ilk slice yalnizca sunu kapsar:

- `GET /inventory/stock-summary`

Bu slice sunlari kapsamaz:

- schema degisikligi
- write flow
- item-level EPC response
- multi-warehouse UX
- anomaly engine

Kural:

- urun seviyesi stok ozeti uret
- tekil birim semantigine inme

## 2. Beklenen cikti

Bu adim bittiginde:

- `stocks.html` demo datadan degil gercek backend read modelinden beslenebilir
- UI `Urunler / Stoklar / Tekil stok` ayrimini korur
- filtre, sayfalama ve secili satir davranisi gercek response ile calisir

## 3. Implementasyon fazlari

### Faz 1 - Read model tasarimi

Backend'te tek bir joined summary read modeli tanimlanir.

Alanlar:

- `productId`
- `productName`
- `productCode`
- `barcode`
- `category`
- `unit`
- `quantity`
- `status`
- `rfidPolicy`
- `rfidSummary`
- `traceSummary`
- `attention`

Kaynaklar:

- `products`
- `inventory`
- `movement_logs`
- `tag_states`
- `locations`

Karar:

- `inventory` toplam adedi verir
- `tag_states` RFID'li mevcut dagilim ve alan ozetini besler
- `movement_logs` son hareket / son giris / son cikis zamanlarini besler
- `products` urun karti bilgisini verir

### Faz 2 - Backend endpoint

Endpoint:

- `GET /inventory/stock-summary`

Minimum query params:

- `search`
- `status`
- `location`
- `rfid`
- `limit`
- `offset`

Ilk implementasyon notlari:

- `limit` default `20`, max `100`
- `offset` default `0`
- `status` ilk kesitte gerekirse yalnizca `all | active | attention` ile sinirli tutulur
- `attention` hesaplamasi basit tutulur; kural motoru kurulmaz
- `location` filtresi UI string'inden backend lookup'a donebilir

### Faz 3 - Frontend adapter

`depo-saas` tarafinda `stocks` ekrani response'u UI modeline map eden bir adapter katmani ile baglanir.

UI binding:

- `productName` -> `Urun`
- `quantity` -> `Adet`
- `attention.label` -> `Durum`
- `traceSummary.areaLabel` -> `Alan ozeti`
- `rfidSummary.taggedQuantity / manualQuantity` -> `RFID'li / RFID'siz`
- `traceSummary.lastMovementAt` -> `Son hareket`

Yan panel:

- secili satirin urun seviyesi ozeti gosterilir
- tekil EPC gosterilmez
- `Tekil stoklari ac` aksiyonu korunur
- `Stok detayini ac` sonraki endpoint'e hazir kalir

### Faz 4 - Demo data gecis stratejisi

Gecis asamali yapilmalidir:

1. mevcut `window.DepoSaas.stocks` fallback'i korunur
2. response varsa adapter ile render edilir
3. response yoksa fallback veri ile ekran bozulmadan acilir
4. filtre state'i query string veya lokal state ile sabitlenir

Bu sayede prototip hissi bozulmadan gercek veriye gecilir.

### Faz 5 - Verification

Kontrol edilecekler:

- arama urun adi, urun kodu veya barkodda calisiyor mu
- `status`, `location`, `rfid` filtreleri dogru daraltiyor mu
- pagination `limit/offset/hasMore/total` ile tutarli mi
- `quantity = 0` satirlari beklendigi gibi gorunuyor mu
- `traceSummary.areaLabel` bos geldiginde UI yaniltici metin uretmiyor mu
- `rfidSummary` ile `rfidPolicy` birbirine karistirilmiyor mu

## 4. Backend gorev parcasi

### 4.1 Service katmani

Yeni bir read service veya `InventoryService` altinda ozel summary query katmani eklenir.

Sorumluluklar:

- filtreleri normalize et
- joined query calistir
- `attention` alanini turet
- response paging nesnesini kur

### 4.2 DTO / contract katmani

Istek ve cevap DTO'lari kontrata uygun sekilde dondurulur.

Icerik:

- query DTO
- stock summary row DTO
- page DTO

### 4.3 Mapping kurallari

Ozellikle su noktalarda acik kural gerekir:

- `quantity` sadece mevcut stok toplamidir
- `traceSummary.areaLabel` tum stokun fiziksel dagilimi degildir
- `lastMovementAt` urun baglamindaki en guncel anlamli harekettir
- `rfidSummary.mode` mevcut stok dagilimini anlatir

## 5. Frontend gorev parcasi

### 5.1 Veri modeli

Mevcut mock satir modeli kontrata yakin bir view model'e cekilmelidir.

Oneri:

- `id` yerine `productId`
- `status/statusTone` alanlari `attention` tabanli turetilsin
- `lastSeenLocation` yerine `areaLabel` adlandirmasi dusunulsun

Not:

- mevcut UI etiketi korunabilir
- ama kod icinde alan semantigi kontrata yaklastirilmali

### 5.2 Adapter fonksiyonu

Bir map fonksiyonu ile backend row'u UI satirina cevrilir.

Ornek donusum basliklari:

- ISO tarih -> kisa tarih etiketi
- `attention.level` -> pill tone
- `rfidSummary` -> `tagged / manual`
- bos trace alanlari -> `-`

### 5.3 Filtre baglantisi

Toolbar icin asgari baglantilar:

- search input
- status select
- location select

`rfid` filtresi ilk adimda select olarak eklenebilir ya da hidden query state olarak tutulabilir.

## 6. Kabul kriterleri

Bu issue tamamlandi sayilmasi icin:

- `GET /inventory/stock-summary` kontrata yakin response dondurur
- `Stoklar` ekrani bu response ile render olur
- bos / yavas / hatali response durumunda fallback ya da bos-state vardir
- UI urun-seviyesi semantigi bozmaz
- `Stok detayi` icin gereken `productId` gecisi korunur

## 7. Riskler

### Alan semantigi riski

- `lastSeenLocation` alaninin "tum stok burada" gibi okunmasi

Onlem:

- UI etiketini `Alan ozeti` veya `Son iz ozeti` olarak netlestir

### Kaynak tutarsizligi riski

- `inventory` ve `tag_states` sayilari birebir ayni olmayabilir

Onlem:

- `quantity` kaynagini `inventory` olarak sabitle
- `rfidSummary` ayri operasyonel dagilim olarak sun

### Fazla kapsam riski

- bu endpoint'e item-level trace veya shipment mantigi eklenmek istenmesi

Onlem:

- bu endpoint'i read-only product summary olarak sinirla
- detay ihtiyacini `GET /inventory/stock-summary/:productId` ve `Tekil stok` katmanina it

## 8. Onerilen sirali is listesi

1. `depo` backend icinde mevcut `inventory`, `movement_logs`, `tag_states`, `products` akislarini kontrol et
2. `GET /inventory/stock-summary` query/DTO/service katmanini ekle
3. Postman veya benzeri ile kontrat orneklerini dogrula
4. `depo-saas` icinde `stocks` sayfasi icin adapter/fetch katmanini ekle
5. fallback + loading + empty state davranisini bagla
6. secili satir ve detay panelini gercek `productId` ile calistir
7. sonra `GET /inventory/stock-summary/:productId` planina gec

## 9. Sonraki mantikli adim

Bu plan tamamlandiktan hemen sonra alinacak ikinci backend slice:

- `GET /inventory/stock-summary/:productId`

Cunku:

- `Stoklar` ile `Stok detayi` arasindaki koprude ayni semantik korunur
- item-level detaylara inmeden urun seviyesi derinlik kazanilir
