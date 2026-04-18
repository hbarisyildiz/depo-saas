# Depo SaaS Prototype

Static prototype for the package-based RFID + WMS SaaS direction.

## Current transition status
- HTML prototype screens are in place
- `Musteriler` screen is the first page moved into a real app structure
- `Yeni musteri / onboarding` screen is the second page moved into a real app structure
- `Musteri detayi` screen is the third page moved into a real app structure
- `Paket ve yetenekler` screen is the fourth page moved into a real app structure
- `Destek ve saglik` screen is the fifth page moved into a real app structure
- `Customer home / mini dashboard` screen is the sixth page moved into a real app structure
- `Stocks` screen is the seventh page moved into a real app structure
- `Products` screen is the eighth page moved into a real app structure
- `Entry / exit` screen is the ninth page moved into a real app structure
- `Finder / son gorulme` screen is the tenth page moved into a real app structure
- `Stock trace / stok detayi` screen is the eleventh page moved into a real app structure
- `Quick count / hizli sayim` screen is the twelfth page moved into a real app structure
- `Unique stock / tekil stok` screen is the thirteenth page added for per-item tracking
- shared files now live under `src/` for data, components, and pages
- customer workspace nav and customer context are now shared instead of duplicated per page
- customer flow now includes a dedicated `Tekil stok` layer between product cards and stock summaries
- platform flow now has a shared navigation shell across list/onboarding/detail/package/support screens

## Real app slices
- `src/data/customers.js`
- `src/components/customer-detail-panel.js`
- `src/pages/customers-page.js`
- `src/data/onboarding-defaults.js`
- `src/components/onboarding-preview.js`
- `src/pages/onboarding-page.js`
- `src/data/customer-detail.js`
- `src/components/customer-detail-page.js`
- `src/pages/customer-detail-page.js`
- `src/data/package-features.js`
- `src/components/package-features-preview.js`
- `src/pages/package-features-page.js`
- `src/data/support-health.js`
- `src/components/support-health-page.js`
- `src/pages/support-health-page.js`
- `src/data/customer-home.js`
- `src/data/customer-context.js`
- `src/data/platform-context.js`
- `src/components/customer-home-page.js`
- `src/pages/customer-home-page.js`
- `src/data/stocks.js`
- `src/components/stocks-page.js`
- `src/pages/stocks-page.js`
- `src/data/products.js`
- `src/components/products-page.js`
- `src/pages/products-page.js`
- `src/data/entry-exit.js`
- `src/components/entry-exit-page.js`
- `src/pages/entry-exit-page.js`
- `src/data/finder.js`
- `src/components/finder-page.js`
- `src/pages/finder-page.js`
- `src/data/stock-trace.js`
- `src/components/stock-trace-page.js`
- `src/pages/stock-trace-page.js`
- `src/data/quick-count.js`
- `src/components/quick-count-page.js`
- `src/pages/quick-count-page.js`
- `src/data/unique-stock.js`
- `src/components/unique-stock-page.js`
- `src/pages/unique-stock-page.js`

This is the reference pattern for the next screens.
