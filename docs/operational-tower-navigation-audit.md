# Zaberman Operational Tower — Navigation Audit

Status: HISTORICAL pre-foundation audit. Superseded for current behavior by [Navigation Foundation](./operational-tower-navigation-foundation.md). Route counts and recommendations below describe the repository before the navigation registry, Actual Trip integration, and My Bonus route.

## 1. Executive Summary

SmartQuote is a static, browser-local broker calculator MVP, not yet a shared operational platform. It has 16 HTML routes, 15 of which use one shared `sidebar.js`. The navigation markup is centralized, but page metadata, business ownership, statuses, roles, and permissions are not modeled as a registry.

Recommended minimum next result: replace the current visual groups with a configuration-driven, backward-compatible navigation shell. Keep every current URL. Do not build planned pages, RBAC, integrations, or a unified data layer in that task.

Implementation status: Phase 1 Navigation Foundation is implemented. See `docs/operational-tower-navigation-foundation.md` for the delivered registry, renderer, compatibility behavior, limitations, and verification.

Key decisions supported by the audit:

- `Orders` has one primary owner: **Dispatching**.
- `eBOL` has one primary owner: **Warehouse**; Order and Trip use contextual links.
- `Economics Review` and full `Cost Breakdown` belong to **CEO**. Broker Calculator may expose a restricted `Cost Summary` later, subject to an access decision.
- `Invoices` has no approved target owner in the nine-module model; keep hidden/prototype until the Billing ownership question is resolved.
- `Lifecycle` is architecture/reference material, not an operational business screen; move to Knowledge Base as a context/reference page.
- Dispatching owns local pickup/delivery execution; Logistics owns interstate trip movement; Warehouse owns physical handling and eBOL.
- The approved Logistics baseline already exists in Git branch `logistics-operations-extraction` at commit `a1741fada8629f39791892747bb392f2ebfd12fa`. It must be integrated, not redesigned or represented by invented Planned pages.
- `Estimate Document` remains a permanent Broker Calculator menu item at `estimate-document.html`, while estimate-specific contextual links remain available.
- Temporary MVP access decision: public users see every module except Administration; authenticated admin users additionally see Administration. Login/logout changes only that module.

## 2. Audit Scope

User: Zaberman staff member using one portal across broker, dispatch, logistics, warehouse, analysis, management, and administration workflows.

Business question: how to evolve the current SmartQuote navigation into Operational Tower without breaking the calculator or inventing unapproved business behavior.

Scope: repository structure, HTML routes, JS entry points, sidebar implementation, navigation gaps, page/module mapping, current data sources, target navigation, role-ready model, isolated sidebar prototype, and migration estimate.

Readiness criteria: all current pages/routes classified and mapped; single owners assigned where approved; missing decisions explicit; backward-compatible navigation architecture proposed; production code unchanged.

Out of scope: production-code changes, URL changes, formulas, RBAC enforcement, authentication, external application integration, data-layer changes, and new business pages.

## 3. Business Decisions

| Topic | Recommendation | Status |
| --- | --- | --- |
| Product name | Zaberman Operational Tower; SmartQuote remains the Broker Calculator/Pricing Engine capability | Proposed per brief |
| Orders owner | Dispatching | Confirmed by brief |
| eBOL owner | Warehouse | Confirmed by brief |
| Economics Review owner | CEO | Confirmed by brief |
| Dispatching boundary | Local pickup/delivery planning and same-day execution | Proposed |
| Logistics boundary | Frozen Actual Trip Data baseline: trip context, manifest, route/legs, warehouse events, actual costs/allocation, reconciliation and issues | Baseline confirmed; Trip lifecycle decision open |
| Warehouse boundary | Receiving, packing, cargo places, loading readiness, eBOL/POD evidence | Proposed |
| Analytics boundary | User-facing reporting, filters, drill-down, exports | Confirmed by brief |
| Administration boundary | Users, roles, access, integrations, audit and system settings | Confirmed by brief |
| Engine boundary | Pricing configuration, formulas, references, ZIP and version governance | Confirmed by brief |
| Collapsible mode | Variant A: one expanded module; always auto-open active module | Recommended for long nine-module menu |

## 4. Repository Overview

- Static HTML frontend deployed via Cloudflare Pages.
- Pricing runtime: local JavaScript, with `js/calculator.js` treated as the UAT-approved baseline.
- Shared navigation: `sidebar.js`; injected into `#sidebar` on 15 routes.
- Styling: Tailwind CDN plus inline classes; Lucide CDN icons. There is no standalone CSS bundle.
- Persistence: localStorage for drafts, estimate snapshots, pricing/reference overrides, role hint, and ZIP overrides.
- External write path: `js/googleSheet.js` calls a configured Google Apps Script / Cloudflare proxy endpoint.
- Admin session endpoints: `/api/admin/login`, `/api/admin/logout`, `/api/admin/session`.
- `admin-login.html` is intentionally outside the sidebar shell.
- Current source of truth: `docs/current-state.md`; repository remains a test-mode MVP, not a production backend.

## 5. AS-IS Navigation

Current admin navigation:

```text
MAIN
  Calculator
    Quick Quote
    New Calculation
    My Drafts
    My Estimates
    Estimate Document
    All Calculations (disabled)
OPERATIONS
  Cost Breakdown
  Economics Review
  Invoices
  eBOL
  Orders
PRICING ENGINE
  Variables
  References
  ZIP Coverage
  Formulas
FUTURE
  Analytics (disabled)
  Automation (disabled)
REFERENCE
  Lifecycle
UTILITY
  Sign Out / Admin Login
  Report an Issue
```

