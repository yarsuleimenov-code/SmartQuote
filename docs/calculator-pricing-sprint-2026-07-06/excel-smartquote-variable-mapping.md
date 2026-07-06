# Excel vs SmartQuote Variable Mapping

## Baseline Status

Excel is a `PROVISIONAL BASELINE` until the donor Google Sheet is obtained, cached values are confirmed by the workbook owner, or blank references `Settings!B17:B29` and `Settings!B38:B47` are decoded.

This mapping separates confirmed formula-linked values from cached imported values, unknown blank references, legacy formulas, and suspected copy errors. Do not treat every Excel value as approved production logic.

## Summary

Recommended baseline policy:

1. Use the latest meeting decisions for new route economics.
2. Use `Settings` values as provisional current variables where no meeting decision overrides them.
3. Use Excel formulas as the current PROVISIONAL BASELINE until owner approval.
4. Use SmartQuote implementation only after explaining each functional deviation.

## Variable and Formula Mapping

| Business component | Excel cell | Excel variable | Excel value | Unit | Excel formula usage | SmartQuote variable | SmartQuote value | SmartQuote formula usage | Status | Required action |
| --- | --- | --- | ---: | --- | --- | --- | ---: | --- | --- | --- |
| Margin | `Settings!B15` | Margin rate | 35% | % | Applied to Pickup, Delivery, Interstate costs | `settings.marginRate` | 30% | `stageMargin = stage costs * marginRate` | `VALUE_MISMATCH` | Product must approve 30% vs 35%; do not implement new formulas until baseline margin is confirmed. |
| Broker fee | `Settings!B30` | Broker fee rate | 4% | % final price | `MAX(BG4:BG5)/(1-B30)` | `settings.brokerFeeRate` | 4% | `priceExcludingBrokerFee / (1 - brokerFeeRate)` | `MATCH` | Validate that the base includes the intended margin/cost components. |
| Dispatch fee | `Settings!B31` | Dispatch fee per shipment | 3.50 | USD | Pickup and Delivery | `settings.dispatchFee` | 3.50 | Pickup and Delivery | `MATCH` | Keep as baseline. |
| Existing management fee | `Settings!B36` | Management fee per completed shipment | 15 | USD | Pickup and Delivery | `settings.managementFee` | 15 | Pickup and Delivery | `MATCH` | Keep separate from new Interstate Manager Fee. |
| Interstate Manager Fee | N/A | Not present | N/A | USD / trip | Not included | N/A | N/A | Not included | `MISSING_IN_BOTH` | Add as new Route/Route Pair reference after formula approval. |
| Packaging per shipment | `Settings!B61` | Packaging per shipment | 6.32 | USD | Pickup cost | `settings.packagingPerShipment` | 6.32 | Pickup cost | `MATCH` | Keep as baseline overhead. |
| Item packaging | N/A in baseline cost model | N/A | N/A | USD / item | Not part of active Excel cost except fixed shipment packaging | `packagingRates` and `item.packagingCost` | varies | Calculated and shown in totals, but not clearly included in price path | `FORMULA_MISMATCH` | Decide whether item packaging rates must affect final price; likely P0/P1 formula bug if intended active. |
| Storage | `Settings!B16` | Storage per cu ft per day | 0.0333333333 | USD | `Calculator!O` rows; final adds storage after rounding brokered price | `settings.storagePerCuFtPerDay` | 0.03333333333 | Additional charge added before final rounding | `FORMULA_MISMATCH` | Validate intended rounding/broker/margin treatment for storage. |
| Repair / damage by volume | `Settings!B2` | Repair cost per cu ft | 0.1832 | USD / cu ft | Cost of Service, outside Pickup | `settings.repairCostPerCuFt` | 0.1832 | Cost of Service, outside Pickup | `MATCH` formula value, `REQUIRES_DECISION` allocation | Move/allocate to Pickup only after business approval. |
| Repair / damage by weight | `Settings!B3` | Repair cost per lb | 0.043 | USD / lb | Cost of Service, outside Pickup | `settings.repairCostPerLb` | 0.043 | Cost of Service, outside Pickup | `MATCH` formula value, `REQUIRES_DECISION` allocation | Same as above. |
| Insurance rate | `Settings!B4` | Insurance rate | 2.5% | % | Item row rate can use this | `protectionPlans.Full Coverage.rate` | 2.5% | FVP variable cost | `MATCH` value, `FORMULA_MISMATCH` fixed fee | Preserve SmartQuote fixed-fee-once rule unless product reverts. |
| Insurance fixed fee | `Settings!B5` | Broker fixed fee for insurance | 15 | USD | Applied per insured item row | `protectionPlans.Full Coverage.fixedFee` | 15 | Applied once per order when FVP exists | `FORMULA_MISMATCH` | Treat SmartQuote as newer Formula Sprint decision; confirm with owner. |
| Pickup labor curve | `Labor!B21:B24` | Pickup loading curve | A=205.57, B=144.87, threshold=80, time=73.13 | min | Pickup volume time | `loadingFormulaA/B`, threshold fields | same | Pickup volume time | `MATCH` | Keep as baseline. |
| Delivery unloading time | `Labor!A1` | Unloading per cu ft | 0.5 | min / cu ft | Delivery volume unloading | `settings.unloadingPerCuFtMinute` | 0.5 | Delivery volume unloading | `MATCH` | Keep. |
| Weight labor time | `Labor!A2` | Packaging/loading/unloading per lb | 0.2 | min / lb | Pickup and Delivery weight rows | `settings.packagingLoadingUnloadingPerLbMinute` | 0.2 | Pickup and Delivery weight rows | `MATCH` | Keep. |
| Warehouse handling volume | `Settings!B32` | Warehouse handling per cu ft | 0.28 | min / cu ft | Pickup and Delivery | `settings.warehouseHandlingPerCuFtMinute` | 0.28 | Pickup and Delivery | `MATCH` | Keep. |
| Warehouse handling weight | `Settings!B33` | Warehouse handling per lb | 0.10 | min / lb | Pickup and Delivery | `settings.warehouseHandlingPerLbMinute` | 0.10 | Pickup and Delivery | `MATCH` | Keep. |
| Truck loading volume | `Settings!B34` | Truck loading per cu ft | 0.60 | min / cu ft | Pickup; Delivery half-rate | `settings.truckLoadingPerCuFtMinute` | 0.60 | Pickup; Delivery half-rate | `MATCH`, `REQUIRES_DECISION` | Confirm half-rate unloading as business rule. |
| Truck loading weight | `Settings!B35` | Truck loading per lb | 0.1125 | min / lb | Pickup; Delivery half-rate | `settings.truckLoadingPerLbMinute` | 0.1125 | Pickup; Delivery half-rate | `MATCH`, `REQUIRES_DECISION` | Confirm half-rate unloading as business rule. |
| Wage per minute | `Labor!A4` | Wage per minute | 0.4763829167 | USD / min | Labor cost | `settings.wagePerMinute` | 0.4777088333 | Labor cost | `VALUE_MISMATCH` | Confirm whether SmartQuote value is newer approved value or drift. |
| Wage per mile | `Labor!A6` | Wage per mile at pickup | 0.6351772222 | USD / mile | Driving labor | `settings.pickupWagePerMile` | 0.6369451111 | Driving labor | `VALUE_MISMATCH` | Confirm source. |
| Interstate driver cost | `Labor!A7` | Driver cost per mile | 0.56825 | USD / mile | Interstate driver allocation | `settings.interstateDriverCostPerMile` | 0.56825 | Interstate driver allocation | `MATCH` | Keep. |
| Vehicle depreciation / maintenance | `Vehicles!O:P/Q` | Maintenance per mile/unit | varies | USD | Active in Excel cost | vehicle `maintenancePerMile*` | mostly matches | Active in SmartQuote cost | `MATCH` for reviewed Penske/Sprinter values | Keep but verify all rows. |
| Fuel | `Vehicles!I:J:K:L` | Fuel price and per-unit fuel | Diesel 5.2316 in reviewed vehicle rows | USD | Cached per-mile values in Vehicles | `fuelPrices` + vehicle MPG | Diesel internal 6.2172 | Runtime fuel recalculated from active fuel prices | `VALUE_MISMATCH` / `FORMULA_MISMATCH` | Decide whether SmartQuote active fuel override intentionally supersedes Excel. |
| Distance matrix | `Zones` | Average distances | e.g. NY Area -> CA South 2800; NY intra-zone 34.83; CA South intra-zone 31.4 | miles | Route and local stage distance | `distanceMatrix` | mostly same, CA South intra-zone 31.09 in code | Used for interstate and local stage distance | `VALUE_MISMATCH` | Reconcile matrix values and source of intra-zone distance. |
| Volume vs weight selection | `Calculations!BH4` | Selected max price | `MAX(BG4:BG5)` | USD | Select higher before broker gross-up | `selectedCosts` sort by `priceExcludingBrokerFee` | same pattern | Select higher before broker gross-up | `MATCH` | Preserve and expose in Formula Trace. |
| Rounding | `Calculator!M1` | Final rounding | Round up selected brokered price to nearest $10, then add storage | USD | `ROUNDUP(BH4,-1)+O38` | `settings.rounding` | 10 | Round up raw price after storage/access/options | `FORMULA_MISMATCH` | Validate rounding order for storage and extra charges. |
| Final price | `Calculator!M1` | Final price | 2170 on current workbook case | USD | See above | `totals.finalPrice` | 2140 on matched input test | Full SmartQuote path | `FORMULA_MISMATCH` | Resolve margin/fuel/rounding before new formula work. |

## Current Control Case Result

On the workbook current case:

- Excel cached final price: `$2170`.
- SmartQuote on matching route/item/crew input: `$2140`.

Main observed drivers:

- Excel margin is `35%`, SmartQuote runtime margin is `30%`.
- SmartQuote recalculates fuel using active `fuelPrices` with surcharge; Excel uses cached vehicle fuel values.
- Minor local distance/value drift exists.

Conclusion: `P0 Reconcile Excel pricing baseline with SmartQuote` is mandatory before handing formula changes to development.
