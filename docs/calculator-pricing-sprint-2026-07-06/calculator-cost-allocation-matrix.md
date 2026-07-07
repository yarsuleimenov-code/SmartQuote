# Calculator Cost Allocation Matrix

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. Current Excel stage assignments are based on the exported workbook and remain provisional until donor data or owner confirmation resolves cached values and blank referenced settings.

## Decision Status Legend

- `APPROVED`: owner approved.
- `PROPOSED`: recommended, waiting for owner decision.
- `BLOCKED`: missing donor data, source variable, or business decision.
- `LEGACY`: current workbook behavior retained only for baseline compatibility.
- `REPORTING_ONLY`: affects reporting/stage view only, not final price.

Only rows explicitly approved in the Product Decision Package are `APPROVED`. As of 2026-07-06, Route Economics MVP defaults and Interstate Manager Fee placement are approved as editable defaults.

| Cost component | Current Excel stage | Current SmartQuote stage | Proposed stage | Allocation rule | Margin policy | Price impact | Reporting impact | Decision status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pickup labor | Pickup | Pickup | Pickup | 100% Pickup | Marginable | Existing price component | Stage labor cost and labor hours | PROPOSED |
| Pickup driving labor | Pickup | Pickup | Pickup | 100% Pickup | Marginable | Existing price component | Pickup labor ratio | PROPOSED |
| Delivery labor | Delivery | Delivery | Delivery | 100% Delivery | Marginable | Existing price component | Stage labor cost and labor hours | PROPOSED |
| Delivery driving labor | Delivery | Delivery | Delivery | 100% Delivery | Marginable | Existing price component | Delivery labor ratio | PROPOSED |
| Pickup fuel | Pickup | Pickup | Pickup | 100% Pickup local miles | Marginable | Existing price component; value depends on fuel source | Pickup local economics | PROPOSED |
| Delivery fuel | Delivery | Delivery | Delivery | 100% Delivery local miles | Marginable | Existing price component; value depends on fuel source | Delivery local economics | PROPOSED |
| Interstate fuel | Interstate | Interstate | Interstate | Allocated by selected volume/weight basis and utilization model | Marginable | Price impact if utilization or fuel source changes | Route economics | PROPOSED |
| Vehicle depreciation / maintenance | Pickup, Delivery, Interstate | Pickup, Delivery, Interstate | Same stage as vehicle use | By miles and selected vehicle/unit basis | Marginable | Existing price component; value depends on source | Vehicle cost reporting | PROPOSED |
| Dispatch fee | Pickup, Delivery | Pickup, Delivery | Pickup and Delivery | Fixed fee per stage/shipment | Marginable | Existing price component | Branch operating cost | PROPOSED |
| Existing `$15 Management Fee` | Pickup, Delivery | Pickup, Delivery | Pickup and Delivery | Fixed fee per completed pickup/delivery stage | Marginable | Existing price component | Keep separate from Interstate Manager Fee | PROPOSED |
| Interstate Manager Fee | Missing | Interstate under Route Pair Revenue Allocation | Interstate | Include once in Route Pair Operational Cost; v1 displays order share by revenue allocation; v2 cost-floor audit allocates shared cost by `PLANNED_CAPACITY_SHARE` | Embedded in Route Pair Required Revenue once | v1 shadow candidate exists; v2 is shadow-only and not approved for active pricing | Route management cost visibility and direction cost-floor audit | APPROVED |
| Warehouse handling | Pickup, Delivery | Pickup, Delivery | Pickup and Delivery | 100% to local handling stage | Marginable | Existing price component | Stage handling efficiency | PROPOSED |
| Truck loading | Pickup | Pickup | Pickup | 100% Pickup | Marginable | Existing price component | Pickup workload | PROPOSED |
| Truck unloading | Delivery | Delivery | Delivery | 100% Delivery; current half-rate rule | Marginable | Existing price component | Delivery workload | BLOCKED |
| Packaging per shipment | Pickup | Pickup | Pickup | 100% Pickup fixed overhead | Marginable | Existing price component | Pickup handling overhead | PROPOSED |
| Item packaging | Not active in Excel baseline cost except fixed shipment packaging | Calculated/displayed, active price inclusion unclear | Pickup | Per item and qty, selected packaging rate | Marginable if approved as service cost | BLOCKED until owner decides price impact | Item-level packaging economics | BLOCKED |
| Damage / repair | Cost of Service outside stages | Cost of Service outside stages | Pickup | Recommended 100% Pickup for MVP, configurable later | Marginable if included in cost base | Reporting-only if total price unchanged; price impact if margin base changes | Branch responsibility and damage ratio | PROPOSED |
| Storage | Additional/final line | Additional charge | Shared or Pickup/Delivery by storage location | Allocate by storage location if known; otherwise Shared | BLOCKED: pass-through vs marginable | Price impact from gross-up/rounding policy | Storage revenue/cost reporting | BLOCKED |
| Tolls | Not explicit | Not explicit | Stage where incurred | Pickup/Delivery local or Interstate by route | Marginable unless pass-through approved | New price impact if activated | Route/stage expense | BLOCKED |
| Parking | Not explicit | Not explicit | Pickup or Delivery | Stage where incurred | Marginable unless pass-through approved | New price impact if activated | Branch local cost | BLOCKED |
| Access fees | Outside stage route cost | Additional charge | Pickup or Delivery | Assign to side where access condition occurs | Marginable or fee revenue per decision | Existing SmartQuote component; policy may change | Access complexity reporting | PROPOSED |
| Protection Plan | Cost of Service / insurance | Additional/protection component | Shared or order-level protection | Order-level unless tied to item/stage | BLOCKED: pass-through vs marginable | Price impact if fee policy changes | Protection attach and claims reporting | BLOCKED |
| Broker Fee | Final gross-up | Final gross-up | Shared sales cost | Calculated from final grossed price | Not separately marginable unless owner approves | Existing gross-up; price impact if base changes | Net revenue after broker payout | PROPOSED |
| Shared / Main Office costs | Not explicit | Not explicit | Shared | Only costs not fairly allocable to stages | Decision required by component | New price impact if activated | Company overhead reporting | BLOCKED |

## Recommended Allocation Policy

1. Allocate to Pickup, Interstate, or Delivery whenever the operational driver is clear.
2. Use Shared only when the cost cannot be reasonably assigned.
3. Keep existing `$15 Management Fee` separate from new Interstate Manager Fee.
4. Treat Damage as Pickup for reporting in MVP unless owner chooses a split.
5. Do not activate item packaging, tolls, parking, or Shared overhead without owner decision.
