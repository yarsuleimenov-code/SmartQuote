# Pricing Admin Sheets Setup

This setup is separate from the existing quote/draft/estimate Apps Script.
Do not modify `google-apps-script.gs` for Pricing Admin storage.

## Workbook

Create a new Google Sheets workbook:

```text
SmartQuote Pricing Admin Storage
```

## Sheets And Columns

### variables_versions

- `variablesVersion`
- `formulaVersion`
- `status`
- `updatedAt`
- `updatedBy`
- `changeNotes`
- `variablesSnapshotJson`

### fuel_prices

- `variablesVersion`
- `fuelType`
- `currentAvg`
- `fuelSurchargePct`
- `internalFuelPrice`
- `updatedAt`
- `updatedBy`

### vehicles

- `vehicleId`
- `vehicleName`
- `category`
- `capacityCuFt`
- `maxWeightLb`
- `fuelType`
- `mpg`
- `passengerCapacity`
- `costPerMile`
- `active`
- `variablesVersion`
- `updatedAt`
- `updatedBy`

### pricing_admin_audit

- `auditId`
- `timestamp`
- `action`
- `entityType`
- `entityId`
- `previousSnapshotJson`
- `newSnapshotJson`
- `updatedBy`
- `source`

### config_exports

- `exportId`
- `timestamp`
- `formulaVersion`
- `variablesVersion`
- `exportJson`

## Apps Script Setup

1. Open the `SmartQuote Pricing Admin Storage` workbook.
2. Go to `Extensions -> Apps Script`.
3. Create or replace the script content with `google-pricing-admin-script.gs` from this repo.
4. Save the Apps Script project.
5. Run `doGet` once from the Apps Script editor to authorize workbook access.
6. Confirm that the five sheets above are created with header rows.

## Deploy Web App

1. In Apps Script, select `Deploy -> New deployment`.
2. Choose type `Web app`.
3. Execute as: `Me`.
4. Who has access: choose the intended test access level.
5. Deploy and copy the Web App URL.

## Frontend Configuration

Paste the Web App URL into [js/config.js](../js/config.js):

```js
window.PRICING_ADMIN_SCRIPT_URL = "https://script.google.com/macros/s/.../exec";
```

If `PRICING_ADMIN_SCRIPT_URL` is empty, `js/pricingAdminStorage.js` still saves locally and returns a skipped remote result instead of breaking the calculator.

## Item Catalog extension

Item Catalog extends the same Pricing Admin Apps Script and workbook. Do not deploy a second Apps Script project.

Required server-side configuration:

| Location | Setting |
| --- | --- |
| Cloudflare Pages environment | `PRICING_ADMIN_SCRIPT_URL` = deployed Pricing Admin Apps Script URL |
| Cloudflare Pages secret | `ITEM_CATALOG_GATEWAY_TOKEN` = random high-entropy value |
| Apps Script Script Properties | `ITEM_CATALOG_GATEWAY_TOKEN` = the same value |
| Cloudflare Pages | Existing `ADMIN_AUTH_TOKEN` / `ADMIN_SESSION_SECRET` for Administration sessions |

The browser calls `/api/item-catalog`. The Pages Function validates the HttpOnly Administration session for writes and forwards the gateway token server-to-server. The token must never be placed in `js/config.js` or any HTML/JavaScript frontend asset.

Deploy `google-pricing-admin-script.gs` to the existing Apps Script project, then create/update the deployment. The script creates these logical sheets on first authorized request:

```text
item_categories
item_types
item_variants
packaging_profiles
item_catalog_audit
```

### Initial seed

The reviewed seed is defined in `js/itemCatalogSeed.js` for build/audit purposes and is not loaded by Item Catalog UI. Generate the one-time payload locally:

```text
node tools/print_item_catalog_seed.js
```

Send that JSON as `payload` with action `seed_item_catalog` through an authenticated administrative setup request to `/api/item-catalog`. Seeding is rejected when `item_variants` already contains records. After success, verify the returned `catalog_version`, reload Item Catalog, and confirm 114 variants (98 Active, 16 Draft).

Do not import the catalog through browser backup. Google Spreadsheet remains the master source.

### Post-seed governed migrations

The shipment-taxonomy extension is applied to an existing catalog with the Administration-only `extend_item_catalog` action. The governed full catalog then contains 141 variants: 98 Active and 43 Draft.

Access Risk rollout uses `migrate_item_catalog_access_risk`, not a seed rerun. The action adds schema v2 fields `access_risk` and `access_check_required`, snapshots the affected sheet, validates the expected catalog version and explicit assignment payload, writes under optimistic concurrency, and restores the previous sheet/schema/catalog versions on failure. The approved initial payload contains 15 explicit assignments: 6 Medium and 9 High. All other values remain `Not set`, which means unclassified and never implies `Low`.

After migration, verify `schema_version: 2`, the resulting `catalog_version`, a `catalog_schema_migrated` audit event, Risk column/filter/card rendering, and public read-only behavior. Access Risk does not modify pricing or calculation modules.
