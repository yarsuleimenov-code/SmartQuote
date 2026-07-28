# SmartQuote Item Catalog

Status: IMPLEMENTATION CONTRACT. Owner: Product / Engineering.

## 1. Purpose and boundary

Item Catalog is the corporate reference for normalized cargo characteristics. The master source is one Google Spreadsheet accessed only through the existing Pricing Admin Apps Script API.

```text
Google Spreadsheet
-> Apps Script API
-> Item Catalog Repository
-> Item Catalog UI
```

The browser never reads the workbook directly. Item Catalog does not change Quick Quote, `js/itemCatalog.js`, Estimate, or pricing logic. Catalog Estimated Operational Volume is not pricing Effective Volume.

## 2. Workbook schema

The existing Pricing Admin workbook gains five sheets.

### `item_categories`

| Column | Rule |
| --- | --- |
| category_id | Stable `cat_*` ID; immutable |
| name | Required, unique case-insensitively |
| description | Optional |
| sort_order | Non-negative integer |
| status | `Active` or `Inactive` |
| record_version | Positive integer |
| created_at / updated_at | ISO timestamp |
| updated_by | Server-resolved actor label |

### `item_types`

| Column | Rule |
| --- | --- |
| item_type_id | Stable `type_*` ID; immutable |
| category_id | Existing Active/Inactive category |
| name | Required; unique within category |
| description | Optional |
| aliases_json | JSON string array; search/classification only |
| status | `Active` or `Inactive` |
| record_version | Positive integer |
| created_at / updated_at | ISO timestamp |
| updated_by | Server-resolved actor label |

### `item_variants`

Contains stable identity/classification, physical inputs, transport inputs, data-quality metadata, and governance fields. Derived volume/weight values are not stored as editable source fields; the API calculates and returns them.

Required columns:

```text
item_id, item_type_id, variant_code, size_variant, market_size_label, display_name,
unpacked_length_in, unpacked_width_in, unpacked_height_in, unpacked_weight_lb,
packaging_profile_id, packaging_factor_override, packaging_weight_lb_override,
stowability_factor_override, stackable, irregular_shape, fragile,
requires_packaging, disassembly_recommended, suggested_team_size,
source_type, source_refs_json, sample_size, calculation_method, confidence,
research_notes, last_reviewed_at, reviewed_by, status,
record_version, created_at, updated_at, updated_by,
access_risk, access_check_required
```

`size_variant` is strictly `XS`, `S`, `M`, `L`, or `XL` and remains an internal normalization class. `market_size_label` is a separate broker-facing market, capacity, section-count, or physical-size label. Active variants require it; Draft variants may leave it empty while evidence is reviewed. `display_name` is derived consistently from Item Type and Market Size and is never an identifier.

Active uniqueness is enforced for both `item_type_id + size_variant` and `item_type_id + market_size_label`. `variant_code` is required and globally unique; use it only when a constructively distinct business variant must be identified. Stable `item_id` values do not change when labels change.

### `packaging_profiles`

```text
packaging_profile_id, name, description,
default_packaging_factor, minimum_packaging_factor,
default_stowability_factor, default_packaging_weight_lb,
status, record_version, created_at, updated_at, updated_by
```

Packaging Profile is a reference, not an Item Catalog hierarchy level.

### `item_catalog_audit`

```text
audit_id, timestamp, action, entity_type, entity_id,
expected_version, resulting_version,
previous_snapshot_json, new_snapshot_json,
updated_by, source, request_id
```

## 3. Versioning and IDs

- API responses include `schema_version` and `catalog_version`.
- `schema_version` changes only for data-contract migrations.
- `catalog_version` changes after every successful catalog mutation.
- Every mutable record has `record_version` and `updated_at`.
- IDs are server-validated stable slugs: `cat_*`, `type_*`, `item_*`, `pack_*`.
- Display names never serve as identifiers.
- IDs cannot be changed after creation.
- Inactive records are retained; physical deletion is not supported.

Current schema version: `3`.

Schema v2 added nullable governed access fields to `item_variants`:

- `access_risk`: empty, `Low`, `Medium`, or `High`;
- `access_check_required`: empty, `Yes`, or `No`.

They are manually maintained master data. No dimension, volume, weight, building, pricing, or runtime rule derives either value.

In UI and business language, an empty value is displayed as `Not set`. It means no explicit classification has been approved and must not be interpreted, filtered, reported, or defaulted as `Low`.

