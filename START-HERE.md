# Start Here

Bu repo `C:\development\depo` icindeki ana RFID + WMS urununun SaaS ve workspace katmanini tarif eden prototip repodur.

Bu klasoru tek basina actiginda ilk bakman gereken sira:

1. [README.md](./README.md)
2. [docs/SESSION-HANDOFF.md](./docs/SESSION-HANDOFF.md)
3. [docs/IMPLEMENTATION-ORDER.md](./docs/IMPLEMENTATION-ORDER.md)
4. [docs/SCREEN-CONTRACTS.md](./docs/SCREEN-CONTRACTS.md)

Hizli yon:

- Platform ekranlari:
  - [index.html](./index.html)
  - [onboarding.html](./onboarding.html)
  - [customer-detail.html](./customer-detail.html)
  - [package-features.html](./package-features.html)
  - [support-health.html](./support-health.html)
- Customer ekranlari:
  - [customer-home.html](./customer-home.html)
  - [stocks.html](./stocks.html)
  - [products.html](./products.html)
  - [unique-stock.html](./unique-stock.html)
  - [entry-exit.html](./entry-exit.html)
  - [finder.html](./finder.html)
  - [stock-trace.html](./stock-trace.html)
  - [quick-count.html](./quick-count.html)

En kritik karar:

- `Urunler` = urun kartlari / master data
- `Stoklar` = urun bazli stok ozeti
- `Tekil stok` = fiziksel birim / EPC / tek tek stok takibi

Bu ayrimi bozan bir degisiklik yapma; repo icindeki en kritik netlestirme bu oldu.
