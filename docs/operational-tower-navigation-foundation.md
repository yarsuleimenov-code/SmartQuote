# Zaberman Operational Tower — Navigation Foundation

Status: CURRENT navigation domain source. Actual Trip Data domain behavior is maintained in [Logistics / Actual Trip](./logistics-actual-trip.md).

## 1. Scope

Phase 1 replaces the historical `MAIN / OPERATIONS / PRICING ENGINE / FUTURE / REFERENCE` sidebar grouping with a configuration-driven business navigation shell.

Implemented:

- one declarative registry;
- one renderer;
- nine collapsible business modules;
- active, beta, planned, hidden, and deprecated navigation behavior;
- independent product maturity metadata;
- pathname-based active route detection;
- one-module accordion with versioned persistence;
- dense 232px three-zone sidebar;
- temporary public/admin MVP visibility model;
- responsive off-canvas drawer;
- automated navigation smoke coverage.

Phase 1 did not change page contents, pricing, contracts, data sources, business workflows, or authentication endpoints. Later domain tasks added My Bonus and updated Actual Trip presentation without changing the navigation architecture.

## 2. Implemented Architecture

```text
existing HTML pages
  -> sidebar.js compatibility loader
  -> js/navigationConfig.js registry
  -> js/navigation.js renderer/runtime
  -> #sidebar
```

Existing pages continue loading `sidebar.js`; no mass HTML update is required. The loader fetches the registry and renderer in order. The renderer injects the shared navigation markup and the minimal shell styles.

## 3. File Structure

| File | Responsibility |
| --- | --- |
| `js/navigationConfig.js` | Declarative modules, pages, targets, ownership, statuses, maturity, ordering, legacy visibility, future role/permission metadata and frozen-source metadata |
| `js/navigation.js` | Rendering, active route, role compatibility, accordion, persistence, drawer, utility area and accessibility |
| `sidebar.js` | Backward-compatible entry point used by existing HTML pages |
| `tools/smoke_test_operational_tower_navigation.js` | Registry, route, ownership, status, role and renderer-contract checks |

## 4. Registry Schema

Top-level fields:

```javascript
{
  version: 1,
  storageKey: "zot-nav:v1:expanded-module",
  modules: [],
  hiddenItems: []
}
```

Module fields: `id`, `label`, `icon`, `status`, `order`, `legacyVisibility`, `roles`, `permissions`, and `items`.

Page fields: `id`, `label`, `target`, `navigationStatus`, `productMaturity`, `owner`, `order`, `legacyVisibility`, `roles`, `permissions`, and optional `source`.

Empty `roles` and `permissions` arrays are metadata placeholders only. They do not grant access and are not an RBAC implementation.

## 5. Module Tree

```text
Broker Calculator
  Quick Quote
  Quote Draft
  Drafts
  Estimates
  Estimate Document
  My Bonus [Prototype]

Dispatching
  Orders [Beta]
  Route Planning [Beta, prototype]
  Schedule Board [Planned]
  PU/DEL Table [Planned]
  Dispatch Alerts [Planned]

Logistics
  Actual Trip Data [Beta, prototype]

Warehouse
  Loading Control [Planned]
  Receiving [Planned]
  Packing [Planned]
  Cargo Places [Planned]
  eBOL [Beta]
  Storage [Planned]

Analytics
  Operational Analytics [Planned]
  Sales Analytics [Planned]
  Dispatch Analytics [Planned]
  Logistics Analytics [Planned]
  Warehouse Analytics [Planned]
  Financial Analytics [Planned]
  Data Exports [Planned]

CEO
  Executive Overview [Planned]
  Economics Review [Beta]
  Order Economics [Planned]
  Trip Economics [Planned]
  Profitability [Planned]
  Risks & Exceptions [Planned]
  Internal Cost Breakdown

Administration
  Users [Planned]
  Roles & Permissions [Planned]
  Branches [Planned]
  Integrations [Planned]
  Audit Log [Planned]
  Feature Flags [Planned]
  System Settings [Planned]

Engine
  Variables [Beta]
  References [Beta]
  ZIP Coverage [Beta]
  Formulas [Beta]
  Pricing Rules [Planned]
  Configuration Versions [Planned]
  Automation Rules [Planned]

Knowledge Base
  User Guides [Planned]
  SOP [Planned]
  Business Processes [Planned]
  Calculator Methodology [Planned]
  Technical Documentation [Planned]
  System Lifecycle [Beta]
  Release Notes [Planned]
```

`Invoices` remains a registered hidden prototype with direct route `invoices.html`. It is not rendered and no Billing module was introduced.

## 6. Status Model

Navigation status and product maturity are independent.

| Navigation status | Renderer behavior |
| --- | --- |
| `active` | Working link; active route highlighted |
| `beta` | Working link with one compact Beta badge |
| `planned` | Non-anchor, `aria-disabled`, Planned tooltip/label |
| `hidden` | Not rendered; direct route retained |
| `deprecated` | Working subdued link with Legacy marker |

Product maturity values are `production`, `beta`, `prototype`, `planned`, `deprecated`, and `unknown`.

