# Calculator Product Decision Package

## Baseline Status

Excel is a `PROVISIONAL BASELINE` until one of these is true:

- the donor Google Sheet is obtained;
- the workbook owner confirms cached Excel values are current;
- blank references `Settings!B17:B29` and `Settings!B38:B47` are decoded.

All `Owner decision` fields are intentionally blank unless explicitly approved below. A task is not Ready for Development until the relevant owner decision is filled.

## Approved Route Economics MVP Defaults

Status: `APPROVED AS EDITABLE MVP DEFAULTS`.

| Decision | Approved value |
| --- | --- |
| Route Economics Model | Option B — Route Pair Revenue Allocation |
| NY -> CA Planned Utilization | 90% |
| CA -> NY Planned Utilization | 67% |
| NY -> CA Revenue Allocation | 65% |
| CA -> NY Revenue Allocation | 35% |
| Formula Version | `route-pair-revenue-allocation-v1` |
| Shadow Candidate Formula Version | `route-pair-floor-protected-allocation-v2` |
| v2 Status | `SHADOW CANDIDATE -- NOT APPROVED FOR ACTIVE PRICING` |
| Configuration Version | `route-economics-seed-2026-07-06-v1` |
| Initial Activation Mode | `SHADOW` |
| Shared Cost Allocation Method | `PLANNED_CAPACITY_SHARE` |

## Route Economics v2 Sensitivity Decision

Status: `READY FOR PRODUCT APPROVAL`.

This section is decision-ready, not approved.

| Field | Value |
| --- | --- |
| Recommended configuration | Balanced: NY -> CA utilization `90%`; CA -> NY utilization `70%`; NY -> CA residual allocation `75%`; CA -> NY residual allocation `25%` |
| Alternative configuration | Conservative price impact: NY -> CA utilization `95%`; CA -> NY utilization `75%`; NY -> CA residual allocation `75%`; CA -> NY residual allocation `25%` |
| Rejected configuration | Current v2 default: NY -> CA utilization `90%`; CA -> NY utilization `67%`; NY -> CA residual allocation `65%`; CA -> NY residual allocation `35%` |
| Reason | Recommended option removes high-impact warnings while changing only CA -> NY utilization from `67%` to `70%`; the conservative alternative has lower deltas but requires stronger operational proof. |
| Expected price impact | Recommended option: NY -> CA average `+11.1%`; CA -> NY average `+12.2%`; max `+15.2%`; high-impact warnings `0`; cost-floor warnings `0`. |
| Operational assumptions | NY -> CA planned sellable capacity remains `1485 cu ft`; CA -> NY increases to `1155 cu ft`; CA -> NY `70%` utilization requires validation against completed-trip data. |
| Owner decision |  |
| Decision date |  |
| Approved by |  |

## Decision 1: Margin Rate

### Decision

Choose active target margin: `30%` or `35%`.

### Current Excel behavior

`Settings!B15 = 35%`, applied to Pickup, Delivery, and Interstate operational costs.

### Current SmartQuote behavior

`settings.marginRate = 30%`.

### Options

- Use `30%`.
- Use `35%`.
- Use stage-specific margins later.

### Financial impact

Control order with Excel cached fuel:

| Margin | Final Price |
| --- | ---: |
| 30% | 2090 |
| 35% | 2170 |

### Recommended option

Use `35%` as PROVISIONAL BASELINE unless owner confirms SmartQuote `30%` was intentionally approved later.

### Risks

Changing margin alters all quotes and regression baselines.

### Owner decision


### Decision date


### Approved by


## Decision 2: Fuel Source

### Decision

Choose active fuel source for pricing.

### Current Excel behavior

Uses cached vehicle fuel values from `Vehicles`.

### Current SmartQuote behavior

Uses runtime `fuelPrices` plus surcharge and vehicle MPG.

### Options

- Excel cached fuel.
- SmartQuote runtime fuel.
- Governed fuel reference with versioning.

### Financial impact

Control order:

| Fuel source | Margin | Final Price |
| --- | ---: | ---: |
| Excel cached fuel | 35% | 2170 |
| SmartQuote runtime fuel | 30% | 2140 |
| SmartQuote runtime fuel | 35% | 2220 |

### Recommended option

Use governed runtime fuel as target, but freeze configuration version in snapshots.

### Risks

Runtime fuel can create baseline drift if not versioned.

### Owner decision


### Decision date


### Approved by


