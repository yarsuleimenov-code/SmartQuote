# Route Economics UAT Cases

## Scope

Formula version: `route-pair-revenue-allocation-v1`.

Shadow candidate formula version: `route-pair-floor-protected-allocation-v2`.

Configuration version: `route-economics-seed-2026-07-06-v1`.

Activation mode during UAT: `SHADOW`.

All cases use current SmartQuote runtime fuel, current `30%` markup semantics, Broker Fee `4%`, and Penske 26 ft as the Interstate vehicle.

## UAT Summary

| Metric | Production | Route Economics v1 | Floor-Protected v2 |
| --- | ---: | ---: | ---: |
| NY -> CA average delta | 0.0% | 19.7% | 9.2% |
| CA -> NY average delta | 0.0% | 2.8% | 17.3% |
| Maximum delta | 0.0% | 25.1% | 21.9% |
| Cost-floor warnings | 0 | 10 | 0 |
| High-impact warnings | 0 | 5 | 3 |
| Route Pair Operational Cost | N/A | 10009.96 | 10009.96 |
| Route Pair Required Revenue | N/A | 13012.94 | 13012.94 |
| Reconciled Route Pair markup | N/A | 3002.99 / 30.0% | 3002.99 / 30.0% |

Route Pair cycle:

```text
Route Pair Operational Cost = 10009.96
Route Pair Required Revenue = 13012.94
Route Pair Margin Amount = 3002.99
Markup on Route Pair Operational Cost = 30.0%
```

Recommendation: keep `SHADOW`. V2 removes the CA -> NY cost-floor warnings, but it shifts price impact to CA -> NY and still has 3 high-impact cases.

## UAT Cases

| Case | Direction | Cu ft | Weight | Selected basis | Production | v1 price | v2 price | v2 Delta | v2 Delta % | v2 Interstate revenue | v2 Result |
| ---- | --------- | ----: | -----: | -------------- | ---------: | -------: | -------: | -------: | ---------: | -------------------: | --------- |
| NY->CA-small-volume | NY -> CA | 25 | 80 | volume | 480 | 520 | 500 | 20 | 4.2% | 117.43 | informational |
| NY->CA-medium-volume | NY -> CA | 120 | 300 | volume | 1170 | 1400 | 1280 | 110 | 9.4% | 563.66 | informational |
| NY->CA-large-volume | NY -> CA | 450 | 900 | volume | 3630 | 4500 | 4030 | 400 | 11.0% | 2113.71 | review required |
| NY->CA-very-large-volume | NY -> CA | 900 | 1600 | volume | 7100 | 8830 | 7900 | 800 | 11.3% | 4227.41 | review required |
| NY->CA-heavy-small | NY -> CA | 40 | 1600 | weight | 3130 | 3710 | 3400 | 270 | 8.6% | 1409.14 | informational |
| NY->CA-dense-boundary | NY -> CA | 140 | 1100 | weight | 2220 | 2620 | 2410 | 190 | 8.6% | 968.78 | informational |
| NY->CA-near-capacity | NY -> CA | 1500 | 3000 | volume | 11530 | 14420 | 12860 | 1330 | 11.5% | 7045.69 | review required |
| NY->CA-fragile-bulky | NY -> CA | 180 | 250 | volume | 2100 | 2570 | 2310 | 210 | 10.0% | 1146.10 | informational |
| NY->CA-storage | NY -> CA | 220 | 500 | volume | 1950 | 2380 | 2150 | 200 | 10.3% | 1033.37 | review required |
| NY->CA-fvp-priority | NY -> CA | 90 | 200 | volume | 1140 | 1310 | 1220 | 80 | 7.0% | 422.74 | informational |
| CA->NY-small-volume | CA -> NY | 25 | 80 | volume | 480 | 480 | 520 | 40 | 8.3% | 136.54 | informational |
| CA->NY-medium-volume | CA -> NY | 120 | 300 | volume | 1170 | 1200 | 1370 | 200 | 17.1% | 655.38 | review required |
| CA->NY-large-volume | CA -> NY | 450 | 900 | volume | 3630 | 3760 | 4390 | 760 | 20.9% | 2457.68 | high-impact review |
| CA->NY-very-large-volume | CA -> NY | 900 | 1600 | volume | 7100 | 7350 | 8610 | 1510 | 21.3% | 4915.37 | high-impact review |
| CA->NY-heavy-small | CA -> NY | 40 | 1600 | weight | 3130 | 3220 | 3640 | 510 | 16.3% | 1638.46 | review required |
| CA->NY-dense-boundary | CA -> NY | 140 | 1100 | weight | 2220 | 2280 | 2570 | 350 | 15.8% | 1126.44 | review required |
| CA->NY-near-capacity | CA -> NY | 1500 | 3000 | volume | 11530 | 11950 | 14050 | 2520 | 21.9% | 8192.28 | high-impact review |
| CA->NY-fragile-bulky | CA -> NY | 180 | 250 | volume | 2100 | 2170 | 2510 | 410 | 19.5% | 1332.61 | review required |
| CA->NY-storage | CA -> NY | 220 | 500 | volume | 1950 | 2020 | 2320 | 370 | 19.0% | 1201.53 | review required |
| CA->NY-fvp-priority | CA -> NY | 90 | 200 | volume | 1140 | 1170 | 1290 | 150 | 13.2% | 491.54 | review required |