`MAIN`, `OPERATIONS`, `PRICING ENGINE`, `FUTURE`, and `REFERENCE` are mixed technical/temporal groupings. They do not consistently express business ownership and should not survive as the primary Operational Tower architecture.

## 6. Existing Pages and Routes

Status meanings here describe current product maturity, not whether a file exists.

| Page | File / route | Purpose | Current section | Status | Likely users | Main dependencies / entities | Proposed module |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Admin Access | `admin-login.html` | Basic admin session entry | Outside menu | Beta | Admin | `/api/admin/login`, role hint | Administration utility |
| Quick Quote | `quick-quote.html` | Fast qualification and range | MAIN / Calculator | Production | Broker, Admin | Quote, Item, Route, pricing, storage, Google Sheet | Broker Calculator |
| Quote Draft | `index.html` | Full calculation and estimate preparation | MAIN / Calculator | Production | Broker, Admin | Quote, Customer, Contact, Item, Calculation, Estimate | Broker Calculator |
| My Drafts | `drafts.html` | Local draft list and recovery | MAIN / Calculator | Production | Broker, Admin | Quote drafts, localStorage | Broker Calculator |
| My Estimates | `estimates.html` | Frozen estimate snapshots and status | MAIN / Calculator | Production | Broker, Admin | Estimate, Calculation, localStorage | Broker Calculator |
| Estimate Document | `estimate-document.html` | Customer-facing estimate rendering | MAIN / Calculator | Production | Broker, Customer via export | Estimate, Customer, Item | Broker Calculator; permanent menu item plus estimate context link |
| Cost Breakdown v3 | `breakdown.html` | Internal financial and formula review | OPERATIONS | Production | CFO, CEO, Admin, BA; broker scope unresolved | Calculation, pricing contracts, actual overlay | CEO; restricted context link from Broker Calculator |
| Economics Review | `economics.html` | Executive order economics | OPERATIONS | Beta | CEO, CFO, BA, Admin | Estimate, Calculation, finance contract | CEO |
| Invoices | `invoices.html` | Snapshot-derived invoice concept | OPERATIONS | Prototype | Unresolved | Estimate, Invoice; local snapshot only | Requires business decision |
| Orders | `orders.html` | Snapshot-derived order list | OPERATIONS | Prototype | Dispatcher, Senior Dispatcher, BA | Estimate-derived Order; local snapshot only | Dispatching |
| eBOL | `ebol.html` | Item verification and operational evidence concept | OPERATIONS | Prototype | Warehouse, Loading Foreman, Dispatcher | Order, Item, eBOL; local snapshot only | Warehouse |
| Variables | `variables.html` | Read-only active pricing values | PRICING ENGINE | Beta | Admin, CFO/BA subject to approval | Pricing Configuration | Engine |
| References | `references.html` | Operational reference tables and local edits | PRICING ENGINE | Beta | Admin, BA | Item, Vehicle, Route economics, reference registries | Engine |
| ZIP Coverage | `coverage-zips.html` | ZIP coverage review and local override | PRICING ENGINE | Beta | Admin, BA | ZIP/Route coverage fixture and overrides | Engine |
| Formulas | `formulas.html` | Read-only formula catalog | PRICING ENGINE | Beta | Admin, CFO, BA | Formula registry | Engine |
| Lifecycle Map | `lifecycle.html` | Quote-to-operation architecture reference | REFERENCE | Prototype | BA, Product, Admin | Quote, Estimate, Invoice, Order, eBOL | Knowledge Base |

Route notes:

- Routes are static filenames; query context is used for draft/estimate selection, for example `index.html?loadDraft=1` and `?estimateId=...`.
- `sidebar.js` hard-codes all menu routes and detects active route from the final pathname segment.
- No client router, route aliases, redirect map, breadcrumbs, or route ownership registry exists.
- `admin-login.html` has no incoming sidebar link for admin users; basic users receive `Admin Login` from the utility area.
- Disabled `All Calculations`, `Analytics`, and `Automation` are correctly non-links and have no empty HTML placeholders.
- No duplicate HTML filenames were found. Functional overlap exists among Estimate, Invoice, Order, and eBOL prototype views because they derive separate screens from one estimate snapshot rather than shared domain records.

## Frozen Logistics Concept

### Location and status

The frozen concept is preserved in the local Git branch `logistics-operations-extraction` (`a1741fada8629f39791892747bb392f2ebfd12fa`). It was created by commits `04f547b` and `fb048dd`, with the bootstrap context added by `c863bd4`. A later approved integration selectively restored only `actual-trip.html` and `js/actualTrip.js` into `main` as an internal Beta route; the frozen source metadata remains authoritative and the bootstrap pack was not restored.

Current maturity: high-fidelity static wireframe / frozen UX and functional baseline. It has mock data and working order filters, but no persistence, integration, allocation engine, actual-record generation, or production workflow.

### Complete frozen file set

