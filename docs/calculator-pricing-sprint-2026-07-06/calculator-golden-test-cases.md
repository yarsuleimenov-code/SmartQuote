# Calculator Golden Test Cases

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. Expected values below are decision-package expected values, not approved production regression values, until owner decisions are filled.

Important limitation: the exported workbook contains cached formula outputs. `openpyxl` can read formulas and cached values but does not recalculate Excel/Google Sheets.

Tolerance:

- Currency totals before rounding: `+/- $1.00`.
- Final rounded price: exact nearest `$10` unless policy allows after-rounding pass-through.
- Selected basis: exact `volume` or `weight`.

## Shared Control Input

Unless a test says otherwise:

- Route: `NY Area -> CA South`.
- Pickup local distance: `34.83 mi`.
- Interstate distance: `2800 mi`.
- Delivery local distance: `31.4 mi`.
- Item: `12 x 12 x 3000 in`, qty `1`, weight `200 lb`.
- Volume: `250 cu ft`.
- Pickup crew: `2`.
- Delivery crew: `2`.
- Interstate crew: `1`.
- Pickup/Delivery vehicle: `Sprinter 488 cu ft`.
- Interstate vehicle: `Penske 26 ft`.
- Broker Fee: `4%`.
- Selected basis: `volume`.

## Baseline Configuration Tests

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-BL-01 | `provisional-excel-v1` | `excel-cached-35-margin` | 35% margin, Excel cached fuel | volume | Pickup 459.16; Interstate 703.96; Delivery 340.00; Damage 45.80 | 526.09 | 86.46 | 2170 |
| GT-BL-02 | `provisional-excel-v1` | `excel-cached-30-margin` | 30% margin, Excel cached fuel | volume | Pickup 459.16; Interstate 703.96; Delivery 340.00; Damage 45.80 | 450.94 | 83.33 | 2090 |
| GT-BL-03 | `smartquote-current-v1` | `smartquote-runtime-30-margin` | 30% margin, SmartQuote runtime fuel | volume | Pickup 461.23; Interstate 739.39; Delivery 341.24; Damage 45.80 | 547.99 reported residual | 85.43 | 2140 |
| GT-BL-04 | `smartquote-current-v1` | `smartquote-runtime-35-margin` | 35% margin, SmartQuote runtime fuel | volume | Pickup 461.23; Interstate 739.39; Delivery 341.24; Damage 45.80 | 628.29 reported residual | 88.64 | 2220 |

Note: SmartQuote `margin` is currently a residual after gross-up, not directly equal to Excel stage margin.

## Volume and Weight Selection Tests

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-VW-01 | `provisional-excel-v1` | `excel-cached-35-margin` | Volume-dominant control order | volume | Pickup 459.16; Interstate 703.96; Delivery 340.00; Damage 45.80 | 526.09 | 86.46 | 2170 |
| GT-VW-02 | `provisional-excel-v1` | `excel-cached-35-margin` | Weight-dominant order, 10 cu ft / 2000 lb | weight | Pickup 894.60; Interstate 1055.94; Delivery 769.51; Damage 86.00 | 952.02 | 156.59 | 3920 |

## Broker Fee Tests

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-BF-01 | `provisional-excel-v1` | `excel-cached-35-margin` | Broker Fee gross-up | volume | Pickup 459.16; Interstate 703.96; Delivery 340.00; Damage 45.80 | 526.09 | 86.46 | 2170 |
| GT-BF-02 | `provisional-excel-v1` | `excel-cached-35-margin` | No double Broker Fee | volume | same as GT-BF-01 | 526.09 | 86.46 only once | 2170 |
| GT-BF-03 | `provisional-excel-v1` | `excel-cached-35-margin` | Net revenue after Broker Fee payout | volume | same as GT-BF-01 | 526.09 | customer price before rounding 2161.47 * 4% = 86.46 | net before rounding 2075.01 |

Validation formulas:

```text
Grossed Price = Amount Before Broker Fee / (1 - Broker Fee Rate)
Broker Fee = Grossed Price * Broker Fee Rate
Net Revenue = Grossed Price - Broker Fee
```

## Storage Tests

