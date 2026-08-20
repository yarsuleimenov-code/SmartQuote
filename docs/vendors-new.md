# Vendors_new

Status: WORKING READ-ONLY PROTOTYPE. Owner: Operations / Administration. Updated: 2026-08-20.

## Decision and scope

`vendors_new.html` is a standalone catalog-first prototype for finding a product or service, reviewing every relevant supplier offer, and making an explainable supplier choice. The intended deployed route is `/vendors_new`; the source route used for local QA is `/vendors_new.html`.

The frozen `/vendors` implementation is not a basis for further UX development. Its code and route remain unchanged. This page does not implement purchase requests, approvals, purchase orders, payments, accounting, inventory, receiving, or production workbook writes.

Minimal ready result:

- search a product, service, alias, vendor, or offering text;
- evaluate filters against all linked offerings;
- expose every linked offering, including excluded/inactive context;
- keep manual `Preferred` independent from `Best comparable price`;
- show comparison eligibility, freshness, source, fallback and archive/inactive state;
- expose vendor contacts and related offerings;
- keep editing unavailable until trusted authorization and a versioned write API exist.

## 1. Frozen `/vendors` implementation

### Implemented

The completed prototype contains normalized categories, catalog items, vendors, offerings, contacts, saved lists, stable IDs, record versions, archive metadata, audit events, an API/repository pattern, cache fallback, bundled preview, and imported workbook data. The 2026-07-21 dataset contains 5 categories, 84 items, 54 vendors, 113 offerings, 52 contacts, 1 list, and 275 lineage rows.

### Safe reuse

| Asset | Decision | Conditions |
| --- | --- | --- |
| Stable IDs and many-to-many item/vendor/offering model | Reuse | Preserve references, archive and version metadata |
| `GET /api/vendors-directory` | Reuse read-only through an adapter | Never infer missing comparison fields; no writes during prototype QA |
| Categories, aliases, contacts, regions, lists and lineage | Reuse | Normalize blanks and expose incomplete records |
| Cache/snapshot concept | Reuse | Always show source and snapshot creation time |
| Status, archive, version and audit concepts | Reuse | Define eligibility consistently in client and server |
| Imported data | Conditional | Field-level review against schema v2 is required |

### Do not carry forward

- three equal product/service/vendor starting tabs when the main task starts from a need;
- treating the first offer, lowest raw number, preferred vendor or recommendation as one concept;
- automatic preferred assignment;
- search or filters that inspect only a selected/first offer;
- price comparison without equal currency, price unit, package quantity, minimum quantity, shipping basis, tax basis and payment terms;
- hiding inactive/archived context without an exclusion reason;
- admin controls that imply trusted authorization when only UI visibility exists;
- fallback without source and snapshot time;
- requisition, approval, order, payment, accounting or stock workflows.

### Frontend/backend/data mismatches

1. The backend model represents multiple offers, contacts, archive/restore, versions and preference; the old UI does not consistently expose them.
2. Existing offers often lack package quantity, shipping/tax basis, availability, verification date or comparable terms; a numeric price alone cannot define `Best price`.
3. Statuses exist in multiple layers, but recommendation eligibility was not one explicit shared rule.
4. The imported dataset has zero explicitly preferred offers, while the old presentation can be read as if a recommendation exists.
5. Backend writes assume an Admin session, but the prototype has no complete trusted Viewer/Editor/Admin authorization boundary.
6. Current data shares one item shape. Schema v2 keeps `kind` and allows product/service-specific required attributes.

## 2. Best-practice research

Official product documentation and product sites were used; no third-party interface was copied.