| Path in `logistics-operations-extraction` | Purpose | Status |
| --- | --- | --- |
| `actual-trip.html` | Single long-form Actual Trip Data screen and section layout | Integrated internal Beta route; prototype maturity |
| `js/actualTrip.js` | Mock Trip, manifest, legs, Texas event, revenue, allocation, reconciliation and issues; render/filter behavior | Frozen baseline restored unchanged; mock runtime |
| `estimates.html` | Temporary `Actual Trip Data Prototype` entry point from Estimates | Historical integration evidence; do not restore automatically |
| `docs/logistics-project-bootstrap/README.md` | Portable Logistics Operations baseline and source-of-truth rules | Frozen context |
| `docs/logistics-project-bootstrap/01-current-context.md` | SmartQuote, Actual Financial, Warehouse and Schedule context | Frozen context |
| `docs/logistics-project-bootstrap/02-domain-boundaries.md` | SmartQuote / Warehouse Control / Logistics Operations ownership boundaries | Frozen context |
| `docs/logistics-project-bootstrap/03-as-is-workflows.md` | Current workflow evidence | Frozen context |
| `docs/logistics-project-bootstrap/04-to-be-mvp-context.md` | Roles, primary workflow and required screens | Frozen target baseline |
| `docs/logistics-project-bootstrap/05-domain-model.md` | Trip-centric conceptual entity model | Frozen target baseline |
| `docs/logistics-project-bootstrap/06-source-systems.md` | Data source and ownership inventory | Frozen context |
| `docs/logistics-project-bootstrap/07-integration-contracts.md` | Warehouse, Schedule and SmartQuote handoff proposals | Frozen target baseline |
| `docs/logistics-project-bootstrap/08-actual-financial-mapping.md` | Mapping to SmartQuote `actualFinancialRecord` | Frozen target baseline |
| `docs/logistics-project-bootstrap/09-variables-references-dependencies.md` | Dependency and reference analysis | Frozen context |
| `docs/logistics-project-bootstrap/10-wireframe-review.md` | Keep/split/modify recommendations for the wireframe | Frozen review |
| `docs/logistics-project-bootstrap/11-open-decisions-and-risks.md` | Twenty unresolved product/ownership decisions | Frozen decision register |
| `docs/logistics-project-bootstrap/12-new-repository-bootstrap.md` | Separate-repository recommendation | Frozen architecture proposal |
| `docs/logistics-project-bootstrap/source-inventory.csv` | Evidence/source inventory | Frozen inventory |

No separate CSS, screenshot asset, Logistics-specific sidebar, or Logistics-specific automated UI test exists in the branch. The screen uses Tailwind CDN, Lucide CDN, the shared SmartQuote `sidebar.js`, and inline Tailwind classes. Existing actual-contract smoke tests validate the downstream contract behavior, not this wireframe UI.

### Actual screen structure and actions

`actual-trip.html` is one main screen with anchor-style section navigation, not a collection of independent routes:

```text
Actual Trip Data
  Trip header, badges and schedule metadata
  Overview summary
  Route Timeline
  Orders in Trip / Manifest
  Trip Legs
  Texas Intermediate Warehouse Event
  Order-Level Revenue
  Allocation Preview
  Reconciliation
  Validation and Review Issues
```

User behavior represented by the baseline:

- return to Estimates and open Cost Breakdown;
- inspect Trip ID, direction, status and schedule metadata;
- navigate between sections;
- filter manifest orders;
- review route timeline, legs, truck/driver and eligible orders;
- review Texas unload/storage/reload/transfer event;
- review order revenue, allocation preview, reconciliation and validation issues;
- `Save Draft` and `Mark Complete` are explicit placeholder actions and only show a wireframe alert.

### Entities and sources

Core entities: `ScheduleCycle`, `ScheduledRoute`, `Trip`, `TripLeg`, `Warehouse`, `WarehouseEvent`, `Vehicle`, `Driver`, `TripManifest`, `ManifestOrder`, piece summaries, `Order`, `EstimateReference`, trip/leg/event/direct costs, allocation rules/results, reconciliation, `ActualFinancialRecord`, validation issues and audit events.

Current runtime source is only hard-coded mock data inside `js/actualTrip.js`. Target sources remain: Schedule for planned movement, Warehouse Control for loading/manifest facts, Logistics Operations for Trip execution and actual costs, SmartQuote for immutable Estimate/commercial context, and Finance for collected revenue. None of these integrations exists in the frozen prototype.

### Architecture compatibility and integration

- Own sidebar/header: the screen has its own page header but uses the shared SmartQuote sidebar; it has no Logistics-specific navigation component.
- Design tokens: compatible with current SmartQuote Tailwind/slate/teal language; no separate token package or CSS file.
- Routing: one static route, `actual-trip.html`, with internal section anchors. There is no router or tab route model.
- Operational Tower integration: one Logistics module item, `Actual Trip Data`, targets the internal `actual-trip.html` route with Beta navigation status and prototype product maturity. Its internal sections remain in-page views; no sidebar routes are created per section.
- Repository boundary: only the approved frozen HTML/JS files are restored in `main`; the bootstrap pack and historical Estimates entry point remain outside the integration.
- Shell adaptation: replace only the outer shared shell/sidebar at integration time; keep screen structure and mock behavior frozen until a separate Logistics implementation task is approved.

### Conflicts and options

