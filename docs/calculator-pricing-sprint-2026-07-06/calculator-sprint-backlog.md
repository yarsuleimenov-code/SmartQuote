# Calculator Sprint Backlog

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. P0 priority does not mean Ready for Development. A task is Ready for Development only when its `Owner decision` is filled in `calculator-product-decision-pack.md`.

## Ready for Development

### RFD-01. Route Pair Revenue Allocation MVP

- Epic: Route Economics.
- Problem: Interstate pricing previously assumed full capacity and had no editable direction balancing.
- Business value: NY <-> CA economics can recover round-trip cost while allowing direction-level market pricing.
- Current state: implemented in SmartQuote as `route-pair-revenue-allocation-v1`.
- Target state: maintain editable Route Pair / Route Direction references for utilization and revenue allocation.
- Functional requirements: NY -> CA `90%/65%`; CA -> NY `67%/35%`; fallback utilization `75%`; validation blocks invalid utilization and non-100% allocation.
- Calculation logic: Option B Route Pair Revenue Allocation.
- Entities/screens: `References -> Route Pairs`, `PricingConfig.routeEconomics`, Formula Trace, estimate snapshot.
- Dependencies: none for MVP defaults; future route pairs require owner-managed values.
- Risks: manual shares require governance; margin/fuel source decisions remain unchanged.
- Acceptance criteria: `tools/smoke_test_route_economics.js` and core calculator smoke tests pass.
- Priority: P0.
- Readiness: Implemented / Ready for QA.
- Size: L.

### RFD-02. Floor-Protected Route Pair Allocation v2 Shadow Candidate

- Epic: Route Economics.
- Problem: v1 can leave the weaker direction below direct operational cost while overloading the stronger direction.
- Business value: Product can compare a cost-floor protected route model without changing customer prices.
- Current state: v1 remains implemented and unchanged.
- Target state: `route-pair-floor-protected-allocation-v2` runs only in `SHADOW` and reports production vs v1 vs v2.
- Functional requirements: calculate direction cost floor, allocate shared Manager Fee by planned capacity share, allocate only residual revenue by editable revenue allocation, preserve estimate snapshots.
- Calculation logic: Route Pair Required Revenue = Route Pair Operational Cost x (1 + Markup Rate); Direction Required Revenue v2 = Direction Cost Floor + Residual Revenue x Direction Revenue Allocation.
- Entities/screens: `PricingConfig.routeEconomics`, `References -> Route Pairs`, Formula Trace, route economics audit output.
- Dependencies: existing Route Economics MVP config.
- Risks: v2 reduces NY -> CA impact but raises CA -> NY prices; owner approval still required before activation.
- Acceptance criteria: focused Route Economics smoke tests pass; activation remains `SHADOW`; v1 outputs are unchanged.
- Priority: P0.
- Readiness: Implemented / Ready for UAT.
- Size: M.

## Ready for Product Approval

### RPA-01. Approve Excel Baseline Status and Reconciliation Path

- Epic: Pricing Model.
- Problem: Excel is currently a provisional baseline with cached and unknown references.
- Business value: prevents accidental migration of stale formulas.
- Current state: baseline documents identify confirmed, cached, unknown, legacy, and suspected copy-error values.
- Target state: owner decides whether exported Excel cached values are authoritative or donor sheet is required.
- Functional requirements: approve source of truth; classify `Settings!B17:B29` and `B38:B47`; approve margin/fuel/storage/FVP baseline.
- Calculation logic: no formula change.
- Entities/screens: docs, Variables, References.
- Dependencies: donor sheet or owner confirmation.
- Risks: development starts from wrong baseline.
- Acceptance criteria: Product Decision Package has source-of-truth decision; unresolved references either decoded or explicitly excluded.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: M.

### RPA-02. Approve Margin Rate