Storage input: `250 cu ft * 5 days * 0.0333333333 = 41.67`.

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-ST-01 | `storage-policy-candidate-v1` | `storage-before-grossup` | Storage before gross-up and before rounding | volume | base stage costs unchanged; Storage 41.67 | 526.09 unless storage marginable | 88.20 | 2210 |
| GT-ST-02 | `storage-policy-candidate-v1` | `storage-after-grossup-before-rounding` | Storage after gross-up but before rounding | volume | base stage costs unchanged; Storage 41.67 | 526.09 | 86.46 | 2210 |
| GT-ST-03 | `provisional-excel-v1` | `storage-after-rounding` | Excel behavior: round then add storage | volume | base stage costs unchanged; Storage 41.67 | 526.09 | 86.46 | 2211.67 |
| GT-ST-04 | `storage-policy-candidate-v1` | `storage-marginable-before-grossup` | Storage treated as marginable service | volume | base stage costs + Storage 41.67 | 540.68 if margin applies to storage | 88.80 | 2230 |

GT-ST-04 is illustrative and must be recalculated in implementation if approved.

## Protection Tests

Declared value assumption: total declared value `$10,000`, FVP rate `2.5%`, fixed fee `$15`.

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-PR-01 | `provisional-excel-v1` | `fixed-fee-per-item` | One insured item | volume | base stage costs; Protection 265.00 | 526.09 | 97.50 | 2440 |
| GT-PR-02 | `provisional-excel-v1` | `fixed-fee-per-item` | Three insured items, per item fixed fee, total declared value 10000 | volume | base stage costs; Protection 295.00 | 526.09 | 98.75 | 2470 |
| GT-PR-03 | `smartquote-fvp-v1` | `fixed-fee-once-per-order` | Three insured items, fixed fee once, total declared value 10000 | volume | base stage costs; Protection 265.00 | 526.09 | 97.50 | 2440 |
| GT-PR-04 | `smartquote-fvp-v1` | `fixed-fee-once-per-order` | Verify once-per-order fixed fee not multiplied | volume | fixed fee exactly 15.00, not 45.00 | 526.09 | 97.50 | 2440 |

## Route Economics Tests

Implemented MVP formula version: `route-pair-revenue-allocation-v1`.

Shadow candidate formula version: `route-pair-floor-protected-allocation-v2`.

Configuration version: `route-economics-seed-2026-07-06-v1`.

Initial activation mode: `SHADOW`. Expected Final Price remains the old production price until activation mode is switched to `ACTIVE`; candidate price is stored in `routeEconomicsAudit`.

Approved editable defaults:

- NY -> CA: planned utilization `90%`, revenue allocation `65%`;
- CA -> NY: planned utilization `67%`, revenue allocation `35%`;
- fallback planned utilization: `75%`;
- round-trip Manager Fee: `$250`;
- one-way Manager Fee: `$166`.