| Conflict | Impact | Integration options requiring approval |
| --- | --- | --- |
| Audit previously invented four Planned Logistics pages | Duplicates concepts already present as sections in Actual Trip Data | Replace them with one baseline entry; later split only after approved production IA |
| Frozen screen originally lived outside `main` | A direct internal link was previously unavailable | Resolved for navigation: selectively restored as internal Beta route; future real Logistics architecture remains separate |
| Frozen screen links back to Estimates and Cost Breakdown | Cross-product coupling can blur ownership | Preserve deep links with explicit product context, or replace with contract-aware contextual links during integration |
| It uses shared `sidebar.js`, while Operational Tower proposes a registry renderer | Two navigation owners would conflict | Operational Tower shell owns global navigation; frozen screen supplies only content/section navigation |
| Revenue/financial content is visible in operations screen | May exceed Dispatcher/Logistician access | Define visibility/edit permissions before production integration |
| Trip/Truck/Driver creation and ownership remain unresolved | Cannot finalize route permissions or workflow actions | Keep ownership in Open Questions; do not encode roles or lifecycle in navigation |

The baseline itself is not modified by this audit.

## 7. Current Sidebar Implementation

- Location: `sidebar.js`; each operational HTML page supplies `<div id="sidebar"></div>` and loads the script.
- Duplication: sidebar markup is not duplicated across pages, but Tailwind/Lucide script tags and shell markup are repeated.
- Link formation: five hard-coded arrays (`mainItems`, `operationItems`, `pricingItems`, `futureItems`, `referenceItems`).
- Active state: exact filename equality; query strings do not interfere because detection uses pathname.
- Sections: literal HTML headings; they are not configurable module records.
- FUTURE: two hard-coded disabled rows; no general page-status handling.
- Collapse: Calculator is always expanded; other groups cannot expand. No persisted expansion state.
- Role behavior: `admin` versus `basic`, sourced from query/localStorage and checked against session endpoints. This is visibility convenience, not authorization.
- Responsive behavior: fixed 256px sidebar at desktop; under 1280px it becomes an off-canvas drawer with backdrop, toggle, Escape close, and link-close behavior.
- Utility zone: visually separated but not fixed to the viewport bottom; it follows navigation content and can scroll away.
- Tokens: navy `#203241`, slate Tailwind palette, orange avatar, teal issue action; rows use inconsistent compact (`py-1`) and icon (`py-2`) heights.
- Accessibility: mobile buttons have labels and Escape works; module disclosure semantics, arrow-key navigation, focus-specific styling, and `aria-expanded` are absent.

## 8. Current Data Sources

| Entity | Current source | Pages using it | Potential source of truth | Risks |
| --- | --- | --- | --- | --- |
| Quote | localStorage draft buckets; current page state | Quick Quote, Quote Draft, Drafts, Breakdown | Future shared Quote service | Device/browser isolation; legacy/current bucket duplication |
| Estimate | localStorage frozen snapshots | Estimates, Document, Breakdown, Economics, Invoice/Order/eBOL prototypes | Shared Estimate service with immutable version | Snapshot becomes surrogate source for downstream entities |
| Calculation | Local JS result plus versioned contract in snapshot | Quote Draft, Breakdown, Economics, Estimates | Pricing service + immutable calculation record | Runtime and stored versions can diverge |
| Order | Derived at render time from active estimate snapshot | Orders, eBOL | Shared Order service | No independent lifecycle, persistence, or ownership enforcement |
| Item | Quote/snapshot plus static/generated item catalog | Quote screens, documents, orders/eBOL, References | Shared Item/Cargo model with catalog reference | Catalog item and shipment item can be conflated |
| Customer | Embedded in draft/snapshot | Quote, document, downstream prototypes | CRM/customer service | Repeated customer copies; no master identity |
| Contact | Embedded in quote customer/access data | Quote, document, eBOL | Customer/contact service | No normalized contact identity |
| Trip | Mock data in integrated Actual Trip Data prototype | Actual Trip Data | Future Logistics service | No persistence; ownership and lifecycle unresolved |
| Route | Draft inputs, zone map, static route economics defaults | Quote, Breakdown, Economics, References | Route/Trip service plus pricing route reference | Operational route and pricing route are mixed concepts |
| Stop | Not implemented | None | Logistics/Dispatch service | Cannot support schedule/timeline yet |
| Vehicle | Static defaults merged with localStorage edits | Calculation, References, Breakdown | Fleet/reference service | Browser-specific overrides can change results |
| Driver | Not implemented | None | Dispatch/Fleet service | No assignment model |
| Warehouse | Not implemented as entity | eBOL concept only | Warehouse service/reference | Site ownership and location missing |
| Cargo Place | Not implemented; item rows approximate cargo | eBOL concept | Warehouse/eBOL service | Item is not necessarily a physical cargo place |
| eBOL | Rendered from estimate snapshot; checkbox state not governed | eBOL | Warehouse eBOL record | Evidence/progress not durable or shared |
| Invoice | Rendered from estimate snapshot | Invoices | Billing/accounting service | No invoice lifecycle, numbering, payment or immutability |
| Payment | Not implemented | None | Billing/payment service | No approved module owner |
| Pricing Configuration | JS defaults + generated registries + localStorage overrides | Calculator, Variables, References, ZIP, Breakdown | Versioned Engine configuration service | Browser-local values and multiple buckets can conflict |
| User | Admin session endpoint plus localStorage role hint | Sidebar, Admin Login | Identity service | Role hint is client-modifiable; only two UI roles |
| Role | `admin/basic` UI switch only | Sidebar | Administration RBAC service | Does not model required multi-role users or permissions |

Static/generated sources include `js/variables.js`, `js/formulaMasterData.js`, `js/operationalMasterdata.js`, `js/coverageZipData.js`, `js/zoneZipMap.js`, and `js/mockData.js`. Google Sheet submission is an integration/audit path, not a complete shared data model. No application database is present.

## 9. Problems and Risks

### P1 — No business navigation registry

