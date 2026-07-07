# Route Economics Implementation Audit

## Status

Formula version: `route-pair-revenue-allocation-v1`.

Shadow candidate formula version: `route-pair-floor-protected-allocation-v2`.

Configuration version: `route-economics-seed-2026-07-06-v1`.

Activation mode: `SHADOW`.

V2 status: `SHADOW CANDIDATE -- NOT APPROVED FOR ACTIVE PRICING`.

Recommendation: keep `SHADOW`. V2 removes CA -> NY cost-floor warnings but increases CA -> NY customer-price impact; Product Owner approval is still required before any activation decision.

## Formula Audit

### Manager Fee

Result: passed.

- `$250` round-trip Interstate Manager Fee is included once in `Route Pair Operational Cost`.
- `$166` one-way Interstate Manager Fee is reserved for standalone one-way route pairs.
- Manager Fee is not added as a full fixed amount to each order.
- Manager Fee is not duplicated inside each Route Direction trip cost.
- Existing `$15 Local Stage Administration Fee` remains in Pickup and Delivery as `settings.managementFee`.

Implemented check:

```text
Route Pair Operational Cost =
Outbound Direction Trip Cost
+ Return Direction Trip Cost
+ Round-trip Interstate Manager Fee
```

### Margin

Result: passed with naming clarification.

Current `settings.marginRate` is markup, not gross-margin pricing.

```text
Markup = Cost x Rate
Route Pair Required Revenue = Route Pair Operational Cost + (Route Pair Operational Cost x marginRate)
```

It is not:

```text
Gross Margin Price = Cost / (1 - Rate)
```

No formula change was made. Formula Trace and documentation should call it `markup` or `route margin amount`, not gross margin.

### Planned Utilization

Result: passed.

- Utilization applies only to `calculatedCapacity` / payload.
- Utilization is not applied to trip cost.
- Utilization is not a hidden price multiplier.
- Current Interstate vehicle capacity fields are already calculated commercial capacity fields, not physical 1800 cu ft body volume.

Active Interstate vehicle:

| Vehicle | `volume` / `capacityCuFt` | `payload` / `maxWeightLb` | Semantics | Utilization application |
| --- | ---: | ---: | --- | --- |
| Penske 26 ft | 1650 cu ft | 8800 lb | calculated vehicle capacity after packing reserve | `plannedCommercialCapacity = 1650 x direction utilization`; `plannedPayload = 8800 x direction utilization` |

Other active vehicles are still used for pickup/delivery and vehicle fit, but Route Economics Interstate cost uses `settings.interstateVehicleName = Penske 26 ft`.

### Revenue Allocation

Result: passed.

Approved MVP shares:

```text
NY -> CA: 65%
CA -> NY: 35%
Total: 100%
```

Revenue Allocation distributes only:

```text
Route Pair Required Revenue
```

It does not distribute Pickup Revenue, Delivery Revenue, Broker Fee, or already allocated order revenue.

### Floor-Protected Allocation v2

Result: passed in shadow regression.

```text
Direction Cost Floor =
Direction Direct Operational Cost
+ Direction Allocated Shared Cost

Residual Revenue =
Route Pair Required Revenue - Route Pair Cost Floor

Direction Required Revenue v2 =
Direction Cost Floor + Residual Revenue x Direction Revenue Allocation
```

- Shared mandatory cost currently means the round-trip Interstate Manager Fee.
- Shared cost allocation method: `PLANNED_CAPACITY_SHARE`.
- Revenue allocation `65% / 35%` applies only to residual revenue.
- Route Pair Required Revenue still uses markup: `Route Pair Operational Cost x (1 + marginRate)`.
- Customer price remains production in `SHADOW`.

### Volume / Weight

Result: passed.

- Volume and weight models are calculated separately.
- Volume model uses planned commercial capacity in cu ft.
- Weight model uses planned payload in lb.
- Both models use the same Route Pair configuration version.
- Selected basis is chosen before Broker Fee by maximum pre-broker amount.
- The selected basis is used consistently for candidate Interstate revenue, display allocation, margin flow, Broker Fee, and Formula Trace.

## Route Matching Audit

Result: passed.

Rules:

- NY -> CA maps to Route Direction `ny-ca-outbound`.
- CA -> NY maps to Route Direction `ca-ny-return`.
- CA local route does not match Route Pair.
- NY local route does not match Route Pair.
- Unknown directions use previous pricing logic without Route Pair candidate.
- Inactive Route Pair does not match.
- Inactive Route Direction does not match.
- Ambiguous active Route Direction match fails validation.
- Origin and destination are directional and cannot silently swap.
- ZIP -> zone -> market mapping is deterministic for tested ZIPs.

Tested ZIP mapping:

| ZIP | Zone | Route Economics market |
| --- | --- | --- |
| 11211 | NY Area | NY |
| 11385 | NY Area | NY |
| 90021 | CA South | CA |
| 94601 | CA North | CA |
| 02108 | Boston | no Route Pair match |

## Shadow Mode Audit

Initial mode is `SHADOW`.

Behavior:

- customer price uses previous production pricing logic;
- candidate Route Economics price is calculated and stored in `routeEconomicsAudit`;
- client/broker-facing price is not changed until mode is switched to `ACTIVE`;
- `OFF` disables candidate calculation;
- `ACTIVE` uses candidate Route Economics price.

Shadow output fields:

```text
currentFormulaVersion
candidateFormulaVersion
currentPrice
candidatePrice
priceDelta
priceDeltaPercent
routePairId
routeDirectionId
plannedUtilization
revenueAllocation
selectedBasis
routePairOperationalCost
routePairRequiredRevenue
directionRequiredRevenue
warnings
```

## Immutable Snapshot Audit

Result: passed.

Regression test creates an estimate under config `v1`, changes utilization/allocation, creates a new result, and verifies:

- new quote uses new values;
- old frozen result keeps old values;
- old trace keeps original `routeEconomicsConfigVersion`;
- save operation bumps config version when route economics values change.

## Price Impact Thresholds

Thresholds are stored in `routeEconomics.priceImpactThresholds`, not in calculation constants.

Initial defaults:

| Level | Config value |
| --- | ---: |
| informational | `<= 10%` |
| review required | `> 10% and <= 20%` |
| high-impact review | `> 20%` |

## Financial Audit

Route Pair full-cycle check:

```text
Route Pair Operational Cost = 10009.96
Route Pair Required Revenue = 13012.94
Route Pair Margin Amount = 3002.99
Markup on operational cost = 30.0%
```

Result:

```text
13012.94 >= 10009.96 + 3002.99
```

Passed at route-pair level.

Direction floor check under v1:

- NY -> CA UAT cases: no direction cost-floor warnings.
- CA -> NY UAT cases: 10 direction cost-floor warnings.

Reason: the 35% return-direction revenue share keeps market price low, but the order-level Interstate revenue can fall below variable cost plus mandatory allocated costs for tested return orders.

Direction floor check under v2:

- NY -> CA UAT cases: no direction cost-floor warnings.
- CA -> NY UAT cases: no direction cost-floor warnings.
- Remaining warnings are price-impact thresholds, not cost-floor failures.

The warning is audit-only and does not block calculation.

## Benchmark Inputs

### Benchmark 1: Concrete Table / Mirror NY -> CA

Source: `CalculatorMockData`.

Route:

- pickup ZIP `11211` -> NY Area;
- delivery ZIP `90021` -> CA South;
- interstate distance `2800 mi`;
- pickup local distance `34.83 mi`;
- delivery local distance `31.09 mi`.

Items:

| Item | Dimensions | Weight | Qty | Flags | Protection | Storage |
| --- | --- | ---: | ---: | --- | --- | ---: |
| Concrete Table | 140 x 50 x 20 in | 500 lb | 1 | fragile, non-stackable, crated | FVP, declared value 1500 | 3 days |
| Vintage Mirror | 40 x 6 x 60 in | 45 lb | 1 | fragile | RV | 0 days |

Runtime:

- selected vehicle: Sprinter 488 cu ft for local stages;
- interstate vehicle: Penske 26 ft;
- marginRate: `30%` markup;
- Broker Fee: `4%` gross-up;
- fuel: SmartQuote runtime fuel;
- formula version: `route-pair-revenue-allocation-v1`;
- activation mode: `SHADOW`.

Result:

```text
Old production price: 1470
Route Economics candidate price: 1720
Delta: +250 / +17.0%
```

### Benchmark 2: Table NY -> CA

Route:

- pickup ZIP `11211` -> NY Area;
- delivery ZIP `90021` -> CA South;
- interstate distance `2800 mi`;
- pickup and delivery access: House, no COI/stairs/narrow/long carry.

Item:

| Item | Dimensions | Weight | Qty | Flags | Protection | Storage |
| --- | --- | ---: | ---: | --- | --- | ---: |
| Table | 140 x 50 x 20 in | 500 lb | 1 | none | RV | 0 days |

Runtime:

- selected basis: volume;
- selected local vehicle: Sprinter 488 cu ft;
- interstate vehicle: Penske 26 ft;
- crew: auto from item rules;
- marginRate: `30%` markup;
- Broker Fee: `4%` gross-up;
- fuel: SmartQuote runtime fuel.

Result:

```text
Old production price: 1140
Route Economics candidate price: 1320
Delta: +180 / +15.8%
```

### Benchmark 3: Provisional Excel 250 cu ft Control

This is not a SmartQuote runtime smoke test. It is a decision-package benchmark from the exported Excel workbook and remains `PROVISIONAL BASELINE`.

Input:

- route: NY Area -> CA South;
- amount: 250 cu ft;
- weight: 200 lb;
- pickup crew: 2;
- delivery crew: 2;
- interstate vehicle: Penske 26 ft equivalent;
- margin: 35%;
- Broker Fee: 4%;
- fuel: Excel cached vehicle values;
- protection/storage/access: none unless stated in the source workbook.

Result:

```text
Excel provisional final price: 2170
```

Do not compare this number directly to SmartQuote runtime shadow output without matching margin and fuel configuration.