Schema v3 adds `market_size_label`. Its controlled interpretation priority is: recognized US market standard; seats; modular sections; dominant physical dimension; branded retail standard; exact neutral dimensions. It does not replace `size_variant`, alter physical inputs, or affect calculations. Broker-facing names place the governed size before the Item Type, for example `Queen Mattress`, `3-Section Sectional`, `5½ ft Sideboard / Credenza`, and `70 in U-Haul TV Box`. Dimensions and the internal class remain visible separately.

The schema-v3 rollout includes a governed one-time recovery action for the known case where Google Sheets appended `market_size_label` to the physical header row while migrated records were written in canonical column order. `repair_item_catalog_market_label_header` changes only the header order, accepts the current `catalog_version` for optimistic concurrency, validates approved record/classification counts and required fields, writes `catalog_schema_repaired` to the audit log, and advances `catalog_version`. Any layout or count mismatch restores the previous header and version. Normal batch writes now preserve canonical headers, while single-record writes reject a non-canonical layout.

## 4. Status and transitions

Variants:

```text
Draft -> Active
Draft -> Inactive
Active -> Inactive
Inactive -> Active
```

Only Administration mode may mutate records. All users may read Active records. Administration reads Draft and Inactive records as well.

Activation requires all validations to pass. Deactivate/Reactivate are explicit API actions and produce audit events. Categories, types, and packaging profiles support Active/Inactive.

## 5. Calculation contract

A single pure frontend calculation module and equivalent server validation use:

```text
Physical Volume, ft3 = Length x Width x Height / 1728
Estimated Packed Weight, lb = Unpacked Weight + Packaging Weight
Estimated Operational Volume, ft3 = Physical Volume x Packaging Factor x Stowability Factor
```

- Default Packaging Factor: `1.15`.
- `No Packaging` may use `1.00`; every other profile has minimum `1.15`.
- Default/minimum Stowability Factor: `1.00`.
- Profile defaults apply unless an allowed variant override is present.
- Calculations do not round intermediate values.
- UI displays volume to one decimal and weight to whole pounds.
- Suggested Team Size is advisory and has no pricing effect.
- Oversize is derived centrally from approved thresholds, never manually entered.

Initial oversize thresholds are conservative catalog-review thresholds, not vehicle-fit or pricing rules: any dimension greater than `96 in`, packed weight greater than `300 lb`, or physical volume greater than `150 ft3`. These values are versioned catalog configuration and require Product approval to change.

## 6. API contract

The existing Pricing Admin Apps Script endpoint is extended.

### Read actions (`GET`)

```text
?action=get_item_catalog&include_inactive=false
?action=get_item_catalog&include_inactive=true
```

Response:

```json
{
  "success": true,
  "schema_version": 3,
  "catalog_version": "catalog-...",
  "categories": [],
  "item_types": [],
  "item_variants": [],
  "packaging_profiles": []
}
```

`include_inactive=true` is honored only for a server-validated Administration request.

### Write actions (`POST`)

```text
save_item_category
save_item_type
save_item_variant
duplicate_item_variant
set_item_catalog_status
save_packaging_profile
extend_item_catalog
migrate_item_catalog_access_risk
migrate_item_catalog_market_labels
migrate_item_catalog_common_items
```

Every write request contains:

```json
{
  "action": "save_item_variant",
  "admin_session": "opaque server-issued session reference",
  "request_id": "client-generated idempotency id",
  "expected_catalog_version": "catalog-...",
  "payload": {
    "expected_record_version": 3
  }
}
```

No shared secret or administrative token is embedded in frontend code. Deployment must validate an opaque server-side Administration session using Script Properties or the existing trusted proxy/session layer.

## 7. Validation

- Required: category, item type, internal size, display name, dimensions, unpacked weight, packaging profile, source type, calculation method, confidence, status. Active variants also require Market Size Label.
- Dimensions and unpacked weight must be greater than zero.
- Packaging Factor is at least the profile minimum.
- Stowability Factor is at least `1.00`.
- Packaging weight and sample size cannot be negative.
- Suggested Team Size is a positive integer.
- Derived values and oversize are read-only.
- Active `item_type_id + size_variant` must be unique.
- Active `item_type_id + market_size_label` must be unique case-insensitively.
- `variant_code` must be globally unique.
- Active Item Type aliases may not conflict case-insensitively.
- Referenced category, type, and packaging profile must exist.
- Draft may retain incomplete research metadata but cannot violate numeric or identity integrity.
- Access Risk may be empty or `Low / Medium / High`; Access Check Required may be empty or `Yes / No`.
- Broker-facing names are derived server-side as `<Market Size> <Item Type>`; clients cannot persist a conflicting `display_name`.
- Physical length labels use whole or half feet only: `4 ft`, `4½ ft`, `5 ft`, and so on. Decimal feet, textual `feet`, mixed fractions, apostrophe/quote notation, and non-TV inch labels are rejected.
- TV and TV Box capacity labels may use whole-inch diagonal notation such as `55 in` or `70 in`.
- Recognized bed labels, seat/section counts, gallon capacities, and governed categorical sizes remain valid when a stable foot classification is not meaningful.

