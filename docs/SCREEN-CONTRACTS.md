# Screen Contracts

## Goal
These contracts define the SaaS-facing workspaces that sit on top of the real `depo` product core. The same underlying WMS/RFID domain should be reframed for different user types rather than rebuilt as a separate application.

## Platform
### Musteriler
- customer id
- name
- packageType
- profile
- status
- lastActivity
- summaryNote

### Musteri detayi
- tenant
- packageType
- profile
- status
- usageSummary
- setupSummary
- ownerNotes
- nextActions

### Paket ve yetenekler
- packageType
- deploymentProfile
- limits
- featureOverrides
- ownerReason

### Destek ve saglik
- healthSignals
- supportNotes
- supportHistory
- ownerActions

### Platform expectations
- package assignment is platform-owned
- onboarding output should map to a real tenant provisioning flow
- support and health should expose enough context to decide when to intervene, upgrade, or override

## Customer
### Mini dashboard
- totalProducts
- totalStock
- rfidCoverage
- todayWarnings
- quickLinks

### Stoklar
- productName
- quantity
- status (attention tabanli)
- areaLabel (UI etiketi: `Alan ozeti`)
- rfidSummary (taggedQuantity / manualQuantity dagilimi)
- lastMovementAt

Not: baglayici alan listesi [STOCK-SUMMARY-CONTRACT.md](./STOCK-SUMMARY-CONTRACT.md) icindedir.

### Urunler
- productName
- productCode
- barcode
- category
- unit
- status

### Giris / cikis
- movementType
- selectedProduct
- quantity
- location
- dataMode
- rows

### Son gorulme
- searchTerm
- results
- selectedTraceSummary

### Stok detayi
- stockSummary
- criticalDates
- traceTimeline

### Hizli sayim
- sessionSummary
- countConfig
- countResults

### Tekil stok
- productSummary
- itemRows
- selectedItemTrace
- selectedItemState
- availableActions

### Customer expectations
- starter package language should stay simple and task-oriented
- product-level summary and item-level trace must stay clearly separated
- package information is visible but not customer-editable

## Operator
### Operator home
- roleSummary
- todaysTasks
- quickActions
- alertCount

### Operator giris / cikis
- movementType
- selectedProduct
- selectedItem
- quantity
- scanMode
- rows

### Operator urun bul
- searchTerm
- itemResults
- selectedItemTrace
- handoffAction

### Operator hizli sayim
- activeSession
- assignedZone
- progress
- scanResults

### Operator expectations
- reduced navigation and fewer decisions than customer admin
- action-first screens for terminal or field use
- item-level flows should be reachable without exposing full admin detail