Problem: Page label, route, status, owner, order, and visibility are spread across arrays and page code.
Cause: Navigation evolved from a calculator menu.
Business impact: Modules cannot be governed consistently and page ownership remains ambiguous.
Technical impact: Every new module/status/role requires conditional code changes.
Recommendation: Introduce one declarative registry and one renderer.
Priority: High.

### P2 — Role hint is not an access model

Problem: UI supports only `admin/basic`; localStorage participates in role selection.
Cause: Test-mode admin convenience.
Business impact: Required multi-role staff model cannot be represented.
Technical impact: Hiding menu items could be mistaken for protection.
Recommendation: Add role/permission metadata now, but defer filtering until identity and server-side enforcement exist.
Priority: High.

### P3 — Downstream operational records are estimate projections

Problem: Orders, invoices, and eBOL render from the active estimate snapshot.
Cause: Prototype workflow used one available local object.
Business impact: No shared lifecycle, ownership, audit, or concurrent operations.
Technical impact: Independent domain records and IDs do not exist.
Recommendation: Keep routes prototype/hidden until handoff contracts are approved; do not expand UI before data ownership.
Priority: Critical for Operational Tower, not for current calculator UAT.

### P4 — Business ownership is obscured by technical groups

Problem: `OPERATIONS` mixes CEO finance, billing, dispatch, and warehouse pages.
Cause: Historical visual grouping.
Business impact: Users cannot predict where work belongs; internal economics may be overexposed.
Technical impact: Route ownership and permissions cannot be applied cleanly.
Recommendation: Map each page to one primary business module and use contextual links for cross-domain access.
Priority: High.

### P5 — Financial visibility boundary is unresolved

Problem: Cost Breakdown combines broker explanation, full financial detail, and CEO preview.
Cause: One audit screen accumulated multiple audiences.
Business impact: Brokers may see internal cost/margin information that should be restricted.
Technical impact: Page-level roles may be insufficient; view/section permissions may be needed.
Recommendation: Keep the current URL; define Broker Cost Summary versus Internal Cost Breakdown access before navigation rollout.
Priority: High.

### P6 — Browser-local sources conflict with “one version of truth”

Problem: drafts, estimates, reference overrides, ZIP overrides, and role hints are local to a browser.
Cause: Static MVP architecture.
Business impact: Users can see different operational states and pricing configurations.
Technical impact: No concurrency, central audit, or authoritative record.
Recommendation: Treat unified data as Phase 5; first document entity ownership and handoff contracts.
Priority: High.

### P7 — Sidebar long-menu behavior is incomplete

Problem: utility links scroll with content; module collapse and persisted state do not exist.
Cause: Current menu has only one nested module.
Business impact: Nine modules will make daily navigation slow and utilities hard to reach.
Technical impact: Added rows will overflow smaller laptop heights.
Recommendation: Use a three-row shell: brand, independently scrollable module list, fixed utility footer; one expanded module at a time.
Priority: Medium.

### P8 — Status and focus semantics are incomplete

Problem: planned behavior is special-cased and there is no general beta/hidden/deprecated model or disclosure accessibility.
Cause: Statuses are visual markup, not metadata.
Business impact: Users may confuse roadmap items with live features.
Technical impact: Inconsistent disabled behavior and keyboard support.
Recommendation: Centralize status rendering; planned items are non-links with tooltip and `aria-disabled`; module buttons use `aria-expanded`.
Priority: Medium.

## 10. Proposed Business Domains

Keep all nine requested modules. Do not add Billing until Invoice/Payment ownership is approved.

1. Broker Calculator — quote-to-estimate broker work and restricted price explanation.
2. Dispatching — local pickup/delivery assignment and live execution.
3. Logistics — the frozen Actual Trip Data / Trip Operations baseline for scheduled interstate Trip execution, manifest, legs, warehouse events, actual costs, allocation and reconciliation.
4. Warehouse — physical cargo handling, loading readiness, evidence, and eBOL.
5. Analytics — user-facing cross-domain reporting and exports.
6. CEO — executive economics, profitability, risk, and internal financial review.
7. Administration — identity, access, integration, audit, flags, and system settings.
8. Engine — governed pricing inputs, references, rules, formulas, and versions.
9. Knowledge Base — guides, SOP, processes, methodology, technical docs, and lifecycle references.

## 11. Module Boundaries

| Boundary | Owner | Context consumers | Rule |
| --- | --- | --- | --- |
| Order | Dispatching | Broker, Logistics, Warehouse, CEO, Analytics | One canonical Order route; other modules deep-link or filter it |
| Trip | Open decision between Dispatching and Logistics | Dispatching, Warehouse, CEO, Analytics | Frozen Logistics concept models the Trip; creator/closer and state ownership remain unapproved |
| eBOL | Warehouse | Order, Trip, CEO/Analytics | One eBOL entity and page; contextual links only elsewhere |
| Local pickup/delivery | Dispatching | Warehouse, Broker | Assignment, driver/vehicle, stops, ETA and day-of-operation status |
| Interstate movement | Logistics | Dispatching, Warehouse | Trip schedule, consolidation, hubs, in-transit status and exceptions |
| Physical handling | Warehouse | Dispatching, Logistics | Receive, pack, place count, load/unload evidence and readiness |
| Reports | Analytics | All roles by approved scope | Read/filter/export; no reference administration or integration controls |
| Executive finance | CEO | CFO/CEO/approved analysts | Full internal economics; restricted broker summary handled separately |
| System administration | Administration | Admin | Users, access, integrations, audit, flags, technical health |
| Pricing governance | Engine | Approved admin/CFO/BA roles | Business pricing configuration and versions, not generic system settings |