Apps Script repeats all write validation; frontend validation is usability only.

## 8. Optimistic concurrency

Every mutation runs under a script lock and checks both:

1. `expected_catalog_version` against the current catalog version;
2. `expected_record_version` against the stored record version for updates.

On mismatch, the API returns `409` semantics in the JSON contract:

```json
{
  "success": false,
  "conflict": true,
  "code": "VERSION_CONFLICT",
  "current_catalog_version": "catalog-...",
  "current_record": {}
}
```

The server never applies silent last-write-wins. UI preserves unsaved form input, shows the conflict, and requires reload/review before retry.

## 9. Cache and fallback

- Cache key contains only the last successfully loaded API response.
- Cache is updated only after a successful read or confirmed backend write followed by readback.
- Pending edits are never written into the catalog cache.
- If API is unavailable, cached data is shown read-only with an explicit `Cached data` warning and cached timestamp.
- If no cache exists, UI shows an unavailable empty state.
- Browser backup does not export or import the centralized catalog cache.

## 10. Audit events

Required events:

```text
category_created / category_updated / category_deactivated / category_reactivated
item_type_created / item_type_updated / item_type_deactivated / item_type_reactivated
item_variant_created / item_variant_updated / item_variant_duplicated
item_variant_activated / item_variant_deactivated / item_variant_reactivated
packaging_profile_created / packaging_profile_updated
version_conflict_rejected / validation_rejected
catalog_seed_applied / catalog_schema_migrated
catalog_taxonomy_extended
catalog_common_items_migrated
```

Audit snapshots are server-generated and formula-injection-safe. Authentication/session secrets are never logged.

## 11. Seed methodology

Seed execution is a governed batch operation. The API validates the complete payload and all cross-sheet references before writing, snapshots the four target sheets, writes each entity set with one batch `setValues`, and changes `catalog_version` only after every batch succeeds. If a batch fails, the sheet snapshots are restored and the previous catalog version remains authoritative. Google Sheets does not provide cross-sheet transactions; the script lock, pre-validation, batch duration, rollback, and final version switch are the supported consistency boundary.

The initial seed combines:

- Kommo deals created from 2026-01-01;
- official manufacturer specifications;
- large furniture retailer specifications;
- recognized transportation/handling references;
- documented expert estimates only where evidence is insufficient.

Kommo composite titles such as `2 items for transport` are excluded unless item composition is recoverable. Medians use cleaned single-item observations. Outliers, unit reconciliation, sample size, source register, and confidence assignment are documented. Draft/Low records remain available to administrators; only sufficiently supported records are Active.

### Initial source register