- Epic: Pricing Model.
- Problem: Excel uses `35%`; SmartQuote uses `30%`.
- Business value: defines target profitability.
- Current state: mismatch changes control price from about `$2090` to `$2170` using Excel cached fuel.
- Target state: one active margin rule.
- Functional requirements: choose `30%`, `35%`, or stage-specific future model.
- Calculation logic: `stage margin = marginable stage cost * margin rate`.
- Entities/screens: Variables, Cost Breakdown, Formula Trace.
- Dependencies: Product Decision 1.
- Risks: broad price impact.
- Acceptance criteria: owner decision filled and regression expected values updated.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: S.

### RPA-03. Approve Fuel Source

- Epic: Pricing Model.
- Problem: Excel cached fuel differs from SmartQuote runtime fuel.
- Business value: stable and explainable cost basis.
- Current state: control order is `$2170` in Excel cached model and `$2140/$2220` in SmartQuote runtime depending on margin.
- Target state: governed active fuel source with versioning.
- Functional requirements: choose Excel cached, SmartQuote runtime, or governed fuel reference.
- Calculation logic: fuel per mile from approved source.
- Entities/screens: References -> Fuel Prices, Vehicles, Formula Trace.
- Dependencies: Product Decision 2.
- Risks: hidden quote drift.
- Acceptance criteria: source and versioning policy approved.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: S.

### RPA-04. Approve Additional Route Pairs Beyond NY <-> CA

- Epic: Route Economics.
- Problem: direction-only utilization can make weak return routes more expensive.
- Business value: route pair profitability with direction-level market pricing.
- Current state: NY <-> CA Option B is approved and implemented.
- Target state: approve values for additional route pairs before activation.
- Functional requirements: approve route pair, directions, utilization, revenue shares, distances, and manager fees.
- Calculation logic: Option B Route Pair Revenue Allocation.
- Entities/screens: Route Pair, Route Direction, References, Cost Breakdown.
- Dependencies: Product Decisions 3-5.
- Risks: wrong directional incentive.
- Acceptance criteria: owner decision provides editable defaults for each new route pair.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: M.

### RPA-05. Approve Planned Utilization Default and Override Level

- Epic: Route Economics.
- Problem: current denominator assumes full calculated capacity.
- Business value: cost allocation reflects real commercial utilization.
- Current state: no active utilization.
- Target state: approved default and override level.
- Functional requirements: choose default value; choose global, vehicle, route pair, or route direction override.
- Calculation logic: `planned commercial capacity = calculated capacity * utilization`.
- Entities/screens: Vehicles, Route Direction, Variables.
- Dependencies: Product Decisions 3-4.
- Risks: 70% utilization materially increases price.
- Acceptance criteria: default and override level approved; invalid values blocked.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: S.

### RPA-06. Approve Interstate Manager Fee Allocation

- Epic: Variables and References.
- Problem: new `$250/$166` fee is missing but must not be charged fully per order.
- Business value: route organization cost is recovered without overcharging.
- Current state: absent in Excel and SmartQuote.
- Target state: approved allocation rule and entity placement.
- Functional requirements: round-trip and one-way fee fields, route overrides, selected basis allocation.
- Calculation logic: `fee / planned capacity * order amount`, or include in Route Pair required revenue under Option B.
- Entities/screens: Route Pair, Route Direction, Formula Trace.
- Dependencies: Product Decision 6; Route Economics model.
- Risks: double counting with existing `$15 Management Fee`.
- Acceptance criteria: owner approves allocation and sample numbers.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: M.

### RPA-07. Approve Cost Allocation Matrix

- Epic: Cost Allocation.
- Problem: stage economics requires one consistent cost assignment.
- Business value: order and branch profitability become explainable.
- Current state: matrix drafted with no approved rows.
- Target state: approved stage and margin policy per cost component.
- Functional requirements: decide stage, allocation rule, margin policy, reporting impact.
- Calculation logic: per `calculator-cost-allocation-matrix.md`.
- Entities/screens: Cost Breakdown, Formula Trace, reporting snapshots.
- Dependencies: Product Decisions 7-14.
- Risks: reporting allocations mistaken for price changes.
- Acceptance criteria: each row marked `APPROVED`, `REPORTING_ONLY`, `LEGACY`, or `BLOCKED` with reason.
- Priority: P0.
- Readiness: Ready for Product Approval.
- Size: M.