## 12. TO-BE Navigation Tree

`[A]` active current route, `[B]` beta current route, `[P]` planned non-link, `[H]` hidden pending decision.

```text
Broker Calculator
  Quick Quote [A]
  Quote Draft [A]
  Drafts [A]
  Estimates [A]
  Estimate Document [A, permanent menu item + context link]
  Cost Summary [P — access/content decision]

Dispatching
  Orders [B]
  Schedule Board [P]
  Pickup Schedule [P]
  Delivery Schedule [P]
  Dispatch Alerts [P]

Logistics
  Actual Trip Data [B — internal route, frozen prototype baseline]

Warehouse
  Loading Control [P]
  Receiving [P]
  Packing [P]
  Cargo Places [P]
  eBOL [B]
  Storage [P]

Analytics
  Operational Analytics [P]
  Sales Analytics [P]
  Dispatch Analytics [P]
  Logistics Analytics [P]
  Warehouse Analytics [P]
  Financial Analytics [P]
  Data Exports [P]

CEO
  Executive Overview [P]
  Economics Review [B]
  Order Economics [P]
  Trip Economics [P]
  Profitability [P]
  Risks & Exceptions [P]
  Internal Cost Breakdown [A]

Administration
  Users [P]
  Roles & Permissions [P]
  Branches [P]
  Integrations [P]
  Audit Log [P]
  Feature Flags [P]
  System Settings [P]

Engine
  Variables [B]
  References [B]
  ZIP Coverage [B]
  Formulas [B]
  Pricing Rules [P]
  Configuration Versions [P]
  Automation Rules [P]

Knowledge Base
  User Guides [P]
  SOP [P]
  Business Processes [P]
  Calculator Methodology [P]
  Technical Documentation [P]
  System Lifecycle [B]
  Release Notes [P]

Utility
  Help / Documentation
  Report an Issue
  Sign Out

Hidden pending ownership: Invoices.
```

Names were shortened where possible. Logistics intentionally has one item because the frozen baseline is one trip-centric screen with internal sections. Route Timeline, Manifest, Trip Legs, Warehouse Event, Allocation and Issues are not duplicated as sidebar pages. Separate `Vehicles` is omitted because it is currently a References subview, not an independent route. Warehouse/Analytics report menu items are reduced to cross-domain Analytics rather than duplicated per module.

`Actual Trip Data` has `navigationStatus: beta`, `productMaturity: prototype`, integration type `internal`, and route `actual-trip.html`. Frozen source metadata remains `a1741fada8629f39791892747bb392f2ebfd12fa`.

## 13. Existing-to-New Mapping

| Current page | File / route | Current section | Current status | Business purpose | Proposed module | Proposed name | Action | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Quick Quote | `quick-quote.html` | MAIN | Production | Fast broker qualification | Broker Calculator | Quick Quote | Keep | Preserve URL |
| New Calculation | `index.html` | MAIN | Production | Full quote draft | Broker Calculator | Quote Draft | Rename | Label only; preserve URL |
| My Drafts | `drafts.html` | MAIN | Production | Draft recovery | Broker Calculator | Drafts | Rename | Preserve URL |
| My Estimates | `estimates.html` | MAIN | Production | Estimate snapshots | Broker Calculator | Estimates | Rename | Preserve URL |
| Estimate Document | `estimate-document.html` | MAIN | Production | Customer output | Broker Calculator | Estimate Document | Keep | Permanent menu item and contextual link from Estimate; preserve URL |
| All Calculations | no route | MAIN | Planned | Calculation history | Broker Calculator | Calculations | Hide | Do not create placeholder until record model exists |
| Cost Breakdown | `breakdown.html` | OPERATIONS | Production | Internal cost/financial review | CEO | Internal Cost Breakdown | Move / Rename | Broker summary requires business decision; preserve URL |
| Economics Review | `economics.html` | OPERATIONS | Beta | Executive economics | CEO | Economics Review | Move | Preserve URL |
| Invoices | `invoices.html` | OPERATIONS | Prototype | Billing concept | Unresolved | Invoices | Requires business decision | Hide from normal menu; preserve direct URL |
| Orders | `orders.html` | OPERATIONS | Prototype | Operational order list | Dispatching | Orders | Move | Single primary owner; preserve URL |
| eBOL | `ebol.html` | OPERATIONS | Prototype | Warehouse evidence workflow | Warehouse | eBOL | Move | Single primary owner; preserve URL |
| Variables | `variables.html` | PRICING ENGINE | Beta | Active pricing values | Engine | Variables | Move | Preserve URL |
| References | `references.html` | PRICING ENGINE | Beta | Governed lookup data | Engine | References | Move | Keep Vehicles as subview |
| ZIP Coverage | `coverage-zips.html` | PRICING ENGINE | Beta | ZIP coverage | Engine | ZIP Coverage | Move | Preserve URL |
| Formulas | `formulas.html` | PRICING ENGINE | Beta | Formula catalog | Engine | Formulas | Move | Preserve URL |
| Analytics | no route | FUTURE | Planned | Reporting | Analytics | module children | Replace | Registry-only planned rows; no placeholders |
| Automation | no route | FUTURE | Planned | Rules/automation | Engine | Automation Rules | Move / Rename | Avoid generic top-level feature |
| Lifecycle | `lifecycle.html` | REFERENCE | Prototype | Architecture reference | Knowledge Base | System Lifecycle | Move / Rename | Preserve URL |
| Admin Access | `admin-login.html` | Utility/outside | Beta | Admin entry | Administration | Admin Access | Keep | Utility route, not primary business page |
| Actual Trip Data | `actual-trip.html` | Logistics | Beta navigation / Prototype maturity | Trip-centric interstate execution and actuals | Logistics | Actual Trip Data | Keep | Internal route restored from frozen baseline; one screen; no Estimates link or sidebar section duplication |