| ID | Scope | Source |
| --- | --- | --- |
| `SRC_KOMMO` | Internal observed titles, subcategories, dimensions, volume, weight | `kommo_export_leads_2026-07-14 (1).xlsx`; 2,163 records created in 2026, 564 with complete dimensions; composite/ambiguous records excluded |
| `SRC_IKEA_SEATING` | Sofa/loveseat/sectional/ottoman dimensional families and packaged weights | IKEA KIVIK buying guide and current product specifications: https://www.ikea.com/us/en/files/pdf/36/e1/36e1172c/kivik_june_8_2021.pdf and https://www.ikea.com/us/en/p/kivik-sofa-gunnared-medium-gray-s99499707/ |
| `SRC_IKEA_TABLES` | Dining tables/chairs and table size families | IKEA table buying guide and DANDERYD/SKOGSTA specifications: https://www.ikea.com/us/en/files/pdf/21/93/219398c6/tables_may_25_2021.pdf and https://www.ikea.com/us/en/p/danderyd-skogsta-table-and-6-chairs-s59545184/ |
| `SRC_IKEA_STORAGE` | Cabinet, nightstand, bookcase and storage size families | IKEA HEMNES/BILLY guides and current product specifications: https://www.ikea.com/us/en/files/pdf/59/ab/59abec39/hemnes_lr_oct_2025.pdf and https://www.ikea.com/us/en/files/pdf/89/61/89611bdd/billy_jul_2024.pdf |
| `SRC_IKEA_BEDS` | Bed frame size families and weights | IKEA IDANÄS and VIHALS specifications: https://www.ikea.com/us/en/p/idanaes-bed-frame-white-70458910/ and https://www.ikea.com/us/en/p/vihals-bed-frame-white-30602448/ |
| `SRC_IKEA_OFFICE` | Desk and office furniture benchmarks | IKEA BEKANT specifications: https://www.ikea.com/us/en/p/bekant-desk-white-s19006323/ |
| `SRC_IKEA_LIGHTING` | Floor/table lamp dimensional benchmark families | IKEA US product specifications and FY26 catalog: https://www.ikea.com/us/en/files/pdf/46/4b/464b0041/fy26-l1-refresh-with-july-news-and-hfa_final.pdf |
| `SRC_IKEA_DECOR` | Mirrors and framed decor size families | IKEA US FY26 catalog: https://www.ikea.com/us/en/files/pdf/46/4b/464b0041/fy26-l1-refresh-with-july-news-and-hfa_final.pdf |
| `SRC_IKEA_RUGS` | Common rug size families and transport form | IKEA US FY26 catalog: https://www.ikea.com/us/en/files/pdf/46/4b/464b0041/fy26-l1-refresh-with-july-news-and-hfa_final.pdf |
| `SRC_GE_APPLIANCES` | Major appliance dimensional families | GE washer specification sheet and Home Depot GE catalog: https://www.homedepot.com/catalog/pdfImages/1b/1b17198d-e00d-4a89-b22a-3f4302c6d4fa.pdf |
| `SRC_MANUFACTURER_FITNESS` | Fitness equipment dimensional families | Manufacturer family benchmarks; initial records remain Draft/Low until model-level source review |
| `SRC_DELISAUR_SHIPMENTS_20260714` | Shipment taxonomy frequency and missing Item Type discovery | `National_Delivery_Lanes_Delisaur_Shipments_2026-07-14T0601.csv`; 1,066 rows, 57 source subcategories; contains no physical dimensions or weights |
| `SRC_CASPER_US_BED_SIZES` | US Twin, Twin XL, Full, Queen, King and California King naming/dimensions | Casper official size guide: https://casper.com/pages/size-guide |
| `SRC_UHAUL_BOX_SIZES` | Moving-box and wardrobe-box retail names, assembled dimensions and capacity | U-Haul official moving-box guide and product specifications: https://www.uhaul.com/Tips/Packing/Buying-Boxes-for-Moving-A-Complete-Guide-26929/ and https://www.uhaul.com/Tips/Packing/Wardrobe-Boxes-Your-Complete-Guide-25141/ |
| `SRC_COMMON_ITEMS_20260728` | Internal list of frequently quoted items and operational size allowances | `common items.xlsx`, supplied by Operations on 2026-07-28; ambiguous rows are excluded rather than imported automatically |
| `SRC_HOME_DEPOT_BOX_SIZES` | Home Depot Small/Medium/Large/Extra Large moving-box assembled dimensions and handling limits | https://www.homedepot.com/p/316235410, https://www.homedepot.com/p/316235435, https://www.homedepot.com/p/316324894, https://www.homedepot.com/p/316235468 |
| `SRC_LOWES_BOX_SIZES` | Lowe’s Small/Medium/Large/Extra Large moving-box assembled dimensions | https://www.lowes.com/pd/Lowe-s-16-in-W-x-12-in-H-x-12-in-D-Classic-Small-Cardboard-Moving-Box-with-Handle-Holes/5015199531, https://www.lowes.com/pd/Lowe-s-18-in-W-x-16-in-H-x-18-in-D-Classic-Medium-Cardboard-Moving-Box-with-Handle-Holes/3623090, https://www.lowes.com/pd/Large-Cardboard-Moving-Box-Actual-18-in-x-24-in/3265419, https://www.lowes.com/pd/Lowe-s-X-Large-Cardboard-Moving-Box-Actual-22-in-x-22-in/50342442 |
| `SRC_UHAUL_WARDROBE_BOXES` | U-Haul Small/Medium/Large wardrobe-box assembled dimensions and handling limits | https://www.uhaul.com/MovingSupplies/Boxes/Clothing-Moving-Boxes/Banded-Shorty-Wardrobe-Box/?id=19407, https://www.uhaul.com/MovingSupplies/Boxes/Clothing-Moving-Boxes/Banded-Space-Saver-Wardrobe-Box/?id=19406, https://www.uhaul.com/MovingSupplies/Storage-Solutions/Banded-Grand-Wardrobe-Box/?id=19405 |
| `SRC_HOME_DEPOT_WARDROBE_BOXES` | Home Depot Medium/Large wardrobe-box assembled dimensions | https://www.homedepot.com/p/331942952 |
| `SRC_LOWES_WARDROBE_BOXES` | Lowe’s Extra Large wardrobe-box assembled dimensions | https://www.lowes.com/pd/Lowe-s-24-in-W-x-44-in-H-x-24-in-D-X-Large-Moving-Box-Durable-X-Large-Cardboard-Wardrobe-Moving-Boxes-with-Handle-Holes/50332857 |
| `SRC_UHAUL_TV_BOXES` | U-Haul expandable TV-box supported diagonal and maximum assembled envelope | https://www.uhaul.com/MovingSupplies/Boxes/Electronics-Boxes/Medium-TV-Kit/?id=19692, https://www.uhaul.com/MovingSupplies/Boxes/Electronics-Boxes/Flat-Panel-TV-Kit/?id=16343, https://www.uhaul.com/MovingSupplies/Boxes/Electronics-Boxes/Flat-Panel-TV-Moving-Box-Kit-Fits-TVs-up-to-86-in-/?id=24060 |
| `SRC_HOME_DEPOT_TOTES` | 18-gallon Sterilite and 30-gallon HDX tote outer dimensions | https://www.homedepot.com/p/204588001 and https://www.homedepot.com/p/202523604 |

