# Stock Summary Contract

Son guncelleme: 2026-07-12 (Bolum 11 eklendi; liste endpoint'i degismedi)

Bu dokuman, `depo-saas` prototipindeki `Stoklar` ve `Stok detayi` ekranlarini gercek `depo` backend'ine baglamak icin ilk uygulanacak read-only endpoint sozlesmesini dondurur.

Hedef endpoint:

- `GET /inventory/stock-summary`

Bu ilk teknik baglama adimi olarak secildi cunku:

- `BASIC` paket customer workspace icin en yuksek degerli ekranlardan biri `Stoklar`
- `Urunler` ve `Tekil stok` ayrimini bozmadan urun bazli operasyon ozetini verir
- write flow acmadan, yalnizca read-only summary ile ilerlemeyi saglar

## 1. Ekran kapsami

Bu endpoint su ekranlari besler:

- [stocks.html](../stocks.html)
- ileride kisitli bir ozet olarak [customer-home.html](../customer-home.html)

Bu endpoint su ekrani dogrudan beslemez:

- [products.html](../products.html)
- [unique-stock.html](../unique-stock.html)

Neden:

- `Urunler` master data ekranidir
- `Tekil stok` fiziksel birim ekranidir
- `stock-summary` aradaki urun bazli operasyon katmanidir

## 2. Semantik kural

Her satir:

- bir urun kartinin mevcut stok ozetidir
- tekil EPC ya da tek bir fiziksel urun anlamina gelmez

Bu endpointte:

- tekil EPC dondurulmez
- bir urunun tek bir biriminin son izi tum urunun izi gibi anlatilmaz

Bu endpointte `lastSeenLocation` su anlama gelir:

- bu urune bagli RFID'li stok icindeki en guncel iz baglamindan turetilen ozet alan
- tum fiziksel birimlerin ayni yerde oldugu anlami tasimaz

UI dilinde bu alan gerekiyorsa tercihen:

- `Alan ozeti`
- `Son iz ozeti`

gibi daha dogru etiketlerle sunulmalidir.

## 3. Query params

Minimum query set:

- `search`
- `status`
- `location`
- `rfid`
- `limit`
- `offset`

Onerilen ornek:

```http
GET /inventory/stock-summary?search=serum&status=active&location=ana-raf&rfid=mixed&limit=20&offset=0
```

### 3.1 Parametre anlami

#### `search`

- urun adi
- urun kodu
- barkod

uzerinde arama yapar.

#### `status`

Degerler:

- `all`
- `active`
- `attention`

Ilk slice icin `attention` sunlari ifade edebilir:

- stokta RFID'li birim var ama son iz eski
- stokta eksik / risk notu var
- son hareket beklenenden eski

Not:

- ilk backend diliminde `attention` hesaplamasi basit tutulabilir
- gerekirse ilk implementasyonda sadece `all | active` ile acilip sonra genisletilebilir

#### `location`

- location code ya da sade UI filtresi uzerinden gelen string
- backend bunu location lookup ile ID bazli daraltabilir

#### `rfid`

Degerler:

- `all`
- `tagged`
- `manual`
- `mixed`

Anlamlari:

- `tagged`: tum mevcut stok RFID ile takipli
- `manual`: mevcut stok RFID'siz
- `mixed`: bir kismi RFID'li bir kismi RFID'siz

#### `limit`

- varsayilan: `20`
- max: `100`

#### `offset`

- varsayilan: `0`

## 4. Response contract

```json
{
  "items": [
    {
      "productId": "prd_ates-surup",
      "productName": "Ates dusurucu surup",
      "productCode": "ILC-001",
      "barcode": "8690001000011",
      "category": "Ilac",
      "unit": "adet",
      "quantity": 124,
      "status": "active",
      "rfidPolicy": "opsiyonel",
      "rfidSummary": {
        "taggedQuantity": 24,
        "manualQuantity": 100,
        "mode": "mixed"
      },
      "traceSummary": {
        "areaLabel": "Ilac dolabi agirlikli",
        "lastMovementAt": "2026-04-21T10:42:00.000Z",
        "lastInboundAt": "2026-04-21T08:20:00.000Z",
        "lastOutboundAt": null
      },
      "attention": {
        "level": "normal",
        "label": "Guncel"
      }
    }
  ],
  "page": {
    "limit": 20,
    "offset": 0,
    "hasMore": true,
    "total": 684
  }
}
```

## 5. Response field kurallari

### `productId`

- `products.id`

### `quantity`

- urun bazli toplam mevcut adet
- temel kaynak: `inventory`

### `rfidPolicy`

- urun kartindan gelir
- urunun dogasi geregi RFID kullanimi nasil ele alinacak bilgisidir
- stoktaki fiili dagilimla karistirilmamalidir

### `rfidSummary`

- stoktaki fiili dagilimdir
- temel kaynaklar:
  - `tag_states`
  - `inventory`
  - gerekiyorsa `rfid_tags`

### `traceSummary.areaLabel`

- urune bagli RFID'li stoktan uretilen ozet alan
- tam fiziksel dagilim yerine ilk bakis karar metnidir
- UI bunu “tum stok burada” gibi okumamali

### `traceSummary.lastMovementAt`

- urun baglamindaki en guncel anlamli hareket zamani
- temel kaynak: `movement_logs`

### `traceSummary.lastInboundAt`

- son `GATE_IN`, `COUNT_SCAN`, `MANUAL_IN` vb. urune anlamli giris olayi

### `traceSummary.lastOutboundAt`

- son `GATE_OUT`, `MANUAL_OUT` vb. cikis olayi

### `attention`

- ilk slice icin sade tutulur
- ornek:
  - `normal`
  - `review`

## 6. Backend kaynaklari

Ilk implementasyon icin muhtemel kaynaklar:

- `products`
- `inventory`
- `movement_logs`
- `tag_states`
- `locations`

Ilk versiyonda asagidaki tabloya zorunlu baglilik yok:

- `rfid_normalized_events`

Neden:

- bu endpoint teknik olay degil operasyonel stok ozeti dondurur

## 7. UI binding kurali

`Stoklar` ekraninda:

- `Urun`
  - `productName`
- `Adet`
  - `quantity`
- `Durum`
  - `attention.label`
- `Alan ozeti`
  - `traceSummary.areaLabel`
- `RFID'li / RFID'siz`
  - `rfidSummary.taggedQuantity / rfidSummary.manualQuantity`
- `Son hareket`
  - `traceSummary.lastMovementAt`

Sag panelde:

- urun seviyesi stok ozetini goster
- tekil EPC gosterme
- gerekirse `Tekil stoklari ac` aksiyonu ver

## 8. Ilk implementasyon sinirlari

Bu ilk backend baglama diliminde sunlar hedef degil:

- item-level EPC listesi
- alan bazli tum dagilim matrisi
- anomaly engine
- shipment baglami
- multi-warehouse davranisi

## 9. Sonraki endpoint ile iliski

Bu endpointten sonra gelmesi gereken ikinci endpoint:

- `GET /inventory/stock-summary/:productId`

O endpoint:

- `Stok detayi` ekranini besler
- urun bazli daha derin ozet verir
- yine tekil item seviyesine dusmez

Item-level detay gerekiyorsa:

- `Tekil stok`
- `GET /tags/page`
- `GET /tags/:epc/trace`

katmanina gecilir.

## 10. Karar

Bu sozlesme ile:

- `Urunler`
- `Stoklar`
- `Tekil stok`

arasindaki ayrim korunur.

Ilk gercek backend baglama adimi olarak uygulanacak endpoint:

- `GET /inventory/stock-summary`

## 11. Detay endpoint'i: GET /inventory/stock-summary/:productId

`Stok detayi` ekranini besler. Ayni semantik kurallar gecerlidir: urun seviyesi ozet,
tekil EPC yok.

Response: liste satiri modelinin AYNISI + su ekler:

```json
{
  ...liste satiri alanlari,
  "firstMovementAt": "2026-03-18T08:42:00.000Z",
  "recentMovements": [
    {
      "id": "...",
      "type": "in",
      "quantity": 10,
      "quantityChange": 10,
      "locationLabel": "Ana raf",
      "note": null,
      "occurredAt": "2026-07-12T09:00:00.000Z"
    }
  ]
}
```

Kurallar:

- `recentMovements` en yeni 10 hareket (occurredAt azalan); audit sayfalamasi
  `GET /movements?productId=...` isidir
- olmayan / baska tenant'in / arsivlenmis urunu icin 404
- `firstMovementAt` hic hareket yoksa null
