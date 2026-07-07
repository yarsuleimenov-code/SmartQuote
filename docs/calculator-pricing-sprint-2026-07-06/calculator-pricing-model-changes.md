# Calculator Pricing Model Changes

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. Formula examples in this document use the exported Excel values for decision support, not as final approval.

## Goal

Define the minimum formula changes needed to make order economics closer to actual company economics without copying Excel blindly or rewriting the calculator.

## Recommended Formula Model

### 1. Capacity Definitions

Add explicit capacity semantics:

```text
Physical Capacity = actual vehicle body capacity
Calculated Capacity = physical capacity after packing/stacking reserve
Planned Commercial Capacity = calculated capacity * planned utilization
```

Example:

```text
Physical Capacity = 1800 cu ft
Calculated Capacity = 1650 cu ft
Planned Utilization = 70%
Planned Commercial Capacity = 1650 * 70% = 1155 cu ft
```

Rule: do not apply planned utilization to physical capacity if calculated capacity already includes packing reserve.

### 2. Interstate Cost with Planned Utilization

Current Excel/SmartQuote pattern:

```text
Interstate Cost per order =
  Trip Vehicle Cost / Calculated Capacity * Order Amount
```

Recommended target:

```text
Interstate Cost per order =
  Trip Vehicle Cost / Planned Commercial Capacity * Order Amount
```

For volume:

```text
Interstate Vehicle Cost by volume =
  (Trip Maintenance + Trip Fuel + Trip Driver Cost)
  / (Calculated Capacity Cu Ft * Planned Utilization)
  * Order Effective Cu Ft
```

For weight:

```text
Interstate Vehicle Cost by weight =
  (Trip Maintenance + Trip Fuel + Trip Driver Cost)
  / (Payload Lb * Planned Payload Utilization)
  * Order Weight Lb
```

Selection rule:

- Keep current volume-vs-weight parallel calculation.
- Select the higher `priceExcludingBrokerFee` after all selected-basis costs are included.
- Formula Trace must show whether selected basis is volume or weight.

### 3. Utilization Example

Baseline workbook case:

- Interstate distance: `2800 mi`
- Order amount: `250 cu ft`
- Calculated 26 ft capacity: `1650 cu ft`
- Planned utilization: `70%`
- Current Excel Interstate Cost: `$703.96`

If the same trip cost is allocated over `1650 * 70% = 1155 cu ft`:

```text
Adjusted Interstate Cost before Manager Fee = 703.96 / 70% = 1005.66
```

This is not a small change on Interstate cost. On the full order example it can move final price materially. Product should approve this impact before implementation.

### 4. Interstate Manager Fee

Do not charge the full fee to each order.

Recommended entity: Route/Trip shared cost.

Formula:

```text
Manager Fee Allocation by volume =
  Route Manager Fee / (Calculated Capacity Cu Ft * Planned Utilization) * Order Effective Cu Ft

Manager Fee Allocation by weight =
  Route Manager Fee / (Payload Lb * Planned Utilization) * Order Weight Lb
```

Example:

```text
Round-trip Manager Fee = $250
Calculated capacity = 1650 cu ft
Planned utilization = 70%
Order amount = 250 cu ft

Manager Fee Allocation = 250 / (1650 * 0.70) * 250 = $54.11
```

Weight example:

```text
Payload = 8800 lb
Order weight = 200 lb
Manager Fee Allocation = 250 / (8800 * 0.70) * 200 = $8.12
```

Recommended selection: use the allocation from the selected volume/weight model, not a second independent max after final selection.

### 5. Margin and Broker Fee Order

Current safe order:

```text
1. Calculate operating costs.
2. Allocate shared costs.
3. Apply margin to marginable cost base.
4. Gross up for Broker Fee.
5. Add/round charges according to approved policy.
```

Broker gross-up:

```text
Final Before Rounding = Amount Before Broker Fee / (1 - Broker Fee Rate)
Broker Fee Amount = Final Before Rounding * Broker Fee Rate
```

Important: this formula already exists in Excel and SmartQuote. The task is to validate the base, not add a duplicate fee.

Open formula decision:

- Should Broker Fee itself be treated as marginable operational effort?
- Or is gross-up enough because it ensures the customer pays the fee?

Recommended MVP: keep gross-up, but show Broker Fee as a separate line in Formula Trace and validate target margin after fee.

### 6. Stage Margin and Revenue

Current Excel margin base:

```text
Stage Margin = (Pickup Cost + Delivery Cost + Interstate Cost) * Margin Rate
```

Recommended target for stage reporting:

```text
Stage Revenue = Stage Operational Cost + Stage Allocated Shared Cost + Stage Margin
```

Stage rows:

| Stage | Cost base | Margin | Revenue |
| --- | --- | --- | --- |
| Pickup | Pickup costs + allocated Damage if approved | Pickup cost base * margin rate | Cost + margin |
| Interstate | Interstate vehicle/driver/fuel + Manager Fee allocation | Interstate cost base * margin rate | Cost + margin |
| Delivery | Delivery costs | Delivery cost base * margin rate | Cost + margin |
| Shared | Only costs that cannot be allocated | Approved margin rule | Cost + margin or pass-through |

Recommended MVP: use one global margin rate until product approves stage-specific margin.

### 7. Route Pair Balancing Options

#### Option A: Planned Utilization Only

Each direction has its own utilization denominator.

Pros: simple.

Cons: low-demand return direction becomes more expensive, which contradicts the desired business behavior.

Status: not recommended as long-term model.

#### Option B: Route Pair blended economics

Route Pair stores total round-trip economics, and each direction receives a manual revenue share.

Formula:

```text
Round Trip Required Revenue =
  (Direction A Cost + Direction B Cost + Round Trip Shared Costs)
  * (1 + Target Margin Rate)

Direction Required Revenue =
  Round Trip Required Revenue * Direction Revenue Share

Direction Unit Rate =
  Direction Required Revenue / Direction Planned Commercial Capacity
```

Pros: matches business intent, simple for MVP, scalable to more branches.

Cons: requires product-approved direction shares.

Recommended MVP.

#### Option C: Historical load-based balancing

System calculates direction shares from actual booked/closed order history.

Pros: best long-term accuracy.

Cons: depends on clean historical data and route lifecycle data.

Status: P2 backlog.

### 8. Route Pair MVP Formula

Recommended MVP fields:

```text
RoutePair
  routePairId
  originMarket
  destinationMarket
  defaultVehicleType
  roundTripManagerFee
  oneWayManagerFee
  targetMarginRate
  active

RouteDirection
  directionId
  routePairId
  originZone
  destinationZone
  distanceMiles
  plannedVolumeUtilization
  plannedWeightUtilization
  directionRevenueShare
  manualPriceFactor
  active
```

MVP rule:

- If no route-specific values exist, use global defaults.
- Use manual `directionRevenueShare` first.
- Keep historical auto-calculation disabled.

### 9. Full Example: Baseline vs Utilization + Manager Fee

Input:

- `NY Area -> CA South`
- `250 cu ft`, `200 lb`
- 26 ft Interstate vehicle, `1650 cu ft`, `8800 lb`
- Planned utilization `70%`
- Round-trip Manager Fee `$250`
- Margin `35%`
- Broker Fee `4%`

| Metric | PROVISIONAL Excel baseline | With planned utilization + Manager Fee |
| --- | ---: | ---: |
| Pickup Cost | 459.16 | 459.16 |
| Delivery Cost | 340.00 | 340.00 |
| Interstate Cost | 703.96 | 1059.77 |
| Manager Fee allocation | 0.00 | 54.11 included in Interstate |
| Damage | 45.80 | 45.80 |
| Cost of Service | 1548.92 | 1904.73 |
| Margin | 526.09 | 650.63 |
| Price excl. Broker Fee | 2075.01 | 2555.36 |
| Grossed price before rounding | 2161.47 | 2661.83 |
| Final rounded price | 2170.00 | 2670.00 |

Risk: this example shows a large increase, not “a couple percent.” The formula may still be correct economically, but product must approve the impact or choose a softer rollout.

## Required Formula Trace Output

Route Economics v2 status: `SHADOW CANDIDATE -- NOT APPROVED FOR ACTIVE PRICING`.

For `route-pair-floor-protected-allocation-v2`, Formula Trace must consume calculation-engine output and show:

- production price, v1 candidate price, and v2 candidate price;
- direct direction operational cost;
- shared-cost allocation method;
- allocated shared cost;
- direction cost floor;
- route-pair cost floor;
- markup rate and required revenue;
- residual revenue;
- allocated residual revenue;
- direction required revenue v2;
- cost-floor delta.

Each calculated line must expose:

```text
Formula name
Formula version
Stage
Selected basis: volume / weight
Formula expression
Substituted values
Value source
Result
```

Example:

```text
Interstate Manager Fee Allocation =
Route Manager Fee / (Calculated Capacity * Planned Utilization) * Order Effective Volume
= 250 / (1650 * 0.70) * 250
= 54.11
Sources: RoutePair.managerFeeRoundTrip, Vehicle.calculatedCapacityCuFt, RouteDirection.plannedUtilization, Quote.effectiveVolume
```

## Regression Requirement

Any formula change must bump `formulaVersion` and preserve old estimate snapshots.
