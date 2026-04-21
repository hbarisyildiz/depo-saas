# Basic Data Mapping

## Goal
This document freezes the minimum data slice for the `BASIC` package in the SaaS prototype.

Target operating model:
- single tenant
- single warehouse
- single PC
- single reader
- simple web-first workflow

This is not a new database design. It is the mapping layer between the current SaaS prototype screens and the existing `C:\development\depo` backend/domain model.

## Scope

### Included in `BASIC`
- tenant bootstrap
- package assignment
- first customer admin
- optional operator user
- one warehouse
- simple locations
- product cards
- stock quantity summary
- RFID tag registration and trace
- movement history
- count sessions

### Explicitly out of scope for now
- multi warehouse
- gate flows
- advanced anomaly workflows
- enterprise exports
- ERP/webhook depth
- complex role self-management on customer side

## Minimum backend tables/entities

### Platform and tenant
- `tenant_package_configs`
  file: `backend/src/database/entities/tenant-package-config.entity.ts`
  purpose: package assignment and feature overrides per tenant
- `users`
  purpose: first admin and optional operator/viewer accounts

### Warehouse and setup
- `warehouses`
  file: `backend/src/database/entities/warehouse.entity.ts`
  purpose: single warehouse root for `BASIC`
- `locations`
  file: `backend/src/database/entities/location.entity.ts`
  purpose: optional simple shelf/area structure under the warehouse
- `reader_configs`
  purpose: single reader definition
- `device_credentials`
  purpose: optional credential for reader/device ingestion

### Product and stock
- `products`
  file: `backend/src/database/entities/product.entity.ts`
  purpose: product card, barcode, unit, active/passive state
- `inventory`
  file: `backend/src/database/entities/inventory.entity.ts`
  purpose: product-level quantity summary

### RFID and movement
- `rfid_tags`
  purpose: EPC/tag registration and product binding
- `tag_states`
  purpose: current per-item state and last known context
- `movement_logs`
  file: `backend/src/database/entities/movement-log.entity.ts`
  purpose: item and product trace timeline
- `rfid_normalized_events`
  purpose: lower-level ingest/event history when needed

### Counting
- `inventory_count_sessions`
  purpose: quick count session lifecycle

## Screen to data mapping

## Platform Workspace

### Musteriler
- prototype needs:
  `customer id`, `name`, `packageType`, `profile`, `status`, `lastActivity`, `summaryNote`
- primary sources:
  `tenant_package_configs`, `users`, setup/health summary sources
- notes:
  this is not a single table screen
  it will likely be a platform summary query/view over tenant package, user count, recent activity, and setup health
- current backend support:
  `GET /admin/package-profile/tenants`
  `GET /admin/package-profile?tenantId=...`

### Yeni musteri / onboarding
- prototype needs:
  tenant id, package, first admin, basic setup state
- primary sources:
  `tenant_package_configs`, `users`, `warehouses`, `locations`, `reader_configs`
- current backend support:
  `POST /admin/package-profile/bootstrap-tenant`
  `GET /auth/bootstrap-status`
  `POST /auth/bootstrap-admin`
- mapping rule:
  platform onboarding should end in a real tenant bootstrap, not just a CRM note

### Musteri detayi
- prototype needs:
  tenant, package, profile, setup summary, usage summary, owner notes, next actions
- primary sources:
  `tenant_package_configs`, `users`, `warehouses`, `locations`, `products`, `inventory`, `movement_logs`, support/health summaries
- notes:
  this is an aggregate read model, not a raw entity form

### Paket ve yetenekler
- prototype needs:
  package type, deployment profile, limits, feature overrides, owner reason
- primary sources:
  `tenant_package_configs`
- current backend support:
  `GET /admin/package-profile?tenantId=...`
  `POST /admin/package-profile`
- mapping rule:
  customer can see package effects but cannot edit package selection

### Destek ve saglik
- prototype needs:
  health signals, support notes, support history, owner actions
- primary sources:
  `movement_logs`, `inventory_count_sessions`, alert/health modules, setup summary