Source URLs are governance evidence and are intentionally not rendered in Item Catalog UI. The production baseline was initially seeded with 114 variants: 98 Active/Medium and 16 Draft/Low. Appliance and fitness records remain Draft pending model-mix review.

### Shipment taxonomy alignment

The governed seed now also contains 10 Item Types and 27 provisional variants discovered from the Delisaur shipment taxonomy: Sleeper Sofa, Media Console, Wardrobe / Armoire, Bunk / Loft Bed, Ceiling Light, Bar Cart, Recliner, Daybed, Chaise Lounge, and Storage Chest / Trunk. All 27 variants are `Draft / Low Confidence`, use documented expert-estimate dimensions, and require manufacturer/model evidence before activation. The complete seed is therefore 141 variants: 98 Active and 43 Draft.

`data/item-catalog-source-crosswalk.json` maps all 57 source subcategories and reconciles all 1,066 rows. Ambiguous sets, heterogeneous patio/decor groups, and dirty source classifications remain explicit review outcomes rather than being silently mapped.

Existing non-empty catalogs use the Administration-only `extend_item_catalog` action instead of rerunning the initial seed. It checks the expected catalog version, rejects existing stable IDs, validates the complete merged catalog before writing, batch-replaces only `item_types` and `item_variants`, restores both sheet snapshots on failure, switches `catalog_version` only after successful writes, and records one `catalog_taxonomy_extended` audit event.

### Access risk classification

Schema v2 introduces a manual access-risk classification without changing pricing or catalog calculations. The table shows one compact `Risk` column and supports filtering by `Low / Medium / High`. The item view/edit card shows both Access Risk and Access Check Required. Public mode remains read-only.

The initial governed assignments cover only 15 obvious large-access cases: large Sofa, Sectional, Sleeper Sofa, Bed Frame, Bunk / Loft Bed, and Wardrobe / Armoire variants. The governed distribution is 6 Medium and 9 High. Every other variant remains `Not set` until reviewed; `Not set` is absence of classification and `Low` is never inferred automatically.

Existing workbooks use the Administration-only `migrate_item_catalog_access_risk` action. It appends the two sheet columns through the normal header migration, validates an explicit item-level assignment payload, snapshots and batch-rewrites `item_variants`, increments only assigned record versions, publishes schema version 2 after the successful write, restores the sheet and versions on failure, and records `catalog_schema_migrated`.

### Broker-facing market-size migration

Schema v3 replaces broker-visible abstract suffixes with governed market labels while retaining XS–XL internally. The Administration-only `migrate_item_catalog_market_labels` action requires an explicit assignment for every Active record, rejects missing Active labels and duplicate Active Item Type + Market Size combinations, derives `display_name` server-side, snapshots and batch-rewrites `item_variants`, increments assigned record versions, and publishes schema/catalog versions only after a successful write. Unknown Inactive records, including historical QA artifacts, are preserved without fabricated labels and reported as `unclassified_inactive`. Failure restores the sheet snapshot and both previous versions. The frontend uses a new confirmed-cache namespace for schema v3 rollout; the migration also changes `catalog_version`, and the next successful authoritative read replaces cached catalog data.