## Decision 3: Planned Utilization Default

### Decision

Choose default planned utilization.

### Current Excel behavior

No explicit planned utilization. Vehicle capacity may already include packing reserve.

### Current SmartQuote behavior

Active MVP default: Route Direction planned utilization is stored in `routeEconomics` references and applied by `route-pair-revenue-allocation-v1`.

Approved editable defaults:

- NY -> CA: `90%`.
- CA -> NY: `67%`.
- Global fallback: `75%`.

### Options

- No utilization.
- `70%`.
- `75%`.
- Route-specific only.

### Financial impact

Control order with Manager Fee included:

| Utilization | Final Price |
| --- | ---: |
| none, no Manager Fee | 2170 |
| 75% | 2570 |
| 70% | 2670 |

### Recommended option

Use editable Route Direction overrides for NY <-> CA and keep `75%` as editable fallback.

### Risks

Large price increase; must be validated by route.

### Owner decision

APPROVED AS EDITABLE MVP DEFAULTS.

### Decision date

2026-07-06

### Approved by

Product Owner

## Decision 4: Utilization Override Level

### Decision

Choose where utilization can be overridden.

### Current Excel behavior

No explicit override.

### Current SmartQuote behavior

Active MVP default: utilization override is supported at Route Direction level in `References -> Route Pairs`.

### Options

- Global only.
- Vehicle type.
- Route Pair.
- Route Direction.

### Financial impact

Direction-level override can materially change price by route and direction.

### Recommended option

Global fallback plus Route Direction override.

### Risks

Too many override levels create governance problems.

### Owner decision

APPROVED AS EDITABLE MVP DEFAULTS.

### Decision date

2026-07-06

### Approved by

Product Owner

## Decision 5: Route Pair Balancing Model

### Decision

Choose Route Economics model.

### Current Excel behavior

No Route Pair balancing.

### Current SmartQuote behavior

Active MVP default: `routeEconomicsMode = ROUTE_PAIR_REVENUE_ALLOCATION`.

Approved editable defaults:

- Route Pair: `NY ↔ CA`.
- NY -> CA revenue allocation: `65%`.
- CA -> NY revenue allocation: `35%`.

### Options

- Option A: Planned Utilization Only.
- Option B: Route Pair Revenue Allocation.

### Financial impact

Control example:

| Model | NY -> CA Final | CA -> NY Final |
| --- | ---: | ---: |
| Option A, 100% / 67% utilization | 2220 | 2730 |
| Option B, 65/35 revenue share | 2500 | 2240 |

### Recommended option

Option B for MVP.

### Risks

Manual shares require owner governance.

### Owner decision

APPROVED AS EDITABLE MVP DEFAULTS.

### Decision date

2026-07-06

### Approved by

Product Owner

## Decision 6: Interstate Manager Fee Allocation

### Decision

Define how `$250` round-trip and `$166` one-way Interstate Manager Fee are applied.

### Current Excel behavior

Missing.

### Current SmartQuote behavior

Active MVP default: Route Pair Manager Fee is stored in `routeEconomics` references and included once in Route Pair Operational Cost.

### Options

- Full fee per order.
- Proportional by selected volume/weight basis.
- Route Pair revenue allocation.

### Financial impact

For 250 cu ft order, 1650 cu ft capacity, 70% utilization:

```text
250 / (1650 * 0.70) * 250 = 54.11
```

Full fee per order would overcharge this case by `$195.89`.

### Recommended option

Include once in Route Pair required revenue under Option B. Do not add the full fee to each order or to each Route Direction.

### Risks

Double-counting with existing `$15 Management Fee`.

### Owner decision

APPROVED AS EDITABLE MVP DEFAULTS.

### Decision date

2026-07-06

### Approved by

Product Owner

## Decision 7: Damage Allocation

### Decision

Assign Damage / Repair cost to stage.

### Current Excel behavior

Damage is in Cost of Service outside stage costs.

### Current SmartQuote behavior

Damage is in service cost outside stage costs.

### Options

- 100% Pickup.
- Percentage split.
- Keep outside stages.

### Financial impact

Reporting-only if total price and margin base are unchanged. Price-impact if moved into a different margin base.

### Recommended option

100% Pickup for MVP reporting.

### Risks

May be disputed by Delivery branch for rare delivery-caused damage.

### Owner decision


### Decision date


### Approved by


## Decision 8: Item Packaging Price Impact

