# Route Economics UAT Cases

## Scope

Formula version: `route-pair-revenue-allocation-v1`.

Configuration version: `route-economics-seed-2026-07-06-v1`.

Activation mode during UAT: `SHADOW`.

All cases use current SmartQuote runtime fuel, current `30%` markup semantics, Broker Fee `4%`, and Penske 26 ft as the Interstate vehicle.

## UAT Summary

| Direction | Cases | Average Delta % | Max Delta % | Financial Warning Cases |
| --- | ---: | ---: | ---: | ---: |
| NY -> CA | 10 | 20.3% | 25.2% | 5 |
| CA -> NY | 10 | 3.1% | 3.7% | 10 |

Route Pair cycle:

```text
Route Pair Operational Cost = 10009.96
Route Pair Required Revenue = 13012.94
Route Pair Margin Amount = 3002.99
Markup on Route Pair Operational Cost = 30.0%
```

Recommendation: keep `SHADOW`. NY -> CA contains high-impact increases above 20%; CA -> NY contains direction cost-floor warnings in every tested case.

## UAT Cases

| Case | Direction | Cu ft | Weight | Selected basis | Old price | New price | Delta | Delta % | Interstate revenue | Result |
| ---- | --------- | ----: | -----: | -------------- | --------: | --------: | ----: | ------: | -----------------: | ------ |
| NY->CA-small-volume | NY -> CA | 25 | 80 | volume | 370 | 420 | 50 | 13.5% | 142.40 | review required |
| NY->CA-medium-volume | NY -> CA | 120 | 300 | volume | 1170 | 1400 | 230 | 19.7% | 683.51 | review required |
| NY->CA-large-volume | NY -> CA | 450 | 900 | volume | 3630 | 4500 | 870 | 24.0% | 2563.16 | high-impact review |
| NY->CA-very-large-volume | NY -> CA | 900 | 1600 | volume | 7100 | 8840 | 1740 | 24.5% | 5132.01 | high-impact review |
| NY->CA-heavy-small | NY -> CA | 40 | 1600 | weight | 3130 | 3710 | 580 | 18.5% | 1708.77 | review required |
| NY->CA-dense-boundary | NY -> CA | 140 | 1100 | weight | 2220 | 2620 | 400 | 18.0% | 1174.78 | review required |
| NY->CA-near-capacity | NY -> CA | 1500 | 3000 | volume | 11530 | 14430 | 2900 | 25.2% | 8549.55 | high-impact review |
| NY->CA-fragile-bulky | NY -> CA | 180 | 250 | volume | 2100 | 2570 | 470 | 22.4% | 1389.80 | high-impact review |
| NY->CA-storage | NY -> CA | 220 | 500 | volume | 1950 | 2380 | 430 | 22.1% | 1253.10 | high-impact review |
| NY->CA-fvp-priority | NY -> CA | 90 | 200 | volume | 1150 | 1320 | 170 | 14.8% | 518.33 | review required |
| CA->NY-small-volume | CA -> NY | 25 | 80 | volume | 370 | 380 | 10 | 2.7% | 103.00 | financial warning; informational |
| CA->NY-medium-volume | CA -> NY | 120 | 300 | volume | 1170 | 1200 | 30 | 2.6% | 494.39 | financial warning; informational |
| CA->NY-large-volume | CA -> NY | 450 | 900 | volume | 3630 | 3760 | 130 | 3.6% | 1853.95 | financial warning; informational |
| CA->NY-very-large-volume | CA -> NY | 900 | 1600 | volume | 7100 | 7360 | 260 | 3.7% | 3712.01 | financial warning; informational |
| CA->NY-heavy-small | CA -> NY | 40 | 1600 | weight | 3130 | 3220 | 90 | 2.9% | 1235.96 | financial warning; informational |
| CA->NY-dense-boundary | CA -> NY | 140 | 1100 | weight | 2220 | 2280 | 60 | 2.7% | 849.73 | financial warning; informational |
| CA->NY-near-capacity | CA -> NY | 1500 | 3000 | volume | 11530 | 11960 | 430 | 3.7% | 6183.94 | financial warning; informational |
| CA->NY-fragile-bulky | CA -> NY | 180 | 250 | volume | 2100 | 2170 | 70 | 3.3% | 1005.25 | financial warning; informational |
| CA->NY-storage | CA -> NY | 220 | 500 | volume | 1950 | 2020 | 70 | 3.6% | 906.37 | financial warning; informational |
| CA->NY-fvp-priority | CA -> NY | 90 | 200 | volume | 1150 | 1170 | 20 | 1.7% | 374.91 | financial warning; informational |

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
