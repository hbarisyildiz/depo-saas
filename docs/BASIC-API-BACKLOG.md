# Basic API Backlog

## Goal
This document turns the `BASIC` data mapping into a small, controlled backend backlog.

It answers one question:
- which read-model or workflow endpoints are still missing before the SaaS prototype can bind to the real `depo` backend?

This is intentionally limited to:
- single tenant
- single warehouse
- single PC
- single reader
- web-first `BASIC` experience

## Already usable as-is

### Directly reusable
- `POST /admin/package-profile/bootstrap-tenant`
- `GET /admin/package-profile/tenants`
- `GET /admin/package-profile`
- `POST /admin/package-profile`
- `POST /auth/login`
- `GET /auth/session-profile`
- `GET /auth/users`
- `POST /auth/register`
- `GET /products`
- `GET /products/:id`
- `POST /products`
- `PATCH /products/:id/status`
- `GET /inventory`
- `POST /inventory/rows`
- `GET /tags`
- `GET /tags/summary`
- `GET /tags/page`
- `GET /tags/:epc`
- `GET /tags/:epc/trace`
- `POST /tags/register`
- `POST /inventory-count/sessions`
- `GET /inventory-count/sessions/:id`
- `POST /inventory-count/sessions/:id/complete`
- `GET /setup/demo-status`
- `POST /setup/demo-data`
- `GET /setup/package-profile`

### Existing modules that can feed summary endpoints
- `ProductsService`
- `InventoryService`
- `TagsService`
- `SetupService`
- `EnterpriseService`

## Missing endpoints

## P0
These are the smallest useful endpoints for binding the `BASIC` customer workspace.

### 1. Customer mini dashboard summary
- proposed endpoint:
  `GET /customer/dashboard-summary`
- needed for:
  `customer-home.html`
- purpose:
  first-look summary for customer admin
- expected response:
  `customerName`
  `packageType`
  `totalProducts`
  `totalStock`
  `rfidCoverage`
  `todayWarnings`
  `lastMovement`
  `quickLinks`
- likely sources:
  `products`, `inventory`, `rfid_tags`, `tag_states`, `movement_logs`, `inventory_count_sessions`
- likely implementation base:
  combine `ProductsService`, `InventoryService`, `TagsService`, and recent activity query
- why P0:
  current screen is valuable but cannot be fed from a single raw endpoint

### 2. Joined stock summary list
- proposed endpoint:
  `GET /inventory/stock-summary`
- needed for:
  `stocks.html`
- purpose:
  product-level stock list with quantity + latest trace hints
- expected response per row:
  `productId`
  `productName`
  `productCode`
  `barcode`
  `quantity`
  `status`
  `rfidSummary` (taggedQuantity / manualQuantity)
  `traceSummary.areaLabel`
  `traceSummary.lastMovementAt`

  Not: guncel ve baglayici alan listesi icin [STOCK-SUMMARY-CONTRACT.md](./STOCK-SUMMARY-CONTRACT.md) esas alinir.
- likely sources:
  `products`, `inventory`, `tag_states`, `movement_logs`
- likely implementation base:
  extend inventory module with a joined query or dedicated read service
- why P0:
  `GET /products` and `GET /inventory` exist separately, but the UI needs one joined list

### 3. Product stock detail summary
- proposed endpoint:
  `GET /inventory/stock-summary/:productId`
- needed for:
  `stock-trace.html`
- purpose:
  product-level detail without collapsing into per-item semantics
- expected response:
  `product`
  `stockSummary`
  `criticalDates`
  `traceTimeline`
  `rfidSummary`
  `availableActions`
- likely sources:
  `products`, `inventory`, `movement_logs`, `tag_states`
- likely implementation base:
  inventory summary query plus recent movement aggregation
- why P0:
  this is the bridge between `Stoklar` and `Tekil stok`

## P1
Needed soon after P0, but not the first database-binding step.

