# Movements Contract

Son guncelleme: 2026-07-12
Durum: Faz 1 / Dilim 3 (ROADMAP Bolum 3)

Hareket-temelli stok modelinin (ROADMAP K6) yazma tarafi:

- `movements` append-only gercek kaynaktir ve ayni zamanda is-olayi audit'idir
- `inventory` (tenant, product) bazinda turetilmis mevcut adettir
- Stok listesi/ozeti okuma isi `GET /inventory/stock-summary` dilimindedir

## Kapsam

Bu dilim sunlari kapsar:

- `POST /movements` — giris (`in`) ve cikis (`out`)
- `GET /movements` — hareket listesi (urun filtresiyle)
- `inventory` tablosunun atomik guncellenmesi

Bu dilim sunlari KAPSAMAZ:

- sayim/duzeltme (`adjust`) — hizli sayim dilimi kendi kontratiyla gelecek
- hareket silme/duzeltme — append-only; yanlis kayit ters hareketle duzeltilir
- lokasyon tablosu — simdilik `locationLabel` serbest metin (bilincli erteleme;
  normalize lokasyon RFID/coklu-alan ihtiyaci netlesince gelir)
- EPC/tekil birim iliskisi — RFID dilimi (Faz 3)

## Model

### movements (append-only)

| Alan | Tip | Kural |
|---|---|---|
| `id` | uuid | server uretir |
| `productId` | uuid | zorunlu, tenant'in aktif urunu olmali |
| `type` | `in` \| `out` | zorunlu |
| `quantity` | int | zorunlu, > 0 |
| `quantityChange` | int | server turetir: in -> +quantity, out -> -quantity |
| `locationLabel` | string \| null | opsiyonel, 1-100 karakter |
| `note` | string \| null | opsiyonel, 1-500 karakter |
| `occurredAt` | ISO datetime | opsiyonel, default server saati; gelecek tarih reddedilir |
| `createdByUserId` | uuid | server, token'dan |
| `createdAt` | ISO datetime | server |

### inventory (turetilmis)

`(tenantId, productId)` benzersiz; `quantity >= 0` DB seviyesinde garanti.

## Endpoint'ler

Tumu Bearer token ister. Hareket yazma gunluk operasyondur: `owner` VE `member` yazabilir
(products'in aksine — master data owner isiydi).

### POST /movements

Body: `productId`, `type`, `quantity` zorunlu; `locationLabel`, `note`, `occurredAt` opsiyonel.

Basari: 201, olusan hareket + guncel stok:

```json
{
  "movement": { ...hareket modeli },
  "inventory": { "productId": "...", "quantity": 121 }
}
```

Kurallar:

- `out` hareketi mevcut stoktan buyukse **409** doner (negatif stok yasak);
  mesaj mevcut adedi icerir
- hareket + stok guncellemesi tek transaction'dir; yaris durumunda stok asla eksiye dusmez
- arsivlenmis (`archived`) urune hareket yazilamaz (**409**)
- olmayan/baska tenant'in urunu **404**

### GET /movements

Query: `productId` (opsiyonel), `type` (`all|in|out`, default `all`),
`limit` (default 20, max 100), `offset` (default 0).
Siralama: `occurredAt` azalan.

Response: `{ items: [...], page: { limit, offset, hasMore, total } }`

## Hata sozlesmesi

- 400: validasyon (quantity <= 0, gelecek tarihli occurredAt, bilinmeyen alan)
- 401: token yok/gecersiz
- 404: urun yok (tenant disi dahil)
- 409: yetersiz stok veya arsivli urun

## Kurallar

- `movements` icin UPDATE/DELETE grant'i YOK (append-only DB seviyesinde de zorlanir)
- her iki tablo users/products ile ayni FORCE RLS desenindedir
- `inventory` dogrudan API'ye acilmaz; yalnizca hareketler uzerinden degisir