## 14. Page Status Model

Use technical navigation statuses:

| Status | Menu behavior | Route behavior |
| --- | --- | --- |
| `active` | Normal link; active row highlighted | Required route exists |
| `beta` | Normal link with at most one compact `Beta` badge | Required route exists |
| `planned` | Readable disabled row, tooltip, no anchor and no click | `route: null`; no placeholder |
| `hidden` | Not rendered in normal navigation | Existing direct route may remain during migration |
| `deprecated` | Render only for approved roles with subdued `Legacy` marker | Existing route remains until retirement plan |

Product maturity (`Production/Beta/Prototype/Planned/Deprecated/Unknown`) should remain separate from navigation status. For example, current prototype Orders can be exposed as navigation `beta` only if stakeholders accept its limited local-snapshot behavior; otherwise set it `hidden`.

## 15. Role-Ready Model

Do not invent the final matrix. Prepare metadata for multiple roles and explicit permissions:

```text
module.roles             roles allowed to discover the module
page.roles               roles allowed to discover the page
page.permissions.view    future permission keys
page.permissions.edit    future permission keys
page.status              navigation behavior
```

Rules:

- A user may have multiple roles; visibility is the union of role grants, constrained by permissions.
- An active deep link that is authorized must auto-expand its module even if not stored as expanded.
- Unknown role/permission state uses a safe fallback menu, but the server must independently authorize the route/data.
- UI hiding is not security.
- Section-level finance access may be required on `breakdown.html`; decide whether to split the view or gate sections before implementation.

Current temporary MVP behavior is intentionally broader than the future role matrix: Broker Calculator, Dispatching, Logistics, Warehouse, Analytics, CEO, Engine, and Knowledge Base are public. Administration alone depends on the existing admin session. Existing working routes no longer redirect to Admin Login. This is a product-access decision for the MVP, not evidence of final authorization design.

## 16. Navigation Configuration Proposal

Recommended location for the next task: `js/navigationConfig.js` for data and `js/navigation.js` for rendering. Keep `sidebar.js` temporarily as a compatibility entry point that loads/calls the new renderer.

```javascript
window.OperationalTowerNavigation = {
  version: 1,
  modules: [{
    id: "dispatching",
    label: "Dispatching",
    icon: "truck",
    status: "active",
    order: 20,
    roles: [], // empty until approved; do not infer access
    items: [{
      id: "orders",
      label: "Orders",
      target: { type: "internal", href: "orders.html" },
      status: "beta",
      productMaturity: "prototype",
      owner: "dispatching",
      roles: [],
      permissions: { view: [], edit: [] },
      order: 10
    }, {
      id: "schedule-board",
      label: "Schedule Board",
      target: null,
      status: "planned",
      owner: "dispatching",
      roles: [],
      permissions: { view: [], edit: [] },
      order: 20
    }]
  }]
};
```

Target types: `internal`, `app-route`, `external`, `embedded`, and `context`. `embedded` must be disabled by default and require an approved security review. Context links carry entity identifiers without duplicating the page in multiple modules.

Renderer rules:

- Normalize pathname and map aliases to the canonical existing filename.
- Order by numeric `order`, never array side effects.
- Apply status before role filtering; never create anchors for `planned`.
- Use `aria-current="page"`, `aria-expanded`, `aria-controls`, and real buttons for module disclosure.
- Store expanded module ID in `localStorage` under a versioned key, e.g. `zot-nav:v1:expanded-module`.
- Render before first paint where practical or reserve the shell width to prevent layout shift.
- Existing filenames stay canonical during Phases 1–3.
- `estimate-document.html` is an always-visible Broker Calculator registry item and may also be targeted by contextual Estimate links using `estimateId`.
- The Logistics registry contains one baseline item. Its target is `internal` only if the frozen route is mounted into the Operational Tower application; otherwise use approved `external`/`app-route` deep linking. Do not encode its internal sections as module items.

## 17. UX Rules

- Desktop width: 232px (acceptable range 220–240px); use 256px only if usability testing shows unavoidable wrapping.
- Layout: fixed sidebar with brand header, independently scrollable module list, and fixed utility footer.
- Two levels maximum. Module rows 36px; page rows 32px; one 16px icon per module; child rows normally omit icons.
- Variant A accordion: one module expanded. Active module always wins over stored state.
- Active: left accent plus high-contrast background; do not rely on color alone.
- Beta: one compact text badge only.
- Planned: lower contrast, `cursor: default`, `aria-disabled="true"`, tooltip `Planned`; never an anchor.
- Do not gray the module because some children are planned.
- Distinct hover, focus-visible, active, and disabled states. Focus ring must pass contrast and remain visible on navy.
- Keyboard: Tab reaches module buttons and active links; Enter/Space toggles modules; Escape closes drawer; arrow-key roving navigation is optional enhancement, not a Phase 1 blocker.
- Desktop-first. Under 1280px retain current drawer pattern. Do not build icon-only mode: nine unlabeled icons reduce recognition. Mobile implementation can remain out of scope, but drawer behavior must not regress.
- Planned lists may be visible for roadmap orientation, but default expansion should favor modules with active/beta pages.

