# Dashboard Summary Contract

Son guncelleme: 2026-07-12
Durum: Faz 1 / Dilim 8 (ROADMAP Bolum 3)

`customer-home.html` mini dashboard'unun veri kaynagi. Alarm degil ilk-bakis karari verir;
detay ilgili ekranlardadir (SCREEN-CONTRACTS Mini dashboard).

## Endpoint

`GET /customer/dashboard-summary` — Bearer token, her iki rol okur.

## Response

```json
{
  "totalProducts": 4,
  "totalStock": 168,
  "rfidSummary": { "taggedQuantity": 0, "manualQuantity": 168 },
  "attention": { "zeroStockCount": 2 },
  "today": { "inCount": 3, "outCount": 1 },
  "lastMovement": {
    "occurredAt": "2026-07-12T10:42:00.000Z",
    "type": "in",
    "productName": "Ates dusurucu surup",
    "locationLabel": "Ilac dolabi"
  }
}
```

Kurallar:

- `totalProducts` yalnizca `active` urunler
- `totalStock` inventory toplami
- `attention.zeroStockCount` stogu 0 olan aktif urun sayisi (ilk kesitte tek sinyal;
  kural motoru yok — ROADMAP K7)
- `today` sayaclari sunucu gunune (UTC) gore
- `lastMovement` hic hareket yoksa `null`
- RFID oncesi kisit: `taggedQuantity` hep 0 (stock-summary ile ayni gerekce)
