# Excel vs SmartQuote Formula Gap Analysis

> Historical baseline analysis. Current implementation status is tracked in `docs/current-state.md`.
>
> Since this document was created, Financial Output Contract v3 and Cost Breakdown v3 have been implemented. Stage revenue allocation remains provisional and is not approved for payroll or branch accounting.

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. Formula gaps below compare SmartQuote to the exported workbook, but the workbook remains provisional until donor data or owner confirmation resolves cached values and blank referenced settings.

## Executive Finding

SmartQuote is structurally aligned with Excel for the main flow, but the two systems are not financially identical. The gaps are price-impacting and must be separated from new meeting requirements.

Do not start implementation of route utilization, Route Pair balancing, or Interstate Manager Fee until the baseline differences below are accepted or corrected.

## Formula Comparison

| Area | Excel current model | SmartQuote current model | Status | Price impact |
| --- | --- | --- | --- | --- |
| Volume/weight selection | Calculates both rows and selects max before broker fee. | Calculates both models and sorts by `priceExcludingBrokerFee`. | Match | Low risk if preserved. |
| Margin | `35%` on Pickup + Delivery + Interstate only. | `30%` on Pickup + Delivery + Interstate only. | Value mismatch | High. Example workbook case differs by about `$80` before broker/rounding from margin alone. |
| Broker Fee | Gross-up: `amount / (1 - 4%)`. | Gross-up: `priceExcludingBrokerFee / (1 - 4%)`. | Formula match | Medium. Base still must be validated. |
| Pickup cost | Same component structure. | Same component structure. | Mostly match | Low/medium because wage/fuel values differ. |
| Delivery cost | Same component structure; truck unloading is half truck loading. | Same half-rate logic. | Match but needs business confirmation | Medium if half-rate is legacy artifact. |
| Interstate cost | Fuel + maintenance + driver allocated by vehicle capacity/payload. | Same structure. | Match formula, value mismatch in fuel | High because active fuel source differs. |
| Existing management fee | Pickup and Delivery only. | Pickup and Delivery only. | Match | Low. |
| New Interstate Manager Fee | Missing. | Missing. | New requirement | High if added incorrectly per order instead of allocated per trip capacity. |
| Damage / repair | Cost of Service, outside stages. | Cost of Service, outside stages. | Formula match, allocation mismatch with meeting | Medium/high for stage reporting and branch P&L. |
| Storage | Added after rounded brokered price in `Calculator!M1`. | Added before raw price rounding as additional charge. | Formula mismatch | Medium; affects rounding and possibly broker/margin policy. |
| Insurance / protection | Per-item fixed fee in item row. | FVP fixed fee once per order. | Intentional Formula Sprint difference | Medium; confirm source priority. |
| Item packaging | Excel active model uses fixed shipment packaging in Pickup. | Item packaging cost is calculated and displayed, but active route cost uses fixed shipment packaging. | Requires decision / possible bug | Medium/high if broker expects packaging to affect price. |
| Local distances | Excel Zones has intra-zone values such as `31.4`, `34.83`. | Runtime matrix has similar values, e.g. `31.09`, `34.83`. | Value mismatch | Low/medium unless used for branch cost reports. |
| Formula Trace | Excel formulas are visible in `Calculations`; source values are visible in protected/imported sheets. | Trace rows exist but not full substituted value trace for every calculation line. | Partial | Medium for audit readiness. |

## Baseline Control Case

Input:

- `NY Area -> CA South`
- `250 cu ft`, `200 lb`
- Pickup crew `2`, Delivery crew `2`
- Interstate vehicle `Penske 26 ft`

| Result | Excel | SmartQuote | Delta |
| --- | ---: | ---: | ---: |
| Final price | 2170 | 2140 | -30 |
| Operational/service cost basis | 1548.92 volume cost of service in Excel | 1587.67 operational cost in SmartQuote | +38.75 |
| Margin shown | 526.09 Excel selected row margin | 547.99 SmartQuote reported margin | +21.90 |

Interpretation:

- SmartQuote has lower configured margin rate, but higher active fuel cost. These partially offset.
- SmartQuote reported margin includes broker fee effect in the residual calculation, so it is not directly the same as Excel `BF4`.

## New Meeting Requirements Overlay

| Requirement | Excel status | SmartQuote status | Required action |
| --- | --- | --- | --- |
| Planned route utilization 70-75% | Absent as separate coefficient; vehicle capacity may already contain some reserve. | Absent as price-impact formula; capacity audit exists. | Add formula only after baseline and double-reserve check. |
| Physical vs calculated vs planned capacity | Partially implicit in vehicle capacity labels. | Partially represented by vehicle capacity fields; physical capacity not explicit. | Add explicit fields to Vehicle / Route references. |
| Route Pair / round-trip balancing | Absent. | Absent. | New Route Economics model. |
| Interstate Manager Fee | Absent. | Absent. | New route/trip shared cost allocation. |
| Broker Fee margin issue | Excel already gross-up. | SmartQuote already gross-up. | Validate base and residual margin, not just add a second fee. |
| Damage moved to Pickup | Absent; damage outside stages. | Absent; damage outside stages. | Allocation decision required. |
| Stage revenue | Absent as stage revenue table. | Implemented in Financial Output Contract v3 and Cost Breakdown v3 with provisional allocation. | Product Owner-approved stage revenue allocation remains required before branch accounting or payroll use. |
| Labor hours display | Excel has minutes/hours in `Calculations`. | Partial cost components, no detailed labor hours in Cost Breakdown table. | Add output fields after formula contract. |
| Formula Trace substituted values | Excel traceable manually. | Partial Formula Trace rows, not full substituted values. | Add Formula Trace output contract. |
| Intra-zone distance transparency | Excel Zones includes average intra-zone distances. | Runtime uses intra-zone matrix but UI does not clearly expose source/detail. | MVP display from matrix; target API/reference decision later. |

## Required Baseline Decisions

1. Confirm active margin rate: `30%` or `35%`.
2. Confirm whether active fuel prices in SmartQuote intentionally supersede Excel `Vehicles` cached fuel values.
3. Confirm whether item packaging rates must affect final price.
4. Confirm whether storage should be broker-grossed and rounded with the rest of price or added after rounding.
5. Confirm whether FVP fixed fee once per order remains the accepted rule.

## Recommendation

Recommended immediate approach:

1. Freeze a signed-off baseline mapping first.
2. Add regression tests for current accepted formulas.
3. Introduce route utilization and Interstate Manager Fee behind a new `formulaVersion`.
4. Treat Cost Breakdown changes as dependent on the new formula output contract, not as a standalone UI-only task.
