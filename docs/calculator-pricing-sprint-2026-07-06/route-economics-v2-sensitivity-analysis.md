# Route Economics v2 Sensitivity Analysis

## Status

Formula analyzed: `route-pair-floor-protected-allocation-v2`.

Activation mode: `SHADOW`.

Production pricing, v1, v2 formula logic, markup rate, fuel, Broker Fee, Pickup, Delivery, storage, FVP, and packaging policies were not changed.

Machine-readable output: `outputs/route_economics_sensitivity/scenario_results.json`.

## Tested Matrix

Revenue allocation scenarios:

| Scenario | NY -> CA residual allocation | CA -> NY residual allocation |
| --- | ---: | ---: |
| RA-01 | 65% | 35% |
| RA-02 | 68% | 32% |
| RA-03 | 70% | 30% |
| RA-04 | 72% | 28% |
| RA-05 | 75% | 25% |

Utilization scenarios:

| Direction | Tested values |
| --- | --- |
| NY -> CA | 90%, 95% |
| CA -> NY | 67%, 70%, 75% |

Total scenarios: `5 x 2 x 3 = 30`.

UAT cases reused: 20 cases from `route-economics-uat-cases.md`.

## Financial Rule Check

All scenarios preserve:

- `Cost-floor warnings = 0`;
- `Direction Required Revenue >= Direction Cost Floor`;
- direction required revenues reconcile to Route Pair Required Revenue within `$0.01`;
- Route Pair Operational Cost = `$10,009.96`;
- Route Pair Required Revenue = `$13,012.94`;
- Reconciled markup amount = `$3,002.99`;
- Reconciled markup rate = `30.0%`.

## Scenario Ranking

