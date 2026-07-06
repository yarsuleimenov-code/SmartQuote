# Calculator Open Questions

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. Questions below must be answered before the baseline becomes development-ready.

## Required Product Decisions

| Question | Recommended answer | Why |
| --- | --- | --- |
| 1. Target utilization: 70%, 75%, or route-specific? | Use global default `75%`, allow Route Direction override, test `70%` sensitivity. | 70% creates a large price increase in the sample; 75% is still conservative and easier to adopt. |
| 2. Is target margin the same for all stages? | MVP: one global margin rate. Later: stage-specific margins. | Keeps implementation simple and comparable to Excel. |
| 3. Which margin rate is baseline: Excel 35% or SmartQuote 30%? | Product owner must choose; recommendation is to use Excel `35%` as baseline unless SmartQuote `30%` was intentionally approved later. | This is a current price-impact conflict. |
| 4. How is round-trip cost split between directions? | MVP: manual `directionRevenueShare` on Route Pair, e.g. 60/40, not pure utilization. | Avoids making weak return routes more expensive by formula accident. |
| 5. Is Manager Fee a route, trip, or order cost? | Route/Trip shared cost, allocated to orders. | Prevents full `$250` being charged to every order. |
| 6. Should `$15 Management Fee` and new Interstate Manager Fee both remain? | Yes, if `$15` remains Pickup/Delivery admin and new fee is Interstate route organization. | They are different entities; rename labels to avoid double-count confusion. |
| 7. Allocation base for Interstate cost: volume, weight, or max? | Preserve current parallel volume/weight model and select the higher final pre-broker model. | Matches Excel and current SmartQuote. |
| 8. Allocation base for Interstate Manager Fee? | Use the same selected volume/weight basis as the selected pricing model. | Prevents mixing volume cost with weight fee. |
| 9. Damage Cost fully Pickup or percentage split? | MVP: 100% Pickup for reporting; add configurable split later if branch disputes require it. | Aligns with meeting rationale and is simple. |
| 10. Is Broker Fee a percent of final price? | Yes, keep gross-up formula. | Excel and SmartQuote already implement this. |
| 11. Should Broker Fee itself receive margin? | Do not add separate margin until gross-up base is validated; show effective margin after Broker Fee. | Avoids duplicate fee and circular confusion. |
| 12. Which costs belong to Main Office / Shared? | Only costs that cannot reasonably be assigned to Pickup, Interstate, or Delivery. | Keeps branch economics actionable. |
| 13. Store stage revenue or calculate dynamically? | Store in estimate/order snapshot with formula version. | Needed for reporting and historical reproducibility. |
| 14. Which metrics go to future branch reports? | Stage revenue, stage operational cost, stage margin, labor cost, labor hours, damage allocation, route, vehicle, selected basis. | Covers the meeting reporting need without full P&L system. |
| 15. Does item packaging affect price? | Recommendation: yes, item packaging should be price-impacting if broker selects paid packaging. | Meeting explicitly says packaging must be per item. Current code needs validation. |
| 16. Should storage be grossed up/rounded with price or added after rounding? | Recommendation: treat storage as a priced service component before broker gross-up unless business considers it pass-through. | Excel and SmartQuote differ; decision affects price. |
| 17. Keep SmartQuote FVP fixed fee once per order or Excel per item? | Keep SmartQuote once-per-order rule if already approved in Formula Sprint. | Project docs state this is active. |
| 18. What is MVP distance source for local zones? | Use current matrix and display source; defer Google Maps API. | Fast, cheap, enough for transparency. |
| 19. What is target distance source? | Precomputed ZIP centroid/reference matrix first; Google Maps API only if accuracy gap is material. | Balances cost and implementation speed. |
| 20. Should route coefficients be auto-calculated from history now? | No. Capture manual coefficients first; add historical recommendations later. | Historical data quality is unknown. |

## Blockers Before Development

- Baseline margin and fuel source conflict.
- Packaging price impact ambiguity.
- Storage rounding/broker treatment mismatch.
- Route Pair allocation method.
- Damage allocation rule.

## Recommended Decision Package for Owner

Approve together:

1. Baseline rate set: margin, fuel source, storage policy, FVP policy.
2. Route economics MVP: Route Pair + manual direction share.
3. Utilization default and override level.
4. Interstate Manager Fee allocation.
5. Stage allocation matrix.
