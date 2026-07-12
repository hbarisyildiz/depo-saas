# Count Contract (Hizli Sayim)

Son guncelleme: 2026-07-12
Durum: Faz 1 / Dilim 9 (ROADMAP Bolum 3)

`quick-count.html` ekraninin veri kaynagi. Hedef detayli audit degil hizli operasyon
karari: eldeki stok sistemle uyumlu mu, eksik ne, fazla ne.

## Model

### count_sessions

| Alan | Kural |
|---|---|
| `id` | uuid |
| `status` | `open` \| `completed` \| `cancelled` |
| `locationLabel` | opsiyonel serbest metin (alan) |
| `note` | opsiyonel |
| `startedAt` / `completedAt` | server |
| `createdByUserId` | token'dan |

### count_entries

| Alan | Kural |
|---|---|
| `sessionId` / `productId` | birlikte benzersiz — ayni urun tekrar sayilirsa uzerine yazilir |
| `countedQuantity` | >= 0 tam sayi |
| `expectedQuantity` | giris anindaki inventory (bilgi amacli anlik goruntu) |

## Endpoint'ler (Bearer; her iki rol)

- `POST /count-sessions` — `{ locationLabel?, note? }` -> acik oturum
- `GET /count-sessions?status&limit&offset` — liste (startedAt azalan)
- `GET /count-sessions/:id` — oturum + girisler (urun adi/kodu ile) + ozet
  (`counted`, `matched`, `missing`, `unexpected` sayaclari)
- `PUT /count-sessions/:id/entries` — `{ productId, countedQuantity }` upsert; yalnizca `open`
- `POST /count-sessions/:id/complete` — farklari uygular, oturumu kapatir
- `POST /count-sessions/:id/cancel` — hicbir sey uygulamadan kapatir

## Complete semantigi (kritik)

- Her giris icin fark, complete ANINDAKI guncel inventory'ye gore hesaplanir
  (giristeki `expectedQuantity` degil — sayim sirasinda stok degismis olabilir)
- `counted > mevcut` -> `in` hareketi; `counted < mevcut` -> `out` hareketi;
  esitse hareket yok
- Hareket notu otomatik: `Sayim duzeltmesi (sayim #<kisa-id>)`; hareketler mevcut
  movements defterinden gecer — ayri bir duzeltme tablosu YOK, sema degismez
- Tum uygulama tek transaction'dir; oturum `completed` olur ve response ozet doner:

```json
{
  "session": { "id": "...", "status": "completed", "completedAt": "..." },
  "applied": [
    { "productId": "...", "countedQuantity": 5, "previousQuantity": 7, "delta": -2 }
  ]
}
```

## Hatalar

- 404: oturum yok / baska tenant
- 409: `open` olmayan oturuma giris/complete/cancel; arsivli urun sayimi
- 400: negatif/ondalik countedQuantity

## Sinirlar (bu dilimde YOK)

- RFID okuma ile sayim (Faz 3 — ayni oturum modeline eklenir)
- "beklenmeyen urun" alan-bazli tespiti (lokasyon tablosu yokken alan bazli
  beklenti kurulamaz; simdilik unexpected = beklenen 0 iken sayilan > 0)
