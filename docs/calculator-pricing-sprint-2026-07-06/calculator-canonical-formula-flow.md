# Calculator Canonical Formula Flow

## Baseline Status

Excel is a `PROVISIONAL BASELINE` until the donor Google Sheet is obtained, cached values are confirmed by the workbook owner, or blank references `Settings!B17:B29` and `Settings!B38:B47` are decoded.

This flow is a decision package. Route Economics Option B is approved for MVP as editable defaults; other financial decisions remain pending unless explicitly marked approved.

## Flow Summary

Implemented MVP route option: Option B, Route Pair Revenue Allocation.

Status: `APPROVED AS EDITABLE MVP DEFAULTS`.

Active versions:

- `formulaVersion`: `route-pair-revenue-allocation-v1`;
- `routeEconomicsConfigVersion`: `route-economics-seed-2026-07-06-v1`;
- `routeEconomicsMode`: `ROUTE_PAIR_REVENUE_ALLOCATION`.
- `routeEconomicsActivationMode`: `SHADOW`.

Approved editable Route Pair defaults:

| Route Direction | Planned Utilization | Revenue Allocation |
| --- | ---: | ---: |
| NY -> CA | 90% | 65% |
| CA -> NY | 67% | 35% |

Launch rule:

- `OFF`: use previous production pricing logic only.
- `SHADOW`: calculate previous production price and Route Economics candidate price; customer price remains previous production price.
- `ACTIVE`: use Route Economics candidate price as customer price.

Price-impact steps:

- margin rate;
- fuel source;
- planned utilization;
- Interstate Manager Fee;
- Route Pair allocation;
- storage treatment;
- protection fixed-fee policy;
- item packaging price policy;
- Broker Fee gross-up base.

Reporting-only steps:

- stage allocation if final price is unchanged;
- stage revenue persistence if it stores already calculated values;
- Formula Trace display.

## Canonical Calculation Steps

| Step | Inputs | Formula | Source | Unit | Result | Next step |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Input normalization | ZIPs, item dimensions, qty, weight, protection, storage, access, route options | Normalize empty values, map ZIPs to zones, calculate item volume and effective volume | Quote input, ZIP map, item rules | mixed | normalized quote | Volume and Weight models |
| 2. Volume model | effective volume, vehicle capacity, route distance, stage variables | Run full cost model using cu ft as order amount | Quote items, Vehicles, Settings, Labor, Zones | cu ft, USD | volume model result | Pickup/Delivery/Interstate costs |
| 3. Weight model | total weight, payload, route distance, stage variables | Run full cost model using lb as order amount | Quote items, Vehicles, Settings, Labor, Zones | lb, USD | weight model result | Pickup/Delivery/Interstate costs |
| 4. Pickup operational cost | local pickup miles, pickup vehicle, crew, loading time, dispatch, $15 management, handling, packaging | `mileage + labor + driving labor + dispatch + existing management + warehouse handling + truck loading + packaging per shipment` | Excel/SmartQuote formulas, Settings, Labor, Vehicles | USD | pickup operational cost | Stage allocation |
| 5. Delivery operational cost | local delivery miles, delivery vehicle, crew, unloading time, dispatch, $15 management, handling | `mileage + labor + driving labor + dispatch + existing management + warehouse handling + truck unloading` | Excel/SmartQuote formulas, Settings, Labor, Vehicles | USD | delivery operational cost | Stage allocation |
| 6. Interstate trip cost | interstate miles, interstate vehicle, fuel, maintenance, driver cost, order amount | `maintenance + fuel + driver allocation` | Vehicles, Labor, fuel source decision, Zones | USD | base interstate cost | Planned utilization |
| 7. Planned utilization | calculated capacity, payload, utilization rate, base interstate trip cost, order amount | Option B MVP: `planned commercial capacity = calculated vehicle capacity * direction planned utilization` | Vehicle reference, Route Direction, Product Decision Package | %, cu ft, lb, USD | planned commercial capacity | Manager Fee / Route Pair |
| 8. Interstate Manager Fee allocation | round-trip fee, one-way fee, selected basis, planned capacity | Option B MVP: include Manager Fee once in Route Pair Operational Cost; show order-level share for trace only | Route Pair / Route Direction reference | USD | route pair cost and display allocation | Route economics |
| 9. Route Pair balancing | round-trip costs, direction planned capacities, direction revenue shares | Option B MVP: `direction required revenue = route pair required revenue * direction share`; manual price factor inactive | Route Pair reference | USD | direction route revenue | Stage allocation |
| 10. Stage cost allocation | all cost components | Assign each component to Pickup, Interstate, Delivery, or Shared by allocation matrix | Cost Allocation Matrix | USD | stage cost base | Stage margin |
| 11. Stage margin | stage cost base, margin rate or stage margin rate | `stage margin = marginable stage cost * margin rate` unless route-pair revenue already includes route margin | Product decision, Settings | USD | stage margin | Additional charges |
| 12. Protection / additional charges | protection value/rate/fixed fee, storage, access, item packaging, tolls, parking | Apply approved cost policy: marginable, pass-through, stage allocated, or shared | Settings, quote input, Product decisions | USD | additional charge totals | Model selection |
| 13. Volume-vs-weight model selection | volume model price before broker, weight model price before broker | `selected model = max(volume amount before broker, weight amount before broker)` | Canonical formula | USD | selected basis and selected pre-broker amount | Broker gross-up |
| 14. Broker Fee gross-up | selected amount before broker, broker fee rate | `grossed price = amount before broker / (1 - broker fee rate)` | Settings / Product decision | USD | price before rounding and broker fee amount | Rounding |
| 15. Rounding | grossed price, storage treatment, rounding increment | Approved policy: round before or after storage and additional charges | Product decision | USD | rounded customer price | Final price |
| 16. Final Price | rounded price, any pass-through after rounding | `final price = rounded customer price + approved after-rounding pass-throughs` | Product decision | USD | final price | Snapshot |
| 17. Snapshot and formula version | final result, formulas, variables, references, decision versions | Store result, selected basis, formulas, variable sources, config versions | Pricing engine contract | JSON / version id | immutable estimate snapshot | Reporting and audit |