- notes:
  this screen needs a summary endpoint later; no single source table is enough

## Customer Workspace

### Mini dashboard
- prototype needs:
  total products, total stock, RFID coverage, today warnings, quick links
- primary sources:
  `products`, `inventory`, `rfid_tags`, `tag_states`, `movement_logs`, `inventory_count_sessions`
- notes:
  this should be a lightweight summary endpoint for first-look decisions

### Stoklar
- prototype needs:
  product name, quantity, status, last seen location, has RFID, last movement at
- primary sources:
  `products`, `inventory`
- secondary sources:
  `tag_states`, `movement_logs`
- mapping rule:
  this is a product-level summary screen
  do not overload it with per-item semantics
- current backend support:
  `GET /products`
  `GET /inventory`
- expected backend gap:
  a joined stock summary endpoint is still likely needed

### Urunler
- prototype needs:
  product name, product code, barcode, category, unit, status
- primary source:
  `products`
- current backend support:
  `GET /products`
  `GET /products/:id`
  `POST /products`
  `PATCH /products/:id/status`
- readiness:
  ready to map directly

### Giris / cikis
- prototype needs:
  movement type, selected product, quantity, location, data mode, rows
- primary sources:
  `movement_logs`, `products`, `locations`
- notes:
  `BASIC` mode should support simple manual or reader-assisted movement entry
  quantity-first flow is acceptable even when not every unit is RFID-bound
- expected backend gap:
  a dedicated simple stock movement endpoint may still be needed for SaaS-facing UX

### Son gorulme
- prototype needs:
  search term, results, selected trace summary
- primary sources:
  `tag_states`, `movement_logs`
- notes:
  in `BASIC`, wording should stay product-first in overview and item-first in detail
- current backend support:
  `GET /tags/summary`
  `POST /tags/trace-summaries`
  `GET /tags/:epc/trace`

### Stok detayi
- prototype needs:
  stock summary, critical dates, trace timeline
- primary sources:
  `products`, `inventory`, `movement_logs`
- secondary sources:
  `tag_states`
- mapping rule:
  this is still product-level summary
  individual physical items belong to `Tekil stok`
- expected backend gap:
  a product stock detail endpoint is still likely needed

### Tekil stok
- prototype needs:
  product summary, item rows, selected item trace, selected item state, available actions
- primary sources:
  `rfid_tags`, `tag_states`, `movement_logs`
- current backend support:
  `GET /tags`
  `GET /tags/page`
  `GET /tags/:epc`
  `GET /tags/:epc/trace`
- readiness:
  this is the closest existing backend match after `Urunler`

### Hizli sayim
- prototype needs:
  session summary, count config, count results
- primary sources:
  `inventory_count_sessions`, `warehouses`, `movement_logs`
- current backend support:
  `POST /inventory-count/sessions`
  `GET /inventory-count/sessions/:id`
  `POST /inventory-count/sessions/:id/complete`
- mapping rule:
  for `BASIC`, default assumption is one active warehouse and simple zone/room selection

## Operator Workspace

### Why not first
- operator workspace is part of the target architecture
- but it is not required before the `BASIC` database slice is frozen
- operator screens should reuse the same `products`, `inventory`, `tags`, `movement_logs`, and `inventory_count_sessions` sources

## Minimum API slice to use first

### Already present in `depo`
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

### Likely summary endpoints to add later
- platform customer summary list
- customer mini dashboard summary
- joined stock summary list
- product stock detail summary
- support/health overview summary

## Recommended database-first order

1. Freeze `BASIC` tenant assumptions in docs.
2. Use existing `depo` tables as source of truth.
3. Build only the missing summary/read-model endpoints needed by the prototype.
4. Keep `BASIC` package constrained to one warehouse in UX even if backend can do more.
5. Add operator-specific read/write flows only after customer-admin reads are connected.

## Decision
For this repository, "moving to the database" should mean:
- bind to the existing `depo` backend model
- reuse current tenant-aware tables and APIs
- add the smallest possible summary endpoints
- avoid inventing a parallel SaaS-only schema