## 7. Temporary Public/Admin MVP Model

- Public users see eight modules: Broker Calculator, Dispatching, Logistics, Warehouse, Analytics, CEO, Engine, and Knowledge Base.
- Existing working routes, including Actual Trip Data, Cost Breakdown, Economics Review, Variables, References, ZIP Coverage, and Formulas, do not require admin login.
- An authenticated admin sees the same eight modules plus Administration.
- Login and logout change only Administration visibility. Public utility shows `Admin Login`; authenticated utility shows `Sign Out`.
- The session role hint remains `zabermanUserRole`; public access does not depend on a legacy basic login.
- The existing admin token, `/api/admin/session`, login, logout, and reload behavior are unchanged.
- Administration visibility is an MVP navigation rule, not a complete RBAC or authorization model.

## 8. Active Route Detection

The renderer uses the final normalized `location.pathname` segment. Query strings and fragments are ignored, so `estimate-document.html?estimateId=...` activates the same registry item as `estimate-document.html`.

The active module overrides stored accordion state on page load.

## 9. Accordion Persistence

Only one module is expanded. Opening another closes the previous module. The state key is:

```text
zot-nav:v1:expanded-module
```

The active module is opened automatically. A valid stored module is restored when the current route is not represented in the visible navigation.

## 10. Responsive Behavior

- Desktop: fixed 232px sidebar.
- Sidebar zones: fixed brand header, independently scrolling module list, fixed utility footer.
- Below 1280px: off-canvas drawer, backdrop and menu button.
- Drawer closes on link navigation, backdrop click, or Escape.
- Body scrolling is blocked while the drawer is open.
- No icon-only mode was added.

## 11. Accessibility

- Module disclosures are buttons with `aria-expanded` and `aria-controls`.
- Active page uses `aria-current="page"` and a left accent plus background.
- Planned items use non-interactive semantic content with `aria-disabled="true"`.
- Tab and native Enter/Space button behavior are supported.
- Focus-visible styles are explicit.
- Escape closes the drawer.
- Reduced-motion preference disables sidebar and chevron transitions.

## 12. Logistics Frozen Concept Handling

`Actual Trip Data` is an internal Beta link with product maturity `prototype` and route `actual-trip.html`. Its registry source records:

```text
branch: logistics-operations-extraction
commit: a1741fada8629f39791892747bb392f2ebfd12fa
route: actual-trip.html
```

The approved integration selectively restored `actual-trip.html` and `js/actualTrip.js` from the frozen commit. The data/business concept remains frozen; the screen presentation was subsequently aligned with compact SmartQuote UI. The route uses the shared Operational Tower sidebar; internal screen sections remain in-page navigation and are not module items.

Limitations remain: all Trip data is mock, persistence and real integrations are absent, Trip lifecycle and ownership are not approved, and financial-section role permissions are not finalized.

## 13. Estimate Document Mapping

`Estimate Document` is a permanent active Broker Calculator item using the existing `estimate-document.html` route. Existing estimate-specific links and query parameters remain unchanged. No duplicate route was created.

## 13.1 My Bonus Wireframe

`My Bonus` replaces the planned `Cost Summary` placeholder with the active `my-bonus.html` prototype route. It is a personal broker wireframe backed only by fixed synthetic data. It does not use Quote/Estimate storage, pricing, financial contracts, payroll, Google Sheets, or Apps Script. Demonstration tiers and estimated amounts are not approved compensation policy or payroll commitments.

## 14. Known Limitations

- Role/permission fields are not enforced RBAC.
- Help is visible as a disabled future utility because no approved Help destination exists.
- Planned items remain non-interactive for both public and admin users; Administration is the only login-gated module.
- Dynamic dependency loading may briefly delay sidebar content on a cold CDN/browser load; the fixed shell width applies immediately after renderer initialization.
- Browser QA has been completed for the current sidebar/drawer and active-route foundation in implementation tasks. Repeat it when navigation registry, access visibility, drawer behavior, or route ownership changes.

## 15. Test Coverage

`tools/smoke_test_operational_tower_navigation.js` validates:

- registry/runtime loading;
- nine modules and unique IDs;
- unique routes and retained route files;
- active/beta/planned/hidden rules;
- Planned non-anchor rendering;
- required ownership;
- Estimate Document permanence;
- frozen Logistics metadata and single item;
- hidden Invoices;
- query-safe active route detection;
- active-module priority and stored state;
- public sees eight modules, admin sees nine, and login/logout changes only Administration;
- `sidebar.js` compatibility loading.

The full existing smoke suite remains the pricing/workflow regression gate.

## 16. Open Navigation Backlog

`Orders` and `Route Planning` are separate Beta prototype routes. `Orders` lists operational orders and independent dispatch points; `Route Planning` handles planning, validation, version comparison, publication, and published-route monitoring.

Real RBAC/authorization, the final business role matrix, Administration pages, Help destination, Invoice ownership, and planned module pages remain separate product decisions. Navigation changes must not silently activate planned business logic or integrations.