## Remaining v2 Financial Warnings

No v2 cost-floor warnings remain. Remaining warnings are price-impact threshold warnings:

- high-impact review: `CA->NY-large-volume`, `CA->NY-very-large-volume`, `CA->NY-near-capacity`;
- review required: `NY->CA-large-volume`, `NY->CA-very-large-volume`, `NY->CA-near-capacity`, `NY->CA-storage`, `CA->NY-medium-volume`, `CA->NY-heavy-small`, `CA->NY-dense-boundary`, `CA->NY-fragile-bulky`, `CA->NY-storage`, `CA->NY-fvp-priority`.

| Case ID | Direction | Selected basis | Direction candidate revenue v2 | Direction cost floor | Cost-floor delta | Cause |
| --- | --- | --- | ---: | ---: | ---: | --- |
| NY->CA-large-volume | NY -> CA | volume | 6975.23 | 5023.29 | 1951.94 | Price delta above 10% review threshold |
| NY->CA-very-large-volume | NY -> CA | volume | 6975.23 | 5023.29 | 1951.94 | Price delta above 10% review threshold |
| NY->CA-near-capacity | NY -> CA | volume | 6975.23 | 5023.29 | 1951.94 | Price delta above 10% review threshold |
| NY->CA-storage | NY -> CA | volume | 6975.23 | 5023.29 | 1951.94 | Price delta above 10% review threshold |
| CA->NY-medium-volume | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 10% review threshold |
| CA->NY-large-volume | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 20% high-impact threshold |
| CA->NY-very-large-volume | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 20% high-impact threshold |
| CA->NY-heavy-small | CA -> NY | weight | 6037.71 | 4986.67 | 1051.05 | Price delta above 10% review threshold |
| CA->NY-dense-boundary | CA -> NY | weight | 6037.71 | 4986.67 | 1051.05 | Price delta above 10% review threshold |
| CA->NY-near-capacity | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 20% high-impact threshold |
| CA->NY-fragile-bulky | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 10% review threshold |
| CA->NY-storage | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 10% review threshold |
| CA->NY-fvp-priority | CA -> NY | volume | 6037.71 | 4986.67 | 1051.05 | Price delta above 10% review threshold |

## Case Input Pattern

Base route ZIPs:

- NY -> CA: pickup `11211`, delivery `90021`.
- CA -> NY: pickup `90021`, delivery `11211`.

Base access:

- pickup: House, no COI, no stairs, elevator available, no long carry;
- delivery: House, no COI, no stairs, elevator available, no long carry.

Special case modifiers:

- `fragile-bulky`: fragile and non-stackable flags enabled.
- `storage`: storage days = 5.
- `fvp-priority`: FVP declared value = 4000 and priority date enabled.

## UAT Acceptance Notes

- NY -> CA should be reviewed by Sales/Product because 5 of 10 cases are above the 20% high-impact threshold.
- CA -> NY should be reviewed by Finance because the 35% allocation creates cost-floor warnings even though customer price deltas are small.
- No case should be customer-facing until Product Owner decides whether to switch activation from `SHADOW` to `ACTIVE`.