### 4. Platform customer summary list
- proposed endpoint:
  `GET /platform/customers-summary`
- needed for:
  `index.html`
- purpose:
  replace hand-written platform customer cards with real tenant summary
- expected response per row:
  `tenantId`
  `name`
  `packageType`
  `deploymentProfile`
  `status`
  `lastActivity`
  `userCount`
  `summaryNote`
  `nextAction`
- likely sources:
  `tenant_package_configs`, `users`, `products`, `movement_logs`, setup/provisioning summaries
- likely implementation base:
  admin package module plus `EnterpriseService.getProvisioningSummary()`
- why P1:
  platform screens matter, but customer value screens should bind first

### 5. Platform customer detail summary
- proposed endpoint:
  `GET /platform/customers-summary/:tenantId`
- needed for:
  `customer-detail.html`
- purpose:
  full owner-facing tenant snapshot
- expected response:
  `tenant`
  `packageProfile`
  `setupSummary`
  `usageSummary`
  `ownerNotes`
  `riskSummary`
  `nextActions`
- likely sources:
  `tenant_package_configs`, `users`, `warehouses`, `locations`, `products`, `inventory`, `movement_logs`
- likely implementation base:
  admin package profile + provisioning summary + support summary

### 6. Support and health overview
- proposed endpoint:
  `GET /platform/customers-summary/:tenantId/support-health`
- needed for:
  `support-health.html`
- purpose:
  owner-facing operational health summary
- expected response:
  `healthSignals`
  `supportNotes`
  `supportHistory`
  `ownerActions`
- likely sources:
  `EnterpriseService.getSupportOverview()`, alerts, movements, device health, retention status
- likely implementation base:
  expose/adapt existing support overview from enterprise module
- why P1:
  much of the logic exists already, but output needs SaaS-facing shaping

## P2
Useful, but not required to start binding `BASIC` screens.

### 7. Simple movement workflow endpoint
- proposed endpoint:
  `POST /inventory/movements/simple`
- needed for:
  `entry-exit.html`
- purpose:
  manual or reader-assisted stock movement entry for `BASIC`
- expected request:
  `movementType`
  `productId`
  `quantity`
  `locationId`
  `dataMode`
- expected response:
  `movementId`
  `updatedStock`
  `timelineEvent`
- likely sources:
  writes into `movement_logs`, may affect `inventory`, may touch `tag_states`
- why P2:
  this is more of a workflow design decision than a missing read model

### 8. Onboarding completion summary
- proposed endpoint:
  `GET /platform/customers-summary/:tenantId/onboarding-status`
- needed for:
  `onboarding.html`
- purpose:
  convert onboarding from static checklist to real progress
- expected response:
  `bootstrapStatus`
  `adminStatus`
  `warehouseStatus`
  `locationStatus`
  `readerStatus`
  `productImportStatus`
  `demoDataStatus`
- likely sources:
  auth bootstrap status, setup module, provisioning summary

## Recommended implementation order

1. `GET /inventory/stock-summary`
2. `GET /inventory/stock-summary/:productId`
3. `GET /customer/dashboard-summary`
4. `GET /platform/customers-summary`
5. `GET /platform/customers-summary/:tenantId`
6. `GET /platform/customers-summary/:tenantId/support-health`
7. `POST /inventory/movements/simple`
8. `GET /platform/customers-summary/:tenantId/onboarding-status`

## First build recommendation

### Start with `GET /inventory/stock-summary`
- smallest high-value read model
- directly unlocks `Stoklar`
- naturally feeds `Stok detayi` next
- keeps semantics clean:
  product summary first, per-item detail later
- detailed contract:
  [STOCK-SUMMARY-CONTRACT.md](./STOCK-SUMMARY-CONTRACT.md)

## Decision
If we start coding backend next, the first safe slice should be:
- one read-only summary endpoint
- no schema change
- no role model change
- no new workflow writes

Recommended first slice:
- `GET /inventory/stock-summary`
