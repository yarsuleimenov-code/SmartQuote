# Calculator Sprint Plan

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. Sprint planning must not treat P0 priority as development readiness until owner decisions are recorded in the Product Decision Package. Route Economics NY <-> CA is the exception now approved as editable MVP defaults.

## Sprint Goal

Implement the approved Route Economics MVP and keep all unapproved pricing decisions in product approval/discovery.

Assumption: Route Economics NY <-> CA is approved; margin, fuel, storage, FVP, item packaging, historical balancing, and external maps remain out of scope.

## Sprint Scope

### 0. P0 Implement Route Pair Revenue Allocation MVP

- Sequence: completed first after owner approval.
- Dependencies: approved NY <-> CA utilization/allocation defaults.
- Expected result: editable Route Pair / Route Direction references feed SmartQuote formulas directly.
- Definition of Done:
  - values `90%`, `67%`, `65%`, and `35%` live in `routeEconomics` reference config, not `calculator.js`;
  - validation blocks invalid utilization and non-100% active allocation;
  - Manager Fee is included once in Route Pair Operational Cost;
  - volume and weight models still run in parallel;
  - Formula Trace shows route pair, direction, capacity, allocation, unit revenue, config version, and formula version;
  - old estimate snapshots remain frozen;
  - `tools/smoke_test_route_economics.js` passes.

### 0a. P0 Add Floor-Protected v2 in Shadow Mode

- Sequence: after v1 checkpoint.
- Dependencies: Route Pair / Route Direction references and shadow audit.
- Expected result: production, v1, and v2 prices are available for audit while customer price remains production.
- Definition of Done:
  - v1 formula and outputs remain reproducible;
  - v2 formula version is `route-pair-floor-protected-allocation-v2`;
  - Direction Cost Floor is calculated for both volume and weight models;
  - shared Manager Fee is included once and allocated by `PLANNED_CAPACITY_SHARE` for floor analysis;
  - revenue allocation applies only to residual revenue;
  - Formula Trace includes v2 intermediate outputs;
  - activation mode remains `SHADOW`;
  - focused regression and smoke tests pass.

### 1. P0 Reconcile Excel Pricing Baseline with SmartQuote

- Sequence: first.
- Dependencies: access to Excel workbook, SmartQuote code, owner input for conflicts.
- Expected result: signed-off baseline mapping and list of intentional deviations.
- Definition of Done:
  - all used `Settings` values identified;
  - formula mapping completed;
  - margin/fuel/storage/packaging/FVP differences explained;
  - control case delta explained;
  - golden test cases prepared.

### 2. P0 Broker Fee and Margin Base Validation

- Sequence: after baseline formulas are mapped.
- Dependencies: baseline result and owner decision on margin rate.
- Expected result: approved fee order and examples.
- Definition of Done:
  - current gross-up confirmed or corrected;
  - no duplicate Broker Fee task remains;
  - before/after example approved;
  - Formula Trace requirements documented.

### 3. P0 Planned Utilization Formula Validation

- Sequence: after capacity semantics are confirmed.
- Dependencies: vehicle capacity decision and target utilization value.
- Expected result: approved formula or rejected/adjusted formula.
- Definition of Done:
  - physical vs calculated vs planned capacity defined;
  - 70%, 75%, and route override behavior documented;
  - example impact reviewed;
  - double-reserve risk closed.

### 4. P0 Interstate Manager Fee Formula Validation

- Sequence: after utilization formula draft.
- Dependencies: route/trip definition, allocation basis.
- Expected result: approved allocation logic and route reference fields.
- Definition of Done:
  - `$250` round-trip and `$166` one-way values placed in correct entity;
  - allocation by volume/weight documented;
  - confirmed not charged as full fixed fee per order;
  - interaction with existing `$15` management fee documented.

### 5. P0 Cost Allocation Matrix

- Sequence: parallel with Manager Fee validation after baseline.
- Dependencies: product owner decisions on Damage, Storage, Protection, Broker Fee, Shared costs.
- Expected result: stage allocation matrix ready for developer.
- Definition of Done:
  - every listed cost has stage, allocation rule, and margin policy;
  - Shared is used only for non-allocable costs;
  - Damage rule approved or marked blocked.

## Discovery / Formula Validation

| Topic | Why discovery first | Sprint output |
| --- | --- | --- |
| Additional Route Pair balancing | NY <-> CA is implemented; every new route pair needs owner values. | Approved editable defaults per new route pair. |
| Item packaging price impact | Code calculates item packaging but may not include it in final price. | Decision: active price component or display-only. |
| Storage rounding/broker treatment | Excel and SmartQuote differ. | Approved policy. |
| FVP fixed fee | Excel per item vs SmartQuote once per order. | Confirm SmartQuote Formula Sprint rule remains. |
| Intra-zone distance source | Static matrix exists, but target may need API/reference. | MVP display decision and target discovery task. |

## Next Sprint / Backlog

| Task | Reason not in immediate sprint |
| --- | --- |
| Cost Breakdown Stage Economics Table implementation | Depends on approved formula outputs and allocation matrix. |
| Formula Trace full substituted values implementation | Depends on formula contracts and versioned output fields. |
| Additional Route Pair admin enhancements | MVP edit screen exists; bulk route management can wait. |
| Historical route balancing | Depends on clean closed-order/trip data. |
| Google Maps API integration | Depends on cost, latency, and address-quality decision. |
| Branch financial reporting | Depends on persisted stage revenue snapshots. |

## Sprint Overload Cut

If capacity is tight, exclude:

1. Cost Breakdown UI implementation.
2. Historical balancing.
3. Maps API.
4. Reporting screens.
5. Any non-P0 Variables/References UI polish.

Keep:

1. Baseline reconciliation.
2. Broker Fee/margin validation.
3. Utilization + Manager Fee formula validation for additional routes only.
4. Cost allocation matrix.

## Developer Handoff Criteria

A task is ready for development only when:

- formula is approved with example;
- input variables have source, unit, default, and override level;
- selected volume/weight behavior is defined;
- Formula Trace output is specified;
- regression test case exists;
- snapshot/versioning impact is known.

## Recommended Sprint Outcome

The realistic sprint outcome is Route Economics MVP implemented and regression-tested, plus a development-ready decision package for the remaining pricing changes. Implementation can start only for the parts that pass formula validation.