| Product / class | Pattern and business task | Project decision |
| --- | --- | --- |
| [SAP Ariba supplier search](https://help.sap.com/docs/strategic-sourcing/supplier-management-setup-and-administration/searching-for-suppliers) and [catalog format](https://help.sap.com/doc/dd9aea80f0181014be7acfccf54895cf/2511/en-US/CatalogFormat.pdf) | Supplier filters use category, region, qualification and preferred status. Ranking applies text relevance before preferred/popularity; partial items support configurable services. | Use relevance-first search and an independent Preferred label. Allow partial service records only with visible incomplete/quote-required state. |
| [Oracle Fusion Cloud Procurement](https://docs.oracle.com/en/cloud/saas/procurement/26c/oaprc/using-procurement.pdf) | Search uses name, relationship, category, item, description, qualification and approved-supplier list. | Use a Vendors view plus global search over vendor and linked offer data. Reject sourcing-event workflow. |
| [Coupa catalogs](https://docs.coupa.com/en/supplier-documentation/coupa-for-suppliers/the-coupa-supplier-portal-or-csp/features-and-processes-in-the-coupa-supplier-portal/catalogs/about-catalogs) and [Suppliers API](https://docs.coupa.com/en/developer-documentation/the-coupa-core-api/resources/reference-data-resources/suppliers-api-suppliers) | Searchable catalog content is curated/approved; hosted and punchout catalogs are distinct. | Use controlled aliases/categories/source and review status. Reject punchout synchronization until scale proves need. |
| [Odoo vendor pricelists](https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/purchase/manage_deals/rfq.html) and [alternative comparisons](https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/purchase/manage_deals/calls_for_tenders.html) | Product-vendor records include quantity, unit price and lead time; alternatives compare more than price. | Use quantity/unit/lead time and explicit basis. Reject RFQ/order lifecycle as out of scope. |
| [Procurify vendor management](https://www.procurify.com/procure-to-pay/procurement/vendor-management-system/) | Central vendor records, contacts, preferred suppliers and product catalog. | Use vendor cards with regions, status, contacts and offers. Exclude contract/approval workflow. |
| [Precoro supplier management](https://help.precoro.com/how-to-manage-suppliers-in-precoro) | Create and approve permissions are separate; deactivated suppliers leave normal search and can be restored. | Separate Editor/Admin authority; exclude inactive/archive from recommendations; preserve review/archive modes. |
| [ServiceNow catalog availability](https://www.servicenow.com/docs/r/servicenow-platform/service-catalog/t_AppUserCritItemsCat.html) | Availability and admin roles govern catalog visibility; category rules do not guarantee item-level enforcement. | Enforce item/offer eligibility and document that hidden controls are not security. Reject complex entitlements now. |

Applied principles: start from need; keep direct vendor lookup secondary; separate relevance from preference; compare normalized offers; keep inactive/archive recoverable but out of recommendations; treat freshness/source/incompleteness as first-class states; separate creation, approval and access administration.

## 3. Business scenarios

| # | Main path | Required data | Error / exception |
| ---: | --- | --- | --- |
| 1 | Search need/item/service/alias → select position | item ID, kind, name, aliases, category, offer links | no results, incomplete/archived item |
| 2 | Open position → review all suppliers | vendor/offer IDs, statuses, region, availability | no eligible offers, inactive vendor, archived offer |
| 3 | Select comparable offers → inspect normalized columns | basis, price/quote-required, freshness | incompatible basis with reason, fewer than two prices |
| 4 | Search vendor → Vendors result | vendor ID, name, status, linked offers | duplicate name, inactive/archive |
| 5 | Open vendor → contacts, regions, offers | contacts, regions, status, links | missing contacts/region, stale offers |
| 6 | Open Data review/freshness filter | verified date, source, version, status | Never verified, stale, missing source |
| 7 | Editor chooses Manage data | trusted role, IDs, version | disabled prototype; future permission/version/validation errors |
| 8 | Authorized user sets preferred offer | offer ID, actor, timestamp, audit | inactive/archived/blocked offer; conflict |
| 9 | View Preferred and Best price separately | explicit preferred + eligible price group | preferred absent/different; no comparable prices |
| 10 | Admin opens Archive → restores | archive metadata, dependencies, version | dependency conflict, permission, already restored |
| 11 | Open Lists → list → item | list ID/name/purpose/item IDs | missing item link, empty list, write unavailable |

## 4. UX options and decision

### Option A — catalog-first (recommended)

Search need/item/service/alias → select item → review the comparison table → open a specific vendor when needed. Expected 2–3 meaningful actions. It matches the dominant scenario, exposes alternatives together, makes price/preference separation visible, works for 84 items and scales through search, filters and review queues. Limitation: vendor administration is a secondary tab; heterogeneous services need quote-required and kind-specific fields.

### Option B — vendor-first

Search supplier → open vendor → inspect items/services → open offer. Expected 2 actions if the vendor is known, 3–4 if the item is known. It is strong for contact lookup and relationship maintenance, but weak for neutral comparison and anchors users to known suppliers.

Decision: Option A is the start screen; Option B remains the `Vendors` view. Both workflows live in one simple directory.

## 5. Information architecture

```text
Vendors_new
├── Catalog (start)
│   ├── global search + filters
│   ├── item/service results
│   └── item detail + embedded offer comparison
├── Vendors
│   └── vendor search + vendor card + contacts + related offers
├── Lists
│   └── purpose-specific working lists
└── Data review
    └── stale, never verified, incomplete and inactive issues
```

`Compare` is embedded because comparison without an item/basis has no business meaning. `Archive` and `Admin` are future privileged modes, not primary navigation. Editing is contextual through `Manage data`, currently disabled with an honest explanation.

## 6. Business rules

- `Preferred` is set only by an authorized user and stored with actor, timestamp and audit context. Missing displays `Not assigned`.
- `Best comparable price` uses only active, non-archived offers from eligible vendors.
- A group requires equal currency, price unit, package quantity, minimum quantity, shipping basis, tax basis and payment terms.
- `Quote required` is not a price and never enters minimum-price calculation.
- Inactive vendor/offer cannot be preferred/recommended, but may remain visible as excluded context.
- Unknown verification date displays `Never verified`; stale threshold is currently 90 days.
- Search and filters evaluate every linked offer and vendor.
- Products/services retain separate `kind` and may receive different validation contracts.

## 7. Comparison data

Mandatory: stable item/service, vendor and offer IDs; kind/relationships; vendor/offer status; archive/version; region or `Not set`; numeric price or `Quote required`; currency/unit when numeric; nullable verification date; information source; preferred flag plus setter/time when true.

Recommended: package contents, minimum quantity, shipping basis/cost, tax basis/value, payment terms, availability, lead time, source URL/reference and exception comment.

Optional until a scenario confirms need: separate shipping/tax number, brand/warranty, service scope/rate basis/SLA, internal rating. No composite supplier score is included because weights and ownership are not approved.

## 8. Data/API changes

The prototype adds a client-side schema-v2 adapter without changing production sheets or API contracts. It reads the current response and treats safely missing values as unknown/non-comparable.

Target additions: `item.kind`; offer price state, package/minimum quantity, shipping/tax basis and value, payment terms, availability, lead time, verification, source, comment, preferred setter/time; shared status, record version, archive, timestamps and actor.

Recommended evolution:

1. Keep current `GET /api/vendors-directory` for compatibility.
2. Add a versioned read contract only after workbook mapping validation.
3. Enforce eligibility/comparison server-side when multiple clients or scale require it.
4. Add create/update/archive/restore/set-preferred only with trusted RBAC, optimistic concurrency, validation and audit.
5. Test mutations in a separate workbook/environment; production writes require separate approval.

## 9. Interface states and RBAC

| State | Presentation |
| --- | --- |
| Loading | progress and loading text |
| Empty/no results | cause-specific empty state and reset |
| Incomplete | issue badge and missing-field explanation |
| Stale/Never verified | status plus date or explicit no-date text |
| Timeout/cache/preview | fallback cause, source and snapshot time |
| Version conflict | blocking banner; reload/review before retry |
| Insufficient permission | contextual dialog; no fake write |
| Archived/inactive | excluded by default; visible only in proper context/mode |
| No comparable prices | explicit reason, no false minimum |

Target roles: Viewer searches/views/compares; Editor creates/edits reference data; Admin governs roles, categories, import, archive/restore and preferred policy.

Current limitation: there is no complete trusted authorization boundary. Hiding browser controls is not security. All administrative controls are disabled UX prototypes and the new repository performs GET only.

## 10. Implementation and QA

Implemented: `vendors_new.html`, `assets/vendors-new.css`, `js/vendorsNewData.js`, `js/vendorsNewModel.js`, `js/vendorsNewRepository.js`, `js/vendorsNewPage.js`, `tools/build_vendors_new_snapshot_v2.py`, and `tools/smoke_test_vendors_new.js`.

The 2026-08-20 bundled snapshot is generated from the normalized `Vendor Directory v2` workbook: 12 categories, 84 catalog items (20 services and 64 products), 67 organizations, 123 offerings, 168 public contacts, 113 open review items and 1 generated list. Contact-only organizations and marketplaces remain contacts/vendors rather than false service items. `ELD monitoring and support` remains a Service distinct from the physical `ELD` Product. `For new vehicle` is generated from 14 governed item flags. Draft and inactive organizations/offerings are visible for context but ineligible for Preferred or Best price.

The `Selections` sheet contains no explicit Preferred assignments, so the snapshot contains zero. Numeric and `Quote required` states come from the governed offering/version records; quote-required offers never enter price comparison. The source-owned `DataReview` queue replaces duplicated synthetic review noise. Two contact rows containing payment handles are deliberately excluded from the public bundle. The repository remains GET-only and accepts a remote directory only when its schema and snapshot are at least as current as the confirmed bundled source.

| Browser/E2E scenario (2026-08-20) | Result |
| --- | --- |
| Product, service, alias, vendor and contact search | Passed: 84 catalog items and 20 governed service needs |
| Region/status filters across all offers | Passed |
| All item offers visible | Passed: active, stale, incomparable and inactive context |
| Preferred absent in the source snapshot | Passed: 0 automatic assignments |
| Preferred differs from Best price | Passed in an independent model regression fixture |
| Quote required/inactive/stale/never verified/incompatible prices | Passed with correct exclusion/reason |
| Vendor card/contacts, empty result | Passed |
| Cache fallback and bundled source/timestamp | Passed |
| Desktop browser | Passed: shared sidebar, compact header, six-control toolbar and no page overflow |
| Tablet 1024 × 900 | Passed: off-canvas navigation, compact toolbar and internal table scrolling |
| Mobile 390 × 844 | Passed: cards, hidden table header, no horizontal overflow |
| Fresh desktop/mobile browser console | Passed: no errors/warnings |
| Production mutation | Not performed; repository has no write method |

Automated model smoke: 84 items, 20 services, 67 organizations, 123 offerings, 168 public contacts, 14 list links, 0 Preferred assignments and 113 source-owned data-review issues. The independent comparison fixture confirms that inactive/draft/different-basis offers cannot win and manual Preferred remains separate from Best price.

### SmartQuote design-system alignment

Current runtime references:

- `quick-quote.html` — primary approved compact workspace, header, control height, spacing, surface and CTA hierarchy;
- `breakdown.html` — tabs, dense summaries and read-only data presentation;
- `item-catalog.html` — search/filter toolbar, table, dialog, loading, empty and error states;
- `sidebar.js` / `js/navigation.js` — Operational Tower shell, responsive drawer, breakpoints and keyboard focus.

Reused directly: the shared Operational Tower sidebar/runtime, local Tailwind 3.4.17 utilities, local Lucide 0.468.0 icons, slate/teal palette, 36px controls, 7–8px radii, 12px section gaps, compact table density, common focus ring and the 1280px navigation breakpoint.

Fixed differences: removed the standalone brand/header, cobalt prototype palette, 56px search, 61px filter band, 10–14px local radii and sticky custom footer. Section tabs now use the Cost Breakdown interaction pattern; status badges include icon, text, border and color; mobile preserves desktop data order as offer cards.

Usability simplification: the item card no longer exposes an arbitrary first-vendor action, offer-selection checkboxes without a resulting workflow, or repeated disabled management buttons. Search and filters are contextual: Catalog uses all filters, Vendors uses region/status, Lists uses search only, and Data review has no unrelated global toolbar. The single `Viewer` control remains the explanation point for read-only access.

The earlier generated concept files in `outputs/` are historical discovery artifacts and are no longer the active visual reference. Publication screenshots were not written into the repository; browser QA evidence was captured in the temporary test workspace.

## 11. Remaining limitations and next stages

1. Business-review the rows intentionally marked `Needs review`; never infer missing basis values.
2. Implement trusted authentication/authorization and server-side roles.
3. Add versioned writes, audit, archive/restore and manual preferred in a test environment.
4. Define category-specific product/service fields and freshness ownership.
5. Move the read-only snapshot builder from the reviewed export to a governed versioned source artifact before publication.
6. Run CRUD E2E against a test workbook, including conflicts and restore dependencies.
7. Deploy and add navigation only after product acceptance; keep `/vendors` frozen.