### Decision

Decide whether item-level packaging rates affect final price.

### Current Excel behavior

Fixed `$6.32` packaging per shipment in Pickup; item packaging price not active in baseline.

### Current SmartQuote behavior

Item packaging cost is calculated/displayed, but active final price inclusion is unclear.

### Options

- Display only.
- Price-impacting per item.
- Price-impacting only for selected packaging types.

### Financial impact

Potentially material for multi-item orders.

### Recommended option

Price-impacting per item when broker selects paid packaging.

### Risks

Requires clear customer-facing packaging policy.

### Owner decision


### Decision date


### Approved by


## Decision 9: Storage Margin and Broker Fee Treatment

### Decision

Choose whether storage is pass-through or marginable and whether Broker Fee applies.

### Current Excel behavior

Storage added after rounded brokered price.

### Current SmartQuote behavior

Storage included in additional charges before final rounding.

### Options

- Pass-through after rounding.
- Before gross-up, no margin.
- Before gross-up and marginable.

### Financial impact

For 250 cu ft, 5 days, storage `$41.67`:

| Treatment | Final Price |
| --- | ---: |
| Excel after rounding | 2211.67 |
| Before gross-up then rounding | 2210 |
| After gross-up before rounding | 2210 |

### Recommended option

Treat storage as a priced service before gross-up unless owner defines it as pass-through.

### Risks

Rounding differences and customer communication.

### Owner decision


### Decision date


### Approved by


## Decision 10: Storage Rounding Order

### Decision

Choose whether storage is included before or after final rounding.

### Current Excel behavior

After rounding.

### Current SmartQuote behavior

Before rounding.

### Options

- Round then add storage.
- Add storage then round.

### Financial impact

Can change final price by up to rounding increment plus cents display issue.

### Recommended option

Add storage before rounding if it is customer-priced service; after rounding if pass-through.

### Risks

Excel-style after-rounding can produce non-rounded final prices.

### Owner decision


### Decision date


### Approved by


## Decision 11: FVP Fixed Fee

### Decision

Apply FVP fixed fee per insured item or once per order.

### Current Excel behavior

Per insured item row.

### Current SmartQuote behavior

Once per order.

### Options

- Per item.
- Once per order.

### Financial impact

For 3 insured items, fixed fee difference is `$45` vs `$15`.

### Recommended option

Keep once per order if Formula Sprint FVP decision remains valid.

### Risks

Excel regression will differ for multi-item FVP scenarios.

### Owner decision


### Decision date


### Approved by


## Decision 12: Truck Unloading Half-Rate

### Decision

Confirm whether Delivery truck unloading uses half of Truck Loading rate.

### Current Excel behavior

`Truck Unloading = Truck Loading / 2`.

### Current SmartQuote behavior

Same.

### Options

- Keep half-rate.
- Use full rate.
- Use separate delivery unloading variable.

### Financial impact

Price impact on Delivery stage and margin.

### Recommended option

Keep as PROVISIONAL BASELINE, but create separate variable later.

### Risks

May be a legacy workbook shortcut, not business rule.

### Owner decision


### Decision date


### Approved by


## Decision 13: Intra-Zone Distance Source

### Decision

Choose MVP and target source for pickup/delivery local distance.

### Current Excel behavior

Uses `Zones` average intra-zone distances.

### Current SmartQuote behavior

Uses runtime `distanceMatrix`, but UI transparency is limited.

### Options

- Fixed zone averages.
- ZIP centroid matrix.
- Precomputed reference table.
- Google Maps API.

### Financial impact

Affects local mileage, fuel, depreciation, and driving labor.

### Recommended option

MVP: fixed matrix with source display. Target: precomputed ZIP centroid/reference before Google Maps API.

### Risks

Address-level API cost and latency.

### Owner decision


### Decision date


### Approved by


## Decision 14: Shared / Main Office Cost Policy

### Decision

Define which costs can go to Shared / Main Office.

### Current Excel behavior

No explicit Shared stage.

### Current SmartQuote behavior

No explicit Shared stage.

### Options

- No Shared costs in MVP.
- Shared only when impossible to allocate.
- Add fixed overhead allocation.

### Financial impact

Potentially material if overhead becomes price-impacting.

### Recommended option

Shared only when impossible to allocate. No fixed overhead allocation in MVP.

### Risks

Overhead allocation can obscure branch accountability.

### Owner decision


### Decision date


### Approved by
