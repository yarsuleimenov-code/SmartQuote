# SmartQuote Current State

> Status: CURRENT cross-domain snapshot. Use [Documentation Index](./README.md) for task routing. Do not load this file by default for a local domain task.

## 1. Project Purpose

SmartQuote is a test-mode broker pricing MVP for Zaberman LLC. It supports quote creation, local drafts, frozen estimate snapshots, customer estimate documents, internal financial review, and controlled pricing audit.

The repository is not a production backend. Current pricing runs locally in JavaScript and is used as the confirmed MVP baseline for business validation.

## 2. Current Architecture

Current quote flow:

```text
Form Inputs
+ Variables
+ References
-> Pricing Calculator
-> Calculation Contract
-> Financial Output Contract
-> Cost Breakdown
```

Implemented actual review flow:

```text
Financial Output Contract
+ optional actualFinancialRecord
-> buildFinancialReview()
-> Actual vs Quoted UI
```

Planned actual input flow:

```text
Actual Trip Form Inputs
+ approved Variables
+ approved References
-> Actual Financial Record
```

Actual Trip Input Form, form-to-record mapping, and actual record persistence are not implemented. Actual Financial Contract, Quoted vs Actual variance, and Actual Financial Review UI are implemented.

## 3. Implemented Components

| Component | Status | Notes |
| --- | --- | --- |
| Production Pricing | ACTIVE | Customer price remains current production formula in `SHADOW`. |
| Route Economics v1 | SHADOW COMPARISON | Candidate price is calculated for audit. |
| Route Economics v2 | SHADOW COMPARISON | Floor-protected candidate is calculated for audit. |
| Pricing Calculator | IMPLEMENTED | Local JavaScript MVP pricing engine. |
| Calculation Contract | IMPLEMENTED | Versioned calculation output and formula trace boundary. |
| Financial Output Contract v3 | IMPLEMENTED | Canonical source for financial UI and audit. |
| Cost Breakdown v4 | IMPLEMENTED | CEO-oriented tabbed UI over unchanged Financial Output Contract v3, with executive summary, consolidated risks, and detailed drill-down. |
| Actual Financial Contract | IMPLEMENTED | Normalized actual financial overlay. |
| Quoted vs Actual Variance | IMPLEMENTED | Contract-level variance and reconciliation. |
| Actual Financial Review UI | IMPLEMENTED | Browser QA passed for actual statuses and responsive widths. |
| Draft Review | IMPLEMENTED | Live draft Cost Breakdown. |
| Estimate Snapshot Review | IMPLEMENTED | Frozen snapshot Cost Breakdown. |
| Operational Tower Navigation Foundation | IMPLEMENTED | Configuration-driven nine-module sidebar with temporary public/admin MVP visibility. |
| Actual Trip Data Navigation Integration | BETA / PROTOTYPE | Frozen screen restored unchanged as public internal `actual-trip.html`; real data/persistence/integrations are absent. |
| Administration Access | ADMIN SESSION ONLY | Public sees eight modules; authenticated admin additionally sees Administration. Existing admin token/session endpoints are retained. |

## 4. Active Pricing Mode

Confirmed control values:

```text
Production price: 1470
Route Economics v1: 1720
Route Economics v2: 1580
routeEconomicsActivationMode: SHADOW
```

Route Economics is not active for customer pricing. Candidate values are audit-only until Product Owner approval.
CEO Preview is also audit-only. It uses Route Economics shadow values for visibility and comparison, but it does not replace production customer price, estimate generation price, or customer-facing estimate document price.

## 5. Quote Domain

Quote Domain contains:

- order and customer inputs;
- route and item inputs;
- Variables;
- References;
- pricing formulas;
- Pricing Calculator;
- Calculation Contract;
- Financial Output Contract.

Quoted values are immutable after estimate snapshot generation. They must not be reused as actual completed-trip values.

## 6. Actual Domain

Actual Domain is partially implemented.

Implemented:

- `actualFinancialRecord` contract structure;
- actual status model;
- actual stage and order-level cost structure;
- actual revenue model;
- normalization adapter;
- validation warnings.

Not implemented:

- Actual Trip Input Form;
- Form-to-record mapping;
- mapping form inputs into `actualFinancialRecord`;
- actual record save/edit workflow;
- external actual-data integrations.

Future actual-data sources are:

```text
Form Inputs
Variables
References
```

External database, Kommo, Spoke, TMS, CRM, or Google Sheets integrations are not required for the current actual-data MVP.

## 7. Review Domain

Review Domain contains:

- immutable quoted financial output;
- optional `actualFinancialRecord`;
- quoted-vs-actual variance;
- actual cost and revenue reconciliation;
- validation warnings;
- actual record metadata;
- Cost Breakdown v4 CEO UI and Actual Financial Review UI over unchanged v3 financial contracts.

Review UI must consume contracts and must not recalculate financial values.

## 8. Financial Contracts

Financial Output Contract v3 separates:

- buy-side cost;
- sell-side revenue;
- markup;
- gross margin;
- stage financials;
- order-level components;
- broker fee reconciliation;
- financial floor status.

Actual Financial Contract v1 supports statuses:

```text
NOT_AVAILABLE
PARTIAL
COMPLETE
INVALID
```

Quoted-vs-actual variance uses:

```text
cost variance = actual cost - quoted cost
revenue variance = actual net revenue - quoted net revenue
```

Missing actual values remain `null` and render as `—` in UI, not `$0`.

## 9. Cost Breakdown

Cost Breakdown v4 is implemented as the current CEO-oriented UI. Financial Output Contract v3 and all financial calculations remain unchanged; the v4 version applies only to Cost Breakdown structure and presentation.

Data source:

```text
result.calculationContract.financialOutput
```

Legacy financial reconstruction is prohibited. The UI must not rebuild financial values from legacy `totals.*`, `stageBreakdown.*`, or Route Economics audit fields when an equivalent Financial Output Contract field exists.

Implemented sections:

- Price Storyline;
- Price Composition;
- Financial Health;
- CEO Preview: Route Economics;
- Stage Economics;
- Component Margin Treatment;
- Actual vs Quoted;
- Financial Audit.

Zero-value order-level components with `amount = 0` and `priceImpact = false` are hidden in the primary composition view. The full component list remains available in Financial Audit.

CEO Preview Route Economics adds visibility for:

- Production Price, Route Economics v1 Shadow Price, Route Economics v2 Shadow Price, CEO Preview Price, and delta versus production;
- Interstate Manager Fee as a route-pair operational cost applied once per route pair, not once per order;
- Route Utilization: vehicle capacity, planned utilization, planned commercial capacity, order amount, and fallback utilization;
- Round-Trip Direction Balancing: current and opposite direction load, revenue allocation share, balancing adjustment, and price impact;
- Component Margin Treatment for Pickup, Interstate, Delivery, Protection Plan / Insurance, Damage Surcharge, Broker Fee, Additional Charges, and Quote Adjustments;
- Broker Fee audit values: Broker Fee Amount, Expected Net Revenue after Broker Fee, Actual Net Revenue after Broker Fee, and Reconciliation Delta.

Protection Plan / Insurance and Damage Surcharge are visible in Component Margin Treatment. Their margin treatment is not production-approved; the current production formula includes them in service cost / financial reporting, but does not separately mark them up.

Cost Breakdown shows handling hours for Pickup and Delivery. Driving time is explicitly not included, so these values are not full route labor time.

## 10. Actual vs Quoted

Actual Financial Review UI is implemented inside Cost Breakdown v4 without changing the Actual Financial Contract.

It renders:

- actual status banner;
- total financial comparison;
- stage cost comparison;
- actual revenue;
- actual stage details;
- actual order-level costs;
- actual reconciliation;
- validation warnings;
- metadata.

The UI calls:

```text
buildFinancialReview(financialOutput, rawActualRecord)
```

It does not calculate variance, actual totals, gross profit, gross margin, or reconciliation.

Browser QA status: PASSED.

## 11. Variables and References

Variables and References are the current editable/governable business input areas.

For the planned actual input flow:

- Variables may provide approved rates or defaults;
- References may provide approved lookup values;
- operational actual values must be captured separately through Actual Trip inputs.

Quoted values must not be used as substitutes for actual completed-trip values.

## 12. Drafts and Estimate Snapshots

Drafts are live and may recalculate against current runtime configuration.

Estimate snapshots are frozen and preserve:

- quote;
- calculation result;
- calculation contract;
- financial output;
- formula/configuration versions;
- Route Economics shadow data.

Actual financial data is stored as a separate overlay and must not overwrite `calculationContract.financialOutput`.

## 13. Tests and QA

Confirmed smoke tests include:

- calculator baseline;
- route economics;
- financial output contract;
- quoted-vs-actual contract;
- Cost Breakdown v4 UI;
- Cost Breakdown actuals UI;
- workflow.
- Operational Tower navigation registry, renderer contract, routes, statuses, ownership, persistence metadata, and public/admin visibility.

Operational Tower browser QA is not recorded as passed. The Codex in-app browser could not connect to the workspace localhost server during implementation; automated navigation and regression checks passed, but visual cross-browser verification remains required before release.

Browser QA for Actual vs Quoted passed on the local Cost Breakdown page with:

- no actual data;
- complete favorable actuals;
- complete unfavorable actuals;
- partial actuals;
- invalid actuals;
- responsive widths `1440`, `1280`, `1024`, and mobile-width simulation.

## 14. Known Limitations

- Current implementation is a local MVP, not a production backend.
- Stage revenue allocation is provisional and not approved for payroll or branch accounting.
- Financial floor statuses are reporting-only.
- Actual data entry is not implemented.
- Actual record persistence workflow is not implemented.
- External actual-data integration is not implemented.

## 15. Not Implemented

- Actual Trip Input Form;
- Form-to-record mapping;
- mapping actual form inputs into `actualFinancialRecord`;
- workflow for saving/editing actual records;
- Product Owner-approved stage revenue allocation;
- Route Economics activation;
- external actual-data integrations;
- branch accounting;
- payroll use;
- BI/reporting dashboards.
- Final Operational Tower role/permission matrix and Administration route authorization;
- Actual Trip Data persistence, real integrations, approved Trip lifecycle/ownership, and final financial-section role matrix;
- Planned Operational Tower business pages.

## 16. Logistics Operations Boundary

Actual Trip Data is integrated into Operational Tower navigation as an internal Beta route while remaining a frozen prototype.

SmartQuote `main` includes only the selectively restored baseline files:

- `actual-trip.html`;
- `js/actualTrip.js`;

The screen uses mock data and has no persistence, real integrations, approved Trip lifecycle, or approved Trip ownership. Its internal sections remain one screen. `docs/logistics-project-bootstrap/**` and the historical Actual Trip Data entry point in `estimates.html` were not restored.

## 17. Current Repository Checkpoint

```text
Branch: main
Navigation Foundation implementation checkpoint: 833397c7c1ee42f285d0ec3c7868e4e40404a9b4

Historical pricing implementation baseline: bae823023d0c5f526dc2749d20ef0ba7c851e2e9
Historical documentation synchronization baseline: 344a0205029e796ebd14a9594e1e3f9dfd431cc8
Historical repository checkpoint: aebae86f3accaa5bd8322a2a6fa32d15a7157c88
```

Navigation Foundation implementation details are maintained in `docs/operational-tower-navigation-foundation.md`. The historical hashes above remain the pricing/documentation baseline and are not the current Navigation Foundation implementation checkpoint. This document intentionally does not identify the documentation-sync commit as Current HEAD.

`outputs/timesheet_review/` remains an untracked local output folder and is not part of the project checkpoint.