### RPA-08. Approve Storage Treatment

- Epic: Pricing Model.
- Problem: Excel and SmartQuote differ on storage gross-up and rounding order.
- Business value: consistent customer price and margin.
- Current state: Excel adds storage after rounding; SmartQuote includes it before rounding.
- Target state: approved treatment.
- Functional requirements: decide pass-through vs marginable, broker fee treatment, rounding order.
- Calculation logic: see Product Decisions 9-10.
- Entities/screens: Quote result, Cost Breakdown, Formula Trace.
- Dependencies: owner decision.
- Risks: non-rounded final prices or hidden margin loss.
- Acceptance criteria: storage tests have final expected values.
- Priority: P1.
- Readiness: Ready for Product Approval.
- Size: S.

### RPA-09. Approve Protection Fixed-Fee Policy

- Epic: Pricing Model.
- Problem: Excel applies insurance fixed fee per item; SmartQuote applies FVP fixed fee once per order.
- Business value: prevents under/overcharging insured multi-item orders.
- Current state: mismatch.
- Target state: one policy.
- Functional requirements: choose once per order or per item.
- Calculation logic: fixed fee count by approved policy.
- Entities/screens: item rows, Protection Plan, Formula Trace.
- Dependencies: Product Decision 11.
- Risks: regression mismatch with Excel.
- Acceptance criteria: one insured item and multi-insured-item tests approved.
- Priority: P1.
- Readiness: Ready for Product Approval.
- Size: S.

### RPA-10. Approve Cost Breakdown v3 Output Contract

- Epic: Cost Breakdown UI, Formula Trace and Audit, Reporting Readiness.
- Status: Superseded by implemented Financial Output Contract v3 and Cost Breakdown v3.
- Problem: Historical item. UI could not safely show stage revenue without formula output contract.
- Business value: finance can evaluate order economics by stage.
- Current state: Financial Output Contract v3, Cost Breakdown v3, Actual Financial Contract, Quoted vs Actual variance, and Actual Financial Review UI are implemented.
- Target state: achieved for contract-only financial UI; Product Owner-approved stage revenue allocation remains not implemented.
- Functional requirements: output fields, source fields, unavailable states.
- Calculation logic: consume pricing engine outputs only.
- Entities/screens: Cost Breakdown, estimate snapshot.
- Dependencies: Product Owner decision for replacing provisional stage revenue allocation.
- Risks: UI invents formulas.
- Acceptance criteria: implemented UI consumes `result.calculationContract.financialOutput` only; no legacy financial reconstruction.
- Priority: P1.
- Readiness: Implemented; remaining decision is Product Owner-approved allocation policy.
- Size: M.

## Blocked

### BLK-01. Implement Price-Impact Formula Changes

- Blocker: Product Decision Package has blank owner decisions.
- Includes: margin change, utilization, Route Pair allocation, Manager Fee, storage policy, item packaging, FVP policy.
- Required unblock: owner decision and approved formula version.
- Priority: P0/P1 depending on component.
- Size: L.

### BLK-02. Decode Blank Excel Settings References

- Blocker: `Settings!B17:B29` and `Settings!B38:B47` are blank but referenced.
- Required unblock: donor sheet or owner explanation.
- Priority: P0.
- Size: S.

### BLK-03. Cost Breakdown Stage Revenue Implementation

- Blocker: cost allocation and formula output contract not approved.
- Required unblock: approved stage revenue formula and snapshot fields.
- Priority: P1.
- Size: L.

### BLK-04. Historical Route Balancing

- Blocker: historical route/order data quality unknown.
- Required unblock: closed-order dataset and metric definitions.
- Priority: P2.
- Size: XL.

### BLK-05. External Distance Engine

- Blocker: source strategy and API cost not approved.
- Required unblock: choose ZIP centroid/reference/API approach.
- Priority: P2.
- Size: XL.

## Backlog Readiness Rule

- `Ready for Development`: formula approved, owner decision filled, regression expected values defined.
- `Ready for Product Approval`: formulas/options prepared, decision not taken.
- `Blocked`: missing donor data, source variable, or business decision.