The governed 141-variant migration changes labels and display names only. It does not change dimensions, weight, Operational Volume, Access Risk, status, confidence, pricing, Quick Quote, Estimate, or legacy `js/itemCatalog.js`.

### Common-items normalization

The governed `common-items-2026-07-28-v1` migration prepares the catalog for frequently quoted positions without changing schema v3 or importing the workbook directly. It explicitly normalizes all 141 governed variants, preserves the two known Inactive QA records, adds one `Moving Supplies` category, nine Item Types, and 27 sourced variants:

- 4 neutral standard moving boxes using the explicit operational dimensions from the common-items workbook;
- 4 U-Haul, 4 Home Depot, and 4 Lowe’s standard moving boxes;
- 3 U-Haul, 2 Home Depot, and 1 Lowe’s wardrobe boxes;
- 3 U-Haul TV boxes, named by supported diagonal;
- 18-gallon and 30-gallon `Storage Tote / Bin` variants.

All added records use verified assembled outer dimensions. Box/tote weight is a conservative handling-capacity benchmark because actual contents vary; it is advisory catalog data and has no pricing effect. Added boxes use `No Packaging`, so catalog Operational Volume is based on the already packed outer envelope and does not apply a second packaging allowance.

The migration also:

- derives every broker-facing name with size first;
- changes exact length families to whole/half-foot labels while retaining internal inches;
- replaces non-TV inch labels with stable market or categorical labels;
- renames `Sideboard` to `Sideboard / Credenza`, adds `credenza` as an alias, and soft-deactivates the legacy `Credenza` Item Type and its three variants;
- preserves stable IDs, existing physical dimensions, weights, Access Risk, confidence, and statuses except for that explicit soft merge;
- snapshots `item_categories`, `item_types`, and `item_variants`, validates the complete merged catalog, checks `catalog_version`, restores all three sheets on failure, and writes one `catalog_common_items_migrated` audit event.
- uses `tools/print_item_catalog_common_items_request.js` for Windows PowerShell 5 rollout so the complete HTTP body remains ASCII JSON while `½` and `Lowe’s` are transported as Unicode escapes.

The renamed set is governed by `data/item-catalog-common-items-migration.json`; it contains the record-level mapping for all 141 existing variants. The broker-visible groups are:

| Group | Canonical examples |
|---|---|
| Seating | `3-Seat Sofa`, `Large 4-Seat Sofa`, `3-Section Sectional`, `Large Armchair` |
| Tables and casegoods | `3½ ft Dining Table`, `5 ft Desk`, `6 ft Dresser`, `5 ft Sideboard / Credenza` |
| Beds | `Twin Bed Frame`, `Queen Mattress`, `King Headboard` |
| Decor and lighting | `8 ft Rug`, `Large Mirror`, `Small Floor Lamp`, `Large Table Lamp` |
| Moving supplies | `Large Moving Box`, `Medium U-Haul Moving Box`, `Extra Large Lowe’s Moving Box`, `70 in U-Haul TV Box`, `18 gal Storage Tote / Bin` |

Excluded workbook rows remain explicit:

- `TV 50` / `TV 75`: rounded envelopes with no model-level weight;
- two unlabeled `Queen bed` component rows;
- `sofa 2 seats`: dimensions missing;
- unmatched vacuum, laundry basket, trash can, and similar rows without sufficient weight/model evidence;
- misspelled retailer shorthand duplicated by governed vendor families;
- Twin XL and `King XL` mattress rows: the former exceeds the current five Active internal size classes and the latter is not a recognized US mattress standard.

No excluded item is created or activated. Current standards still absent are Twin XL bed-frame/headboard variants, Box Spring, and California King bed-frame/headboard variants; they require a separate decision on the five-class `size_variant` constraint.

### Production rollout checkpoint

Schema v2 was deployed and migrated in production after merge commit `021a09c2d479c8c5769768d2c9de3909d96601f8`. The migration published catalog version `catalog-20260715053330779-67ba236c` and applied all 15 explicit assignments. This checkpoint documents rollout state; current live versions continue to be determined by the API and audit log after later governed mutations.

## 12. Future Estimate integration

Out of scope. Future integration will store `item_id`, `catalog_version`, and a full catalog snapshot in Estimate. Historical Estimates must never recalculate from current catalog norms.
