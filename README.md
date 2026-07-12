# Depo SaaS

Official repository for the new package-based RFID + WMS SaaS product.

## Open first
- [START-HERE.md](./START-HERE.md)
- [docs/SESSION-HANDOFF.md](./docs/SESSION-HANDOFF.md)
- [docs/ROADMAP.md](./docs/ROADMAP.md)
- [docs/PRODUCT-TARGET.md](./docs/PRODUCT-TARGET.md)
- [docs/REPO-ROLES.md](./docs/REPO-ROLES.md)

## Product goal
- this is the official repo for the new SaaS product
- this repo will progressively become the real application codebase
- the job here is to define and implement how the WMS core is sold, onboarded, and experienced by different user types
- the first commercial direction is multi-tenant, package-based delivery with manual onboarding and controlled feature assignment

## Source product alignment
- source product: `C:\development\depo`
- protected core: backend domain, tenant context, RFID ingest, movement/tag state backbone, auth, observability
- reframed layers: app shell, workspace routing, onboarding language, package presentation, customer admin experience, operator experience
- decision: `depo-saas` is the implementation target, `depo` is the reference source

## User types
- `platform_owner` / `internal_support`: customer list, package assignment, onboarding, support, health, overrides
- `customer_admin`: mini dashboard, stock, products, receiving/shipping, finder, quick count, setup visibility
- `operator`: simplified operational flows for quick count, item finding, entry/exit, and field work

## Workspace target
- `Platform Workspace`: used to sell, provision, activate, support, and steer tenants
- `Customer Workspace`: used by customer admins to run the warehouse day to day
- `Operator Workspace`: used by field or terminal-oriented operators in a reduced workflow

## Commercial framing
- package assignment stays on the platform side
- deployment profile is separate from package
- starter package should feel like a simple RFID-supported WMS
- advanced RFID, gate, analytics, and enterprise depth are layered back in by capability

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
- `Stocks` screen is wired to a real API adapter (`src/data/stock-summary-api.js`) for
  `GET /inventory/stock-summary`, with static-data fallback until the backend exists
- `productId` is threaded from `Stocks` into `Unique stock` and `Stock trace` via query string
- strategic plan and phase order now live in [docs/ROADMAP.md](./docs/ROADMAP.md)
- current prototype coverage is strongest for `Platform Workspace` and `Customer Workspace`
- `Operator Workspace` still needs a dedicated simplified shell and its own screen contracts

## Real app slices
- `src/lib/html.js`
- `src/data/stock-summary-api.js`
- `customer-shell.js`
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

This is the reference pattern for the next screens and the bridge from the legacy `depo` project into the new official SaaS codebase.