| Test ID | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee / gross-up | Expected Final Price |
| --- | --- | --- | --- | ---: | --- | ---: |
| GT-RE-01 | NY -> CA configuration | volume | Planned Commercial Capacity `1485 cu ft` | embedded route margin once | trace includes `RE-005`; shadow candidate 1720 | 1470 for demo quote in SHADOW |
| GT-RE-02 | CA -> NY configuration | volume | Planned Commercial Capacity `1105.5 cu ft` | embedded route margin once | trace includes return direction; shadow candidate 1500 | old production price in SHADOW |
| GT-RE-03 | Revenue allocation validation | N/A | `0.65 + 0.35 = 1.00` | N/A | N/A | validation pass |
| GT-RE-04 | Invalid allocation `0.60 + 0.35` | N/A | N/A | N/A | N/A | validation error |
| GT-RE-05 | Invalid utilization `0`, negative, blank, >100% | N/A | N/A | N/A | N/A | validation error |
| GT-RE-06 | NY -> CA utilization changes from `90%` to `85%` | volume | Planned Commercial Capacity changes `1485 -> 1402.5` | frozen estimate unchanged | new quote recalculates unit revenue | old estimate remains 1720 |
| GT-RE-07 | Allocation changes from `65/35` to `60/40` | volume | Route Pair Required Revenue unchanged | route margin unchanged at pair level | direction shares update | validation pass |
| GT-RE-08 | Manager Fee applied once | volume | Route Pair Operational Cost = outbound trip + return trip + `$250` | embedded once | not duplicated in directions | validation pass |
| GT-RE-09 | Volume/weight consistency | selected max model | route economics measure = selected basis | margin/gross-up use selected basis | trace uses selected direction | validation pass |
| GT-RE-V2-01 | v2 reconciliation | selected max model | outbound required revenue + return required revenue = Route Pair Required Revenue | markup rate only | trace includes `RE-V2-*` rows | validation pass |
| GT-RE-V2-02 | v2 cost-floor protection | selected max model | Direction Required Revenue v2 >= Direction Cost Floor | residual revenue only | no customer-facing candidate output | production price unchanged |
| GT-RE-V2-03 | v2 residual allocation | selected max model | `65% / 35%` applies only to residual revenue | cost floor excluded from share split | v1 output unchanged | validation pass |
| GT-RE-V2-04 | v2 invalid residual | selected max model | negative residual creates financial validation error | no v2 price used | production price unchanged | validation pass |

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-RT-01 | `route-option-a-v1` | `utilization-70` | Option A, utilization 70%, Manager Fee allocated | volume | Pickup 459.16; Interstate 1059.77; Delivery 340.00; Damage 45.80 | 650.63 | 106.47 | 2670 |
| GT-RT-02 | `route-option-a-v1` | `utilization-75` | Option A, utilization 75%, Manager Fee allocated | volume | Pickup 459.16; Interstate 989.12; Delivery 340.00; Damage 45.80 | 625.90 | 102.50 | 2570 |
| GT-RT-03 | `route-option-a-v1` | `route-override-100` | Route override utilization 100%, Manager Fee allocated | volume | Pickup 459.16; Interstate 741.84; Delivery 340.00; Damage 45.80 | 539.35 | 88.59 | 2220 |
| GT-RT-04 | `provisional-excel-v1` | `no-utilization-no-manager-fee` | Utilization absent, no Manager Fee | volume | Pickup 459.16; Interstate 703.96; Delivery 340.00; Damage 45.80 | 526.09 | 86.46 | 2170 |
| GT-RT-05 | `route-validation-v1` | `utilization-0` | Utilization 0% | N/A | N/A | N/A | N/A | validation error |
| GT-RT-06 | `route-validation-v1` | `utilization-over-100` | Utilization >100% | N/A | N/A | N/A | N/A | validation error unless overbooking approved |
| GT-RT-07 | `route-option-b-v1` | `shares-65-35` | Option B NY -> CA, revenue share 65% | volume | Pickup 459.16; Interstate revenue 1268.69; Delivery 340.00; Damage 45.80 | Pickup+Delivery margin 279.71; route margin embedded | 99.72 | 2500 |
| GT-RT-08 | `route-option-b-v1` | `shares-65-35` | Option B CA -> NY, revenue share 35% | volume | Pickup 459.16; Interstate revenue 1019.61; Delivery 340.00; Damage 45.80 | Pickup+Delivery margin 279.71; route margin embedded | 89.34 | 2240 |
| GT-RT-09 | `route-validation-v1` | `shares-not-100` | Direction shares do not equal 100% | N/A | N/A | N/A | N/A | validation error |
| GT-RT-10 | `route-one-way-v1` | `one-way-manager-fee-166` | One-way route, Option A, 70% utilization | volume | Pickup 459.16; Interstate 1041.58; Delivery 340.00; Damage 45.80 | 644.26 | 105.45 | 2640 |
| GT-RT-11 | `route-round-trip-v1` | `round-trip-manager-fee-250` | Round-trip route, Option A, 70% utilization | volume | Pickup 459.16; Interstate 1059.77; Delivery 340.00; Damage 45.80 | 650.63 | 106.47 | 2670 |
| GT-RT-12 | `route-validation-v1` | `manager-fee-not-full-per-order` | Manager Fee not charged fully per order | volume | allocation 54.11 at 70%, not 250.00 | included in GT-RT-01 | included in GT-RT-01 | 2670 |

## Item Packaging Tests

| Test ID | Formula version | Configuration version | Scenario | Expected selected basis | Expected stage costs | Expected margin | Expected Broker Fee | Expected Final Price |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| GT-PKG-01 | `packaging-policy-v1` | `display-only` | Item packaging display only | volume | base stage costs only; packaging per shipment 6.32 | 526.09 | 86.46 | 2170 |
| GT-PKG-02 | `packaging-policy-v1` | `price-impacting` | Three Blanket Wrap items at `$8` each | volume | Pickup 483.16; Interstate 703.96; Delivery 340.00; Damage 45.80 | 534.49 | 87.81 | 2200 |

## Validation Checklist

- Selected basis is consistent across stage cost, margin, Broker Fee, Manager Fee, and Formula Trace.
- Broker Fee is gross-up and appears once.
- Net revenue after Broker Fee equals amount before Broker Fee.
- Storage policy is explicit.
- Protection fixed fee count is explicit.
- Utilization applies once to calculated capacity.
- Direction shares total 100%.
- Manager Fee is allocated, not charged fully per order.
- Existing estimates remain frozen under their original formula version.
