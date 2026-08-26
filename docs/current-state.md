# SmartQuote Current State

Status: CURRENT compact cross-domain snapshot. Read it after [Documentation Index](./README.md), then select one domain pack.

## Purpose and Boundary

SmartQuote is a browser-local broker pricing and operational-review prototype for Zaberman LLC. It supports quote creation, local drafts, frozen estimate snapshots, customer estimate documents, internal financial review, and selected Operational Tower wireframes.

Public tracked documentation must preserve this boundary:

```text
Prototype
Synthetic data only where marked
External writes disabled by default
Not for customer or payroll use unless a page is explicitly customer-facing
```

The repository is not a production backend, shared operational database, payroll system, or final authorization implementation.

## Operational Tower

The shared configuration-driven sidebar contains nine modules:

```text
Broker Calculator
Dispatching
Logistics
Warehouse
Analytics
CEO
Administration
Engine
Knowledge Base
```

Temporary MVP access model:

- public users see all modules except Administration;
- an authenticated admin additionally sees Administration;
- login/logout changes only Administration visibility;
- existing working routes do not require login;
- this is navigation visibility, not complete RBAC or backend authorization.

Source: [Navigation Foundation](./operational-tower-navigation-foundation.md).

## Implemented Broker Calculator

| Page | Route | State |
| --- | --- | --- |
| Quick Quote | `quick-quote.html` | Working compact presales flow using the current local pricing engine |
| Quote Draft | `index.html` | Working full quote form with sticky calculation summary |
| Drafts | `drafts.html` | Local draft storage, filters, actions, backup/import/export |
| Estimates | `estimates.html` | Frozen estimate snapshots, Preview, Breakdown, Reopen Draft, Delete |
| Estimate Document | `estimate-document.html` | Approved customer-facing screen/print document |
| Cost Breakdown v4 | `breakdown.html` | Internal CEO/Finance single-order financial review |
| Order Economics | `order-economics.html` | Read-only frozen single-order economics, quoted/actual comparison, Formula Trace, and audit |
| My Bonus | `my-bonus.html` | Wireframe with fixed synthetic broker and deterministic mock periods |

Broker pages follow [Broker Compact UI Foundation](./broker-compact-ui-foundation.md). Pricing, storage, snapshots, and financial contracts remain separate from UI presentation.

## Engine / Item Catalog

`item-catalog.html` is the corporate reference UI for normalized item variants. Its master source is the existing Pricing Admin Google Spreadsheet through the extended Apps Script API and the authenticated same-origin `/api/item-catalog` proxy. Public users see Active records read-only; Administration mode enables governed mutations. A confirmed local cache supports read-only fallback only.

Item Catalog schema v3 keeps the internal `size_variant` classification (`XS / S / M / L / XL`) and uses `market_size_label` as the broker-facing variant. Active items require a governed market or physical label; Draft items may temporarily remain unclassified. Broker-facing names place size before Item Type, use whole/half feet for physical-length families, and reserve inch labels for TV/TV Box. The UI shows XS–XL only as a secondary technical class. Stable IDs, internal inch dimensions, transport norms, and pricing remain unchanged.

Schema v3 retains the schema v2 nullable governed fields `access_risk` (`Low`, `Medium`, `High`, or `Not set`) and `access_check_required` (`Yes`, `No`, or `Not set`). `Not set` means that no explicit classification has been approved; it must never be interpreted as `Low`. The initial rollout contains 15 explicit assignments: 6 Medium and 9 High. The UI exposes a compact Risk column, a risk filter, and both values in the item card.

Catalog writes remain protected by Administration authorization, optimistic concurrency, audit snapshots, and rollback-capable migrations. Catalog calculations, Access Risk, and Operational Volume remain separate from pricing Effective Volume, Quick Quote, legacy `js/itemCatalog.js`, Estimate, and all pricing/calculation modules.

Source: [Item Catalog](./item-catalog.md).

## Knowledge Base / Vendor Directory

`vendors.html` is a frozen completed read-only MVP. Its imported data, stable IDs, proxy/Apps Script pattern, archive/version metadata and audit history remain traceable, but its UX and supplier-selection logic were not accepted for further development. Do not extend or change `/vendors`.