| Rank | Scenario | NY util | CA util | NY/CA residual allocation | NY avg | CA avg | Max | P50 | P75 | P90 | High impact | Cost-floor | Target pass |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | RA-05-NYU95-CAU75 | 95.0% | 75.0% | 75.0% / 25.0% | 8.7% | 8.7% | 10.8% | 9.0% | 10.4% | 10.5% | 0 | 0 | yes |
| 2 | RA-03-NYU90-CAU75 | 90.0% | 75.0% | 70.0% / 30.0% | 10.2% | 9.8% | 12.8% | 10.5% | 11.9% | 12.4% | 0 | 0 | yes |
| 3 | RA-02-NYU90-CAU75 | 90.0% | 75.0% | 68.0% / 32.0% | 9.8% | 10.3% | 13.1% | 10.5% | 11.9% | 12.7% | 0 | 0 | yes |
| 4 | RA-05-NYU90-CAU70 | 90.0% | 70.0% | 75.0% / 25.0% | 11.1% | 12.2% | 15.2% | 12.1% | 13.8% | 14.6% | 0 | 0 | yes |
| 5 | RA-04-NYU90-CAU75 | 90.0% | 75.0% | 72.0% / 28.0% | 10.5% | 9.3% | 13.4% | 10.3% | 11.7% | 13.0% | 0 | 0 | yes |
| 6 | RA-04-NYU95-CAU75 | 95.0% | 75.0% | 72.0% / 28.0% | 7.9% | 9.3% | 11.7% | 8.7% | 10.0% | 11.3% | 0 | 0 | yes |
| 7 | RA-01-NYU90-CAU75 | 90.0% | 75.0% | 65.0% / 35.0% | 9.2% | 11.1% | 14.1% | 10.4% | 11.7% | 13.5% | 0 | 0 | yes |
| 8 | RA-03-NYU95-CAU75 | 95.0% | 75.0% | 70.0% / 30.0% | 7.4% | 9.8% | 12.4% | 9.0% | 9.8% | 11.9% | 0 | 0 | yes |
| 9 | RA-05-NYU90-CAU75 | 90.0% | 75.0% | 75.0% / 25.0% | 11.1% | 8.7% | 14.2% | 10.4% | 11.4% | 13.8% | 0 | 0 | yes |
| 10 | RA-04-NYU90-CAU70 | 90.0% | 70.0% | 72.0% / 28.0% | 10.5% | 12.9% | 16.2% | 12.0% | 13.7% | 15.7% | 0 | 0 | yes |
| 11 | RA-02-NYU95-CAU75 | 95.0% | 75.0% | 68.0% / 32.0% | 6.9% | 10.2% | 13.0% | 8.6% | 10.5% | 12.7% | 0 | 0 | yes |
| 12 | RA-03-NYU90-CAU70 | 90.0% | 70.0% | 70.0% / 30.0% | 10.2% | 13.4% | 17.0% | 12.3% | 14.0% | 16.3% | 0 | 0 | yes |
| 13 | RA-05-NYU95-CAU70 | 95.0% | 70.0% | 75.0% / 25.0% | 8.7% | 12.2% | 15.2% | 10.4% | 12.3% | 14.6% | 0 | 0 | yes |
| 14 | RA-05-NYU90-CAU67 | 90.0% | 67.0% | 75.0% / 25.0% | 11.1% | 14.4% | 18.2% | 13.2% | 14.9% | 17.4% | 0 | 0 | yes |
| 15 | RA-02-NYU90-CAU70 | 90.0% | 70.0% | 68.0% / 32.0% | 9.8% | 14.0% | 17.7% | 11.9% | 14.1% | 17.1% | 0 | 0 | yes |
| 16 | RA-01-NYU95-CAU75 | 95.0% | 75.0% | 65.0% / 35.0% | 6.5% | 11.1% | 14.1% | 8.1% | 11.4% | 13.5% | 0 | 0 | yes |
| 17 | RA-04-NYU95-CAU70 | 95.0% | 70.0% | 72.0% / 28.0% | 7.9% | 12.9% | 16.2% | 9.7% | 13.2% | 15.7% | 0 | 0 | yes |
| 18 | RA-01-NYU90-CAU70 | 90.0% | 70.0% | 65.0% / 35.0% | 9.2% | 14.7% | 18.7% | 11.3% | 15.0% | 17.9% | 0 | 0 | yes |
| 19 | RA-05-NYU95-CAU67 | 95.0% | 67.0% | 75.0% / 25.0% | 8.7% | 14.4% | 18.1% | 10.7% | 14.9% | 17.4% | 0 | 0 | yes |
| 20 | RA-04-NYU90-CAU67 | 90.0% | 67.0% | 72.0% / 28.0% | 10.5% | 15.2% | 19.3% | 13.0% | 15.8% | 18.5% | 0 | 0 | no |
| 21 | RA-03-NYU95-CAU70 | 95.0% | 70.0% | 70.0% / 30.0% | 7.4% | 13.4% | 16.9% | 9.3% | 14.0% | 16.3% | 0 | 0 | yes |
| 22 | RA-02-NYU95-CAU70 | 95.0% | 70.0% | 68.0% / 32.0% | 7.0% | 14.0% | 17.6% | 8.8% | 14.1% | 17.1% | 0 | 0 | yes |
| 23 | RA-01-NYU95-CAU70 | 95.0% | 70.0% | 65.0% / 35.0% | 6.5% | 14.7% | 18.6% | 8.1% | 15.0% | 17.9% | 0 | 0 | yes |
| 24 | RA-04-NYU95-CAU67 | 95.0% | 67.0% | 72.0% / 28.0% | 7.9% | 15.2% | 19.3% | 9.8% | 15.8% | 18.5% | 0 | 0 | no |
| 25 | RA-03-NYU95-CAU67 | 95.0% | 67.0% | 70.0% / 30.0% | 7.4% | 15.7% | 20.0% | 9.4% | 15.9% | 19.3% | 0 | 0 | no |
| 26 | RA-03-NYU90-CAU67 | 90.0% | 67.0% | 70.0% / 30.0% | 10.2% | 15.8% | 20.0% | 12.5% | 16.5% | 19.3% | 1 | 0 | no |
| 27 | RA-02-NYU90-CAU67 | 90.0% | 67.0% | 68.0% / 32.0% | 9.8% | 16.5% | 20.7% | 12.1% | 16.8% | 19.9% | 2 | 0 | no |
| 28 | RA-02-NYU95-CAU67 | 95.0% | 67.0% | 68.0% / 32.0% | 7.0% | 16.4% | 20.7% | 8.9% | 16.7% | 19.9% | 2 | 0 | no |
| 29 | RA-01-NYU90-CAU67 | 90.0% | 67.0% | 65.0% / 35.0% | 9.2% | 17.3% | 21.9% | 11.4% | 17.6% | 21.0% | 3 | 0 | no |
| 30 | RA-01-NYU95-CAU67 | 95.0% | 67.0% | 65.0% / 35.0% | 6.5% | 17.3% | 21.9% | 8.2% | 17.6% | 21.0% | 3 | 0 | no |

## Rejected Scenarios

Rejected for MVP recommendation:

- Current default `RA-01-NYU90-CAU67`: fails commercial criteria because CA -> NY average delta is `17.3%`, max delta is `21.9%`, and high-impact count is `3`.
- `RA-01` and `RA-02` with CA utilization `67%`: residual allocation leaves too much revenue pressure on CA -> NY under current return capacity.
- Any scenario using NY utilization `95%` or CA utilization `75%` is not rejected mathematically, but requires stronger completed-trip evidence before approval because it assumes higher sellable capacity than the current MVP defaults.

No scenario was rejected for cost-floor failure or route-pair reconciliation failure.

## Top Three Feasible Configurations

### Conservative

Lowest commercial price impact.

| Field | Value |
| --- | --- |
| Scenario | `RA-05-NYU95-CAU75` |
| NY -> CA utilization | 95% |
| CA -> NY utilization | 75% |
| NY -> CA residual allocation | 75% |
| CA -> NY residual allocation | 25% |
| NY -> CA average delta | 8.7% |
| CA -> NY average delta | 8.7% |
| Maximum delta | 10.8% |
| High-impact warnings | 0 |
| Cost-floor warnings | 0 |
| Operational assumption | Requires validating 1567.5 cu ft NY -> CA and 1237.5 cu ft CA -> NY planned sellable volume. |