## Route Economics Option A: Planned Utilization Only

### Formula

Each direction is priced independently:

```text
Planned Commercial Capacity = Calculated Capacity * Direction Planned Utilization

Interstate Cost per Order =
  Direction Trip Cost / Planned Commercial Capacity * Order Amount

Manager Fee Allocation =
  Direction Manager Fee / Planned Commercial Capacity * Order Amount
```

Customer price direction formula:

```text
Price Before Broker =
  Pickup Cost
+ Delivery Cost
+ Utilization-adjusted Interstate Cost
+ Manager Fee Allocation
+ Damage / Protection / Additional Charges per policy
+ Stage Margin
```

### Example: NY -> CA and CA -> NY

Assumptions:

- order amount: `250 cu ft`;
- calculated capacity: `1650 cu ft`;
- baseline interstate cost for 250 cu ft at 100% denominator: `$703.96`;
- Manager Fee: `$250`;
- margin: `35%`;
- Broker Fee: `4%`;
- pickup cost: `$459.16`;
- delivery cost: `$340.00`;
- damage: `$45.80`.

| Direction | Utilization | Interstate cost incl. Manager Fee | Margin | Broker Fee | Final Price |
| --- | ---: | ---: | ---: | ---: | ---: |
| NY -> CA | 100% | 741.84 | 539.35 | 88.59 | 2220 |
| CA -> NY | 67% | 1107.22 | 667.23 | 109.14 | 2730 |

### Advantages

- Simple formula.
- Low data requirement.
- Easy to trace.

### Risks

- Low-demand direction becomes more expensive.
- Contradicts meeting intent where return direction may need to be cheaper.
- Does not optimize round-trip profitability.

### Data Requirements

- Direction utilization.
- Direction distance.
- Vehicle calculated capacity/payload.
- Direction fee or route fee.

### Margin Impact

Protects margin per direction, but may make weak direction uncompetitive.

### Complexity

M.

## Route Economics Option B: Route Pair Revenue Allocation

Status: implemented for MVP as `route-pair-revenue-allocation-v1`.

### Formula

First calculate the required revenue for the whole route pair:

```text
Route Pair Cost =
  Direction A Trip Cost
+ Direction B Trip Cost
+ Route Pair Manager Fee

Route Pair Required Revenue =
  Route Pair Cost * (1 + Target Margin Rate)

Direction Required Revenue =
  Route Pair Required Revenue * Direction Revenue Share

Direction Unit Revenue =
  Direction Required Revenue / Direction Planned Commercial Capacity

Order Interstate Revenue =
  Direction Unit Revenue * Order Amount
```

Active NY <-> CA MVP defaults:

```text
NY -> CA:
Planned Commercial Capacity = 1650 cu ft * 0.90 = 1485 cu ft
Direction Required Revenue = Route Pair Required Revenue * 0.65

CA -> NY:
Planned Commercial Capacity = 1650 cu ft * 0.67 = 1105.5 cu ft
Direction Required Revenue = Route Pair Required Revenue * 0.35
```

Customer price direction formula:

```text
Price Before Broker =
  Pickup Cost + Pickup Margin
+ Delivery Cost + Delivery Margin
+ Order Interstate Revenue
+ Damage / Protection / Additional Charges per policy
```

### Example: NY -> CA and CA -> NY

Runtime smoke-test assumptions:

- NY -> CA planned utilization: `90%`;
- CA -> NY planned utilization: `67%`;
- direction revenue shares: `65% / 35%`;
- round-trip Manager Fee: `$250`;
- active SmartQuote runtime fuel and current `30%` margin;
- selected basis: `volume`;
- Broker Fee: `4%`.

| Direction | Planned capacity | Revenue share | Interstate revenue | Final Price |
| --- | ---: | ---: | ---: | ---: |
| NY -> CA | 1485 cu ft | 65% | 751.86 | 1720 |
| CA -> NY | 1105.5 cu ft | 35% | 543.82 | 1500 |

### Advantages

- Matches the business intent: strong direction can carry more route-pair economics while weaker return direction can stay cheaper.
- Keeps route-pair profitability visible.
- Scales better when more branches and route pairs are added.

### Risks

- Manual revenue shares can be wrong.
- Requires owner approval for each route pair.
- More complex Formula Trace.

### Data Requirements

- Route Pair definition.
- Both Route Directions.
- Direction planned capacities.
- Direction revenue shares that total 100%.
- Round-trip vs one-way fee.

### Margin Impact

Protects target margin at the route-pair level, not necessarily at each direction level.

### Complexity

L.

## MVP Recommendation

Use Option B for MVP.

Reason:

- Option A is simpler but produces the wrong directional incentive.
- Option B directly addresses the meeting problem: round-trip economics and direction-level price balancing.

## Shadow Candidate: Floor-Protected Allocation v2

Status: `SHADOW CANDIDATE -- NOT APPROVED FOR ACTIVE PRICING`.

Formula version: `route-pair-floor-protected-allocation-v2`.

This version keeps production pricing and `route-pair-revenue-allocation-v1` unchanged. In `SHADOW`, SmartQuote now calculates production, v1, and v2 prices for audit comparison.

```text
Direction Direct Operational Cost =
Fuel
+ Vehicle Maintenance / Depreciation
+ Interstate Driver Cost
+ Direction-Specific Mandatory Costs

Direction Planned Capacity Share =
Direction Planned Commercial Capacity / Total Route Pair Planned Commercial Capacity

Direction Allocated Shared Cost =
Route Pair Mandatory Shared Cost * Direction Planned Capacity Share

Direction Cost Floor =
Direction Direct Operational Cost + Direction Allocated Shared Cost

Route Pair Required Revenue =
Route Pair Operational Cost * (1 + Markup Rate)

Residual Revenue =
Route Pair Required Revenue - Route Pair Cost Floor

Direction Required Revenue v2 =
Direction Cost Floor + (Residual Revenue * Direction Revenue Allocation)
```

Validation:

- `Residual Revenue` must be `>= 0`; otherwise v2 returns a financial validation error and customer price remains production.
- Direction required revenues must reconcile to Route Pair Required Revenue within `$0.01`.
- `Direction Required Revenue v2 >= Direction Cost Floor`.

Separation of variables:

- Planned utilization defines planned commercial capacity only.
- Shared-cost allocation uses `sharedCostAllocationMethod = PLANNED_CAPACITY_SHARE`.
- Revenue allocation applies only to residual revenue.
- No direction price factor is applied in this mode.
- The approved defaults remain editable references, not code constants.

## Non-Duplication Proof

### Planned Utilization

Purpose:

- estimates the commercially sellable capacity of a direction.

It affects:

- cost allocation denominator in Option A;
- planned direction capacity in Option B.

It should not be used as a manual price discount.

### Direction Revenue Share

Purpose:

- allocates required route-pair revenue between two directions.

It affects:

- only Option B route-pair revenue allocation.

It should not be used in Option A.

### Manual Price Factor

Purpose:

- temporary explicit override when owner wants to tune a direction price outside the formula.

It affects:

- final direction unit revenue after formula calculation, only when enabled.

It should not be active together with direction revenue share unless the formula labels it as an override.

## Mutually Exclusive Parameters

| Parameter | Option A | Option B | Rule |
| --- | --- | --- | --- |
| Planned utilization | Active | Active for planned capacity, not direct direction pricing | Not duplicate. |
| Direction revenue share | Inactive | Active | Mutually exclusive with Option A. |
| Manual price factor | Optional override | Optional override | Use only when `manualOverrideActive = true`; trace separately. |
| Direction-only utilization price factor | Active | Inactive | Do not combine with Route Pair revenue share. |

## Validation Rules

- Utilization must be greater than `0%` and less than or equal to `100%` unless product explicitly approves overbooking.
- Direction revenue shares must total `100%`.
- If Route Pair is round-trip, Manager Fee must be allocated once across the pair.
- If route is one-way, use one-way fee and do not allocate return direction economics.
- Formula Trace must show selected route option: `Option A` or `Option B`.