`vendors_new.html` is the separate catalog-first read-only prototype and the active Knowledge Base navigation target. It searches products, services, aliases, vendors, contacts and all offerings; separates manual `Preferred` from computed `Best comparable price`; exposes statuses, comparison reasons, lists, source-owned data review and source-aware fallback. Its confirmed 2026-08-20 bundled snapshot is generated from the normalized `Vendor Directory v2` workbook and contains 12 categories, 84 catalog items (20 services and 64 products), 67 organizations, 123 offerings, 168 public contact records, 113 open review items and a 14-item `For new vehicle` list. Contact-only organizations are no longer misrepresented as services, and payment handles are excluded from the public bundle. The GET-only adapter rejects an older API response instead of silently replacing this confirmed snapshot. Administrative controls remain unavailable until trusted RBAC and versioned write endpoints exist. No production workbook mutation was performed.

`contacts_directory.html` is a separate contacts-first read-only preview registered as a public Beta item in Knowledge Base and does not require Admin Login. It opens all matching contacts in one table and supports direct search plus branch, category and status filters; there are no contact cards, organization cards or section tabs. Its normalized source is `Contacts and Vendors new`: 67 organizations, 79 contacts, 117 contact methods, 3 branches, 15 explicit contact-branch mappings, 62 organization-category mappings and 84 open review issues. The bundled snapshot is public and branch filtering remains a UX tool, not row-level authorization. Two payment-handle source rows were excluded.

### Frozen historical snapshot

`vendors.html` is the MVP purchasing directory for products, services, vendors, offerings, contacts, and saved lists. It reuses the authenticated proxy / Google Apps Script repository pattern, stable IDs, optimistic versioning, cache-only read fallback, soft archive, and audit events. On 2026-07-21 the approved mapping was imported into the release workbook: 5 categories, 84 items, 54 business vendors, 113 offerings, 52 contacts, 1 list, and 275 lineage rows. The accepted Preview import and 13/13 dry-run checks cleared the Production release gate. Pricing logic remains unchanged; inactive vendors stay inactive, no preferred offering is assigned automatically, and 7–11 second Apps Script cold reads remain a known non-blocking limitation.

Sources: [Vendors_new](./vendors-new.md), [Contact Directory](./contact-directory.md), and frozen [Vendors & Purchasing](./vendors-purchasing-directory.md).

### My Bonus boundary

My Bonus is an active prototype route under Broker Calculator. It uses a fixed synthetic broker and page-local mock bonus rules. It has no pricing, Quote/Estimate storage, payroll, Google Sheets, Apps Script, or external API integration. Demonstration tiers and estimated values are not approved compensation policy. The future authoritative data source is not determined.

Source: [My Bonus](./cost-summary-discovery-and-plan.md).

## CEO / Financial Review

### Economics Review

`economics.html` is a CEO-oriented period review over fixed prototype economics data. It provides Overview, Orders, Routes, Brokers, Component Audit, and Warnings. It is read-only and must not modify pricing, contracts, Route Economics, risk deduplication, or Orders business logic.

### Cost Breakdown v4

Cost Breakdown v4 is the current UI over unchanged Financial Output Contract v3. Its version applies to presentation only. It organizes Executive Summary, Risks / Exceptions, Cost Structure, Route Economics, Actual vs Quoted, and Audit without recalculating financial values.

### Order Economics

`order-economics.html` is the canonical read-only frozen single-order review. It shows Production KPIs, separate SHADOW comparisons, Quoted vs Actual without quoted fallbacks, the full frozen Formula Trace, and contract audit metadata. It uses only the existing Financial Output, Actual Financial, and Formula Trace contracts and creates no ledger, formulas, storage, or data source. Cost Breakdown retains its detailed operational presentation and links to Order Economics through a compact calculation audit summary.

Approved invariants:

- Financial Output Contract v3 remains canonical quoted financial output;
- Actual Financial Contract is a separate optional overlay;
- Route Economics v1/v2 and CEO Preview remain shadow comparisons;
- stage revenue allocation remains provisional and is not approved for payroll or branch accounting;
- missing actual values remain unavailable, not zero.

