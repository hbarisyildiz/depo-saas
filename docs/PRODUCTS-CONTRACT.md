# Products Contract

Son guncelleme: 2026-07-12
Durum: Faz 1 / Dilim 2 (ROADMAP Bolum 3)

`Urunler` ekrani ve diger dilimlerin (movements, stock-summary) dayanacagi urun master data API'si.

## Kapsam

Bu dilim sunlari kapsar:

- urun karti CRUD (create, read, update)
- arama + sayfalama

Bu dilim sunlari KAPSAMAZ:

- DELETE (urun harekete referans olur; kaldirma `status=archived` ile yapilir)
- stok adedi / hareket bilgisi (movements diliminin isi)
- kategori yonetimi (ilk kesitte serbest metin)

## Model

| Alan | Tip | Kural |
|---|---|---|
| `id` | uuid | server uretir |
| `productCode` | string | zorunlu, tenant icinde benzersiz, 1-64 karakter |
| `name` | string | zorunlu, 1-200 karakter |
| `barcode` | string \| null | opsiyonel, 1-64 karakter |
| `category` | string \| null | opsiyonel serbest metin |
| `unit` | string | zorunlu, ornek: `adet`, `kutu`, `sise` |
| `rfidPolicy` | `none` \| `optional` \| `required` | default `optional` |
| `status` | `active` \| `archived` | default `active` |
| `createdAt` / `updatedAt` | ISO datetime | server uretir |

## Endpoint'ler

Tumu Bearer token ister. Yazma islemleri yalnizca `owner` rolune aciktir; `member` okur.

### GET /products

Query: `search` (name/productCode/barcode icinde arar), `status` (`all|active|archived`, default `active`),
`limit` (default 20, max 100), `offset` (default 0).

Response:

```json
{
  "items": [ { ...urun modeli } ],
  "page": { "limit": 20, "offset": 0, "hasMore": false, "total": 4 }
}
```

### GET /products/:id

Bulunamazsa 404.

### POST /products (owner)

Body: `productCode`, `name`, `unit` zorunlu; `barcode`, `category`, `rfidPolicy` opsiyonel.
Ayni `productCode` tenant icinde varsa 409.

### PATCH /products/:id (owner)

Kismi guncelleme; `productCode` degistirilebilir (benzersizlik korunur, cakisirsa 409).
`status=archived` kaldirma islemidir.

## Hata sozlesmesi

- 400: validasyon (class-validator mesajlari)
- 401: token yok/gecersiz
- 403: member yazma denemesi
- 404: urun yok (baska tenant'in urunu de 404 gorunur — varlik sizdirilmaz)
- 409: productCode cakismasi

## Kurallar

- tenant_id her satirda; RLS FORCE (users tablosuyla ayni desen)
- `Urunler` ekrani bu response'u dogrudan tuketebilmeli (SCREEN-CONTRACTS `Urunler` alanlari bu modelin alt kumesidir)
- stok bilgisi bu endpoint'e ASLA eklenmez; o `GET /inventory/stock-summary` isidir (katman ayrimi)
