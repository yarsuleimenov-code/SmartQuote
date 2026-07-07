# Calculator Transcript Findings and Gap Analysis

> Historical analysis from the pricing sprint. Current implementation status is tracked in `docs/current-state.md`.
>
> Since this document was created, Route Economics v1/v2 shadow comparison, Financial Output Contract v3, Cost Breakdown v3, Actual Financial Contract, Quoted vs Actual variance, and Actual Financial Review UI have been implemented.

## Baseline Status

Excel is a `PROVISIONAL BASELINE` for current formulas and variables. Meeting decisions can supersede it, but no Excel-derived value should be treated as final until donor data or owner confirmation resolves cached values and blank references.

## Main Conclusion

The meeting did not approve a full calculator rewrite. It identified a narrower financial problem: the current model can show target margin around 30-35%, while actual company margin can land near 10% because shared route economics, fee allocation, and stage-level reporting are incomplete.

Recommended approach:

1. Reconcile Excel and SmartQuote baseline first.
2. Add route utilization and Interstate Manager Fee as controlled Pricing Model changes.
3. Add Route Pair economics before direction-level balancing.
4. Update Cost Breakdown only after stage revenue and formula output contracts are defined.

## Transcript Decisions

| Topic | Finding from meeting | Status vs current system | Required action |
| --- | --- | --- | --- |
| Planned route utilization | 26 ft physical capacity about 1800 cu ft; calculated capacity 1650 cu ft; route should be viable around 70-75% planned load. | Absent as active pricing coefficient. Capacity audit exists but no price impact. | Define physical, calculated, planned commercial capacity and apply coefficient once. |
| Route balancing | Direction-level coefficients alone can create wrong incentives; economics should be evaluated for a round trip / route pair. | Absent. | Introduce Route Pair with two Route Directions and manual allocation for MVP. |
| Route reference | Route reference is needed because new branches/routes will be added. | Current SmartQuote has a distance matrix and ZIP coverage, not route economics references. | Add Route/Route Pair reference backlog item. |
| Interstate Manager Fee | New fee: `250 USD` round trip, `166 USD` one-way; likely route-specific. | Missing in Excel and SmartQuote. | Add as route/trip shared cost allocated by selected basis. |
| Broker Fee | Concern that Broker Fee is added after margin and does not earn margin. | Excel and SmartQuote already use gross-up, but base/residual margin need validation. | Do not add duplicate Broker Fee; validate formula base and reporting. |
| Cost allocation | Expenses should fit Pickup, Interstate, Delivery, or Shared only when needed. | Partial stage costs exist; damage and some additional charges are outside stages. | Define allocation matrix. |
| Damage | Damage should primarily belong to Pickup because pickup branch handles packing/loading responsibility. | Currently outside Pickup in Excel and SmartQuote. | Product decision: fixed Pickup rule vs configurable allocation. |
| Cost Breakdown | Current screen is directionally right but needs stage columns: Operational Cost, Labor Cost, Markup/Gross Margin, Revenue. | Implemented in Cost Breakdown v3 from Financial Output Contract v3; stage revenue allocation remains provisional. | Product Owner decision still required before stage revenue is used for payroll or branch accounting. |
| Formula Trace | Need actual variables and substituted values, not only template text. | Partial trace exists; not every calculation line has substituted value/source/result. | Add trace output contract. |
| Intra-zone distance | Current UI shows interstate distance but not transparent local distance inside pickup/delivery zones. | Runtime matrix has local values; UI/source transparency partial. | MVP display from current matrix; target distance source decision later. |
| Packaging | Meeting says packaging should be per item, not once per order. | SmartQuote calculates item packaging totals, but active price path appears to include only fixed shipment packaging. | Validate and fix if item packaging is intended price component. |

## Requirement Status

| Requirement | Current status | Notes |
| --- | --- | --- |
| Planned utilization coefficient | Absent | No active setting or formula. |
| Separate physical/calculated/planned capacity | Implemented partially | Vehicle capacity exists; physical capacity not explicit; planned commercial capacity absent. |
| Coefficient level: global/vehicle/route/direction | Requires decision | Recommended MVP: Route Direction override with global default; vehicle capacity remains reference. |
| Impact on price per cu ft/lb | Absent | Effective `$ / cu ft` exists, but not coefficient-specific trace. |
| Avoid double reserve | Requires decision | Excel vehicle labels may already contain utilization for some vehicles. |
| Route / Route Pair entity | Absent | Distance matrix is not sufficient for route economics. |
| Direction load parameters | Absent | Need manual settings first. |
| Round-trip cost allocation | Absent | Needs formula validation. |
| Historical auto-balancing | Absent | Backlog P2. |
| Interstate Manager Fee | Absent | New requirement. |
| Manager Fee allocation by volume/weight | Absent | Formula proposed in pricing changes doc. |
| Broker Fee gross-up | Implemented | Formula exists in Excel and SmartQuote. Needs base validation. |
| Cost allocation to stages | Partial | Pickup/Interstate/Delivery costs exist; revenue and some charges missing. |
| Damage in Pickup | Absent | Current formulas keep it outside stages. |
| Stage Cost Breakdown | Partial | Existing stage costs and components; no stage revenue/margin. |
| Labor hours | Partial | Excel has minutes; SmartQuote Cost Breakdown shows cost but not full hours. |
| Formula Trace with values/sources | Partial | Trace rows exist, but not full substituted formula line. |
| Pickup/Delivery local distance display | Partial | Data exists in matrix; UI transparency incomplete. |
| Packaging per item | Partial/conflict | Calculated in item/totals, unclear price impact. |

## Gaps and Contradictions

1. `marginRate` conflict: Excel `35%`, SmartQuote `30%`.
2. Broker Fee concern may be partly a reporting/base issue, not a missing formula, because gross-up exists.
3. Existing `Management Fee = $15` is not the new `Interstate Manager Fee = $250/$166`; both may need to coexist.
4. Moving Damage to Pickup improves branch economics reporting but changes stage margin/revenue and branch P&L.
5. Route direction utilization alone can make low-demand return routes more expensive, which contradicts the business intent. Route Pair allocation is needed.
6. Applying utilization to 1650 after already reducing physical 1800 to 1650 is correct; applying another hidden 80% vehicle volume first would double count.
7. Cost Breakdown UI cannot safely show stage revenue until formula output includes stage margin and allocation basis.

## Recommended MVP Decisions

| Area | Recommended option | Reason |
| --- | --- | --- |
| Capacity model | Store `physicalCapacity`, `calculatedCapacity`, `plannedUtilization`, `plannedCommercialCapacity`. | Avoids double reserve and explains price impact. |
| Utilization level | Global default 75%, override by Route Direction for MVP. | Simple and flexible; no historical data dependency. |
| Route model | `RoutePair` owns economics; `RouteDirection` owns customer-facing direction parameters. | Scales better than one flat direction list. |
| Route balancing | Manual direction revenue share or price factor in MVP. | Avoids false precision before historical load data is clean. |
| Manager Fee | Route/Trip shared cost, allocated to order by selected basis. | Prevents charging full fee per order. |
| Damage allocation | Default 90-100% Pickup, configurable later. | Aligns with operational responsibility but allows exceptions. |
| Cost Breakdown | Stage table after formula contract, not before. | Prevents UI from inventing financial logic. |

## Non-SmartQuote Items

The transcript later discusses CRM communication and barcode workflow. These are outside the calculator sprint unless separately prioritized.