### Balanced

Recommended MVP configuration.

| Field | Value |
| --- | --- |
| Scenario | `RA-05-NYU90-CAU70` |
| NY -> CA utilization | 90% |
| CA -> NY utilization | 70% |
| NY -> CA residual allocation | 75% |
| CA -> NY residual allocation | 25% |
| NY -> CA average delta | 11.1% |
| CA -> NY average delta | 12.2% |
| Maximum delta | 15.2% |
| High-impact warnings | 0 |
| Cost-floor warnings | 0 |
| Operational assumption | Keeps NY -> CA at current 1485 cu ft assumption; increases CA -> NY planned sellable volume from 1105.5 to 1155 cu ft and requires operational validation. |

### Margin-Protective

Uses current utilization assumptions and shifts only residual revenue.

| Field | Value |
| --- | --- |
| Scenario | `RA-05-NYU90-CAU67` |
| NY -> CA utilization | 90% |
| CA -> NY utilization | 67% |
| NY -> CA residual allocation | 75% |
| CA -> NY residual allocation | 25% |
| NY -> CA average delta | 11.1% |
| CA -> NY average delta | 14.4% |
| Maximum delta | 18.2% |
| High-impact warnings | 0 |
| Cost-floor warnings | 0 |
| Operational assumption | No utilization increase from current MVP defaults; commercial pressure remains higher on CA -> NY. |

## Trade-Offs

- More residual revenue allocated to NY -> CA lowers CA -> NY deltas while increasing NY -> CA deltas.
- Higher CA -> NY utilization lowers CA -> NY unit revenue, but only if the business can actually sell the added capacity.
- Higher NY -> CA utilization lowers NY -> CA price impact, but it should not be approved without evidence that 95% planned utilization is operationally achievable.
- All tested scenarios keep Route Pair markup at 30%; this analysis changes only allocation and planned capacity assumptions.

## High-Impact Case Decomposition

Current high-impact cases are from the current v2 configuration: `RA-01-NYU90-CAU67`.

| Case | Production price | V2 price | Delta | Direction cost floor | Direction required revenue | Residual allocation | Planned utilization | Planned commercial capacity | Unit revenue | Basis | Cu ft | Weight |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| CA->NY-large-volume | 3630 | 4390 | 760 / 20.9% | 4986.67 | 6037.71 | 1051.05 | 67% | 1105.5 cu ft | 5.4615 / cu ft | volume | 450 | 900 |
| CA->NY-very-large-volume | 7100 | 8610 | 1510 / 21.3% | 4986.67 | 6037.71 | 1051.05 | 67% | 1105.5 cu ft | 5.4615 / cu ft | volume | 900 | 1600 |
| CA->NY-near-capacity | 11530 | 14050 | 2520 / 21.9% | 4986.67 | 6037.71 | 1051.05 | 67% | 1105.5 cu ft | 5.4615 / cu ft | volume | 1500 | 3000 |

Cause:

- Primary driver: cost-floor protection on CA -> NY plus low planned commercial capacity at 67%.
- Residual allocation is not the main issue; CA -> NY receives only 35% of residual revenue, equal to `$1051.05`.
- All three cases are volume-selected, so the volume unit revenue drives the increase.
- `CA->NY-near-capacity` is above the 1105.5 cu ft planned commercial capacity, so the impact is amplified by order size relative to planned sellable capacity.
- The mandatory cost floor is not avoidable markup; it is the minimum revenue needed to keep the direction above direct operating cost plus allocated shared cost.

## Operational Utilization Assumptions

Penske 26 ft reference:

| Utilization | Volume capacity | Payload capacity | Operational note |
| ---: | ---: | ---: | --- |
| 67% | 1105.5 cu ft | 5896 lb | Current CA -> NY MVP default. |
| 70% | 1155 cu ft | 6160 lb | Recommended balanced MVP assumption; requires validation against completed CA -> NY trips. |
| 75% | 1237.5 cu ft | 6600 lb | Stronger assumption; should require completed-trip evidence. |
| 90% | 1485 cu ft | 7920 lb | Current NY -> CA MVP default. |
| 95% | 1567.5 cu ft | 8360 lb | Aggressive NY -> CA assumption; should require completed-trip evidence. |

## Product Owner Recommendation

Recommended MVP configuration: `RA-05-NYU90-CAU70`.

Reason:

- eliminates cost-floor warnings;
- eliminates high-impact warnings in the 20-case UAT set;
- keeps both direction averages below 15%;
- keeps max delta below 20%;
- preserves 30% route-pair markup;
- changes only one operational utilization assumption from the current MVP defaults: CA -> NY from 67% to 70%.

Do not approve `RA-05-NYU95-CAU75` for MVP unless Operations confirms the higher sellable capacities from completed-trip data. It is commercially best on price deltas, but the utilization assumption is materially stronger.