Sources: [Economics Review](./economics-review.md), [Order Economics](./order-economics.md), [Cost Breakdown v4](./cost-breakdown-v4.md), and [Financial Output Contract v3](./calculator-pricing-sprint-2026-07-06/financial-output-contract-v3.md).

## Logistics / Actual Trip

`actual-trip.html` is an internal Beta route with Prototype product maturity. It uses compact SmartQuote UI for trip metadata, route timeline, manifest orders, trip legs, Texas event, revenue, allocation preview, reconciliation, and issues.

All trip data is mock. There is no persistence, approved Trip lifecycle, production allocation engine, external integration, accounting workflow, or operational ownership model. Placeholder actions do not create or update real records.

Source: [Logistics / Actual Trip](./logistics-actual-trip.md).

## Pricing and Contracts

Current pricing runs locally in JavaScript. The confirmed regression baseline remains protected by smoke tests. Route Economics candidate values remain audit-only in `SHADOW` mode and do not replace customer price.

The approved global production `marginRate` is `35%` markup on the approved cost base under variables version `baseline-2026-08-26-margin-35`. This is not the displayed gross-margin percentage. Browser storage created from the previous `baseline-2026-06-02` / `30%` baseline is migrated automatically; explicitly saved custom overrides remain unchanged. Existing Estimate snapshots remain frozen under their saved variables version.

Quote flow:

```text
Form Inputs + Variables + References
-> Pricing Calculator
-> Calculation Contract
-> Financial Output Contract v3
-> Estimate / Cost Breakdown
```

Drafts may recalculate against current runtime configuration. Estimate snapshots are frozen and preserve quote, calculation output, contracts, configuration versions, and shadow data. Actual financial data is stored as a separate overlay and must not overwrite quoted financial output.

## Integrations

- Browser-local storage is active for drafts, estimates, configuration, and backup flows.
- Google Sheets payload generation exists, but browser-side remote writes are disabled by default.
- Pricing Admin remote writes are disabled by default.
- Test Apps Script writes require explicit test environment flags and matching server-side configuration.
- External actual-data, payroll, CRM, TMS, database, and My Bonus integrations are not implemented.

Do not infer production integration readiness from a payload builder or setup document.

## Public Demo and Security Baseline

All root pages use pinned local Tailwind `3.4.17` CSS and Lucide `0.468.0`; runtime UI dependencies are not loaded from public CDNs. `_headers` defines the static deployment security baseline, including HSTS, nosniff, frame denial, restrictive permissions, no-store HTML caching, and CSP Report-Only.

The prototype safety label is shared across root pages and hidden in print. CSP remains Report-Only while legacy inline code exists. This is a prototype hardening baseline, not a claim of production security certification.

Source: [Production Deployment](./production-deployment.md).

## Implemented QA Gates

The smoke suite covers pricing, calculation and financial contracts, Route Economics, storage/backup, workflow, Broker pages, Cost Breakdown, Actual Financial Review, Economics Review, navigation, Actual Trip, My Bonus, and Public Demo baseline.

Browser QA has been performed for the compact Broker pages, Cost Breakdown, Economics Review, Actual Trip, My Bonus, and public-demo asset migration at supported desktop/mobile widths. Browser evidence is task-specific; smoke tests remain the repeatable repository gate.

## Known Limitations and Open Backlog

- No production backend or shared multi-user persistence.
- No complete RBAC/authorization matrix.
- Administration business pages remain planned.
- Several Operational Tower modules contain planned or prototype pages only.
- Actual Trip has no real data capture, persistence, lifecycle, allocation, or integrations.
- Actual Financial input and save/edit workflow are not implemented.
- Route Economics activation requires Product Owner approval.
- Stage allocation is provisional and unsuitable for payroll/branch accounting.
- My Bonus policy, identity, eligibility, data source, approval, dispute, and payroll contracts are undefined.
- CSP enforcement requires removal or governance of legacy inline code.
- eBOL retains a known narrow-screen overflow risk and requires a separate UI task.

## Repository State Rule

Use Git for live `HEAD`, branch, ahead/behind status, and file inventory. Do not add commit hashes to this document as a current-state pointer. Historical implementation hashes belong in audit or handoff material.