## 18. Planned-State Behavior

Planned pages are registry records with `target: null`. They render as non-interactive rows. They do not use `href="#"`, click handlers, alerts, or empty HTML files. A module containing only planned children remains visible if product governance wants roadmap discoverability; otherwise the whole module may be `hidden` by configuration, not CSS.

## 19. Data Source Risks

The main conflict is structural: a frozen Estimate snapshot currently behaves as the source for Invoice, Order, and eBOL views. This is acceptable only as a prototype. Operational Tower requires explicit handoff contracts:

```text
Quote --approved--> Estimate --accepted--> Order
Order --planned--> Trip / Stops
Order or Trip --warehouse execution--> eBOL / Cargo Places / POD
Order --billing event--> Invoice --settlement--> Payment
```

Each arrow needs an owner, trigger, immutable identifiers, status model, audit fields, and retry/idempotency behavior. Until then, adding shared navigation would create the appearance of integration without a shared version of truth.

## 20. Migration Plan

### Phase 1 — Navigation foundation (recommended next task)

Create registry and renderer, nine modules, accordion behavior, statuses, active-route detection, fixed utility area, versioned expansion persistence, accessibility states, and route-link regression checks. Keep all URLs and page bodies unchanged. Register `Estimate Document` permanently. Represent Logistics with one frozen-baseline target but do not copy or modify the branch files.

### Phase 2 — Existing page mapping

Switch current links to approved modules, remove old visual headings, keep unresolved pages hidden/direct-linkable, and verify every current route and contextual transition.

### Phase 3 — Role-ready architecture

Add approved role/permission data and UI filtering only after the matrix exists. Define unauthorized deep-link fallback. Coordinate with real server-side authorization; do not treat menu filtering as access control.

### Phase 4 — External applications

Actual Trip Data now uses an internal Operational Tower route. For future real Logistics services and for Schedule, Loading Control, Order Tracking, BI, Knowledge Base, Telegram, and Google Sheets tools, choose per-app target type and SSO/data contract. Prefer deep links/API integration; use iframe only after security and UX review.

### Phase 5 — Unified data layer

Define canonical entities and services, migrate browser-local operational records, introduce version/audit behavior, and retire duplicate local projections only after reconciliation and rollback plans.

## 21. Open Questions

1. Who creates, owns state transitions for, completes, and reopens a `Trip`: Dispatching, Logistics, Warehouse Control, or a split RACI?
2. Does invoice/payment work belong in a new Billing module, CEO/Finance, an external accounting app, or remain contextual from Order?
3. Which current prototype routes (`orders.html`, `ebol.html`, `economics.html`, `lifecycle.html`) should be visible as Beta versus hidden until shared storage exists?
4. Which roles may view full Internal Cost Breakdown, and which fields belong in Broker Cost Summary?
5. Which roles may view/edit Engine pages after the temporary public MVP phase? No final role matrix is assumed by this audit.
6. Are Knowledge Base materials hosted internally, externally, or in a connected document platform?
7. Which system becomes authoritative for Customer/Contact and Invoice/Payment?
8. Is desktop/laptop the only acceptance viewport for Phase 1, and what minimum supported width/height should be tested?
9. May Dispatchers/Logisticians view order revenue and allocation, and who may edit or approve actual costs?
10. Which system creates `TripID`, assigns truck/driver, and owns the weekly Schedule?
11. Does Texas transfer preserve Trip ID or create parent/child Trips, and can orders/pieces span multiple Trips?

## 22. Implementation Estimate

Assumptions: static frontend remains; no RBAC backend, route changes, new pages, data migration, or formulas.

| Work | Estimate | Complexity |
| --- | ---: | --- |
| Phase 1 registry, renderer, styles, accordion, persistence, accessibility | 3–5 engineering days | Medium |
| Route/status/navigation regression tests and browser QA | 1–2 days | Medium |
| Phase 2 approved mapping rollout | 1–2 days | Low–Medium |
| Business decisions and role matrix workshops | 2–4 analyst days | Medium |
| Phase 3 UI role filtering after approved model | 2–4 engineering days; backend auth excluded | Medium |

Operational entities and external apps should be estimated separately after ownership and source-of-truth decisions. They are not a navigation task.

## 23. Recommended Next Task

Execute **Phase 2: Browser QA and Navigation Release Sign-off**:

- complete browser QA for all current routes using public and admin visibility;
- verify desktop, laptop, drawer breakpoint, and low-height behavior;
- verify active route, accordion persistence, Planned non-links, Beta badges, fixed utility footer, keyboard focus, Escape, backdrop, and link-close behavior;
- verify `Estimate Document` menu and estimate-context navigation with query parameters;
- verify `Actual Trip Data` Beta link, active state, automatic Logistics expansion, anchors, and prototype limitations;
- record screenshots, console status, defects, fixes, and final release decision;
- rerun navigation and full smoke suites after any approved navigation-only fix.

Do not expand or modify the integrated frozen Logistics business logic during release sign-off. Do not introduce RBAC, Planned pages, business actions, data changes, or pricing changes.

Acceptance target: Navigation Foundation receives documented browser release sign-off across required routes, roles, states, and responsive viewports with all smoke tests unchanged.
