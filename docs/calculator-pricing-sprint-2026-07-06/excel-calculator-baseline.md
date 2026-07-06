# Excel Calculator Baseline

## Baseline Status

Excel is a `PROVISIONAL BASELINE`, not an approved production baseline.

It becomes approved only after one of these conditions is met:

- the original donor Google Sheet is obtained;
- the workbook owner confirms cached Excel values are current;
- blank references `Settings!B17:B29` and `Settings!B38:B47` are decoded.

Classification:

- Confirmed values: visible `Settings`, `Labor`, `Vehicles`, `Zones`, and `Warnings` values that are also used in formulas.
- Cached values: values imported through `IMPORTRANGE` fallback formulas in the exported workbook.
- Unknown values: blank but referenced cells, especially `Settings!B17:B29` and `Settings!B38:B47`.
- Legacy formulas: formulas that exist only for display or old workbook behavior, such as `Calculator!M4`.
- Suspected copy errors: storage formulas pointing to blank per-row `Settings` cells instead of the global storage rate.

## Scope

User: broker/admin and finance owner.

Business question: what is the provisional current pricing baseline before changing SmartQuote formulas, and what must be confirmed before approval?

Minimum ready result: identify Excel variables, formulas, formula usage, known legacy references, and baseline outputs that SmartQuote must either reproduce or intentionally deviate from.

Sources:

- `F:\Downloads\Loads calculator 4.5 (Suleimanov) (1).xlsx`
- SmartQuote current implementation: `js/calculator.js`, `js/variables.js`
- Project docs: `docs/project-context.md`, `docs/pricing-engine-flow.md`, `docs/cost-breakdown-output-audit.md`

## Workbook Structure

| Sheet | Role | Notes |
| --- | --- | --- |
| `Calculator` | User input and final price | Contains route, vehicles, item rows, insurance, storage, final price. |
| `Checking` | Validation gate | `Calculator!M1` returns validation error unless `Checking!D39="GOOD"`. |
| `Calculations` | Main pricing model | Separate rows for volume and weight; separate Pickup, Delivery, Interstate blocks. |
| `Settings` | Approved variables | Values are imported from a donor Google Sheet through `IMPORTRANGE` fallback formulas. |
| `Labor` | Labor/time constants | Loading curve, wage per minute, driver cost per mile. |
| `Vehicles` | Vehicle reference | Capacity, payload, fuel, maintenance, per-unit mile costs. |
| `Zones` | Route distances | Zone-to-zone matrix, including intra-zone average distances. |
| `Warnings` | Item warning thresholds | Weight and dimension warning rules. |
| `History`, `Техзадание` | Supporting notes | Not part of active pricing formulas reviewed here. |

## Approved Settings Values

These values are formula-linked in the exported workbook, but still belong to the `PROVISIONAL BASELINE` until owner confirmation.

| Cell | Variable | Value | Unit | Formula usage |
| --- | --- | ---: | --- | --- |
| `Settings!B2` | Repair cost per cu ft | 0.1832 | USD / cu ft | `Calculations!BC4 = B4 * Settings!B2` |
| `Settings!B3` | Repair cost per lb | 0.043 | USD / lb | `Calculations!BC5 = B5 * Settings!B3` |
| `Settings!B4` | Insurance rate | 2.5% | % declared value | Visible approved setting; item formulas currently use item row insurance rate. |
| `Settings!B5` | Broker fixed fee for insurance | 15 | USD / insured item | `Calculator!J6:J37 = IF(I>0,H*I+Settings!B5,0)` |
| `Settings!B11` | Margin per mile per cu ft | 0 | USD | Present in settings; no direct active formula usage found in main pricing. |
| `Settings!B12` | Margin per mile per lb | 0 | USD | Present in settings; no direct active formula usage found in main pricing. |
| `Settings!B13` | Loading/unloading margin per cu ft | 1 | USD | Present in settings; no direct active formula usage found in main pricing. |
| `Settings!B14` | Loading/unloading margin per lb | 0.14 | USD | Used only in `Calculator!M4` legacy service-cost display. |
| `Settings!B15` | Margin rate | 35% | % | Applied to Pickup, Delivery, Interstate costs in `Calculations!W/AQ/BB`. |
| `Settings!B16` | Storage cost per cu ft per day | 0.0333333333 | USD | `Calculator!O6:O37 = volume * days * Settings!B16` |
| `Settings!B30` | Broker fee rate | 4% | % final price | `Calculations!BH4 = MAX(BG4:BG5)/(1-Settings!B30)` |
| `Settings!B31` | Dispatch fee per shipment | 3.50 | USD / stage | Pickup and Delivery use it; Interstate does not. |
| `Settings!B32` | Warehouse handling per cu ft | 0.28 | min / cu ft | Pickup and Delivery handling. |
| `Settings!B33` | Warehouse handling per lb | 0.10 | min / lb | Pickup and Delivery handling. |
| `Settings!B34` | Truck loading per cu ft | 0.60 | min / cu ft | Pickup loading; Delivery uses half. |
| `Settings!B35` | Truck loading per lb | 0.1125 | min / lb | Pickup loading; Delivery uses half. |
| `Settings!B36` | Management fee per completed shipment | 15 | USD / stage | Applied to Pickup and Delivery, not Interstate. |
| `Settings!B61` | Packaging per shipment | 6.32 | USD / shipment | Included in Pickup cost for volume and weight rows. |

## Baseline Classification Detail

| Classification | Items | Current handling |
| --- | --- | --- |
| Confirmed formula-linked values | `Settings!B2:B5`, `B15:B16`, `B30:B36`, `B61`; `Labor!A1:A7`, `B21:B24`; active `Vehicles` rows; active `Zones` matrix | Use for provisional formula reconstruction. |
| Cached values | Values returned by exported `IMPORTRANGE` fallback formulas in `Settings`, `Labor`, `Vehicles`, `Zones`, `Warnings` | Treat as current only after owner confirms cache is valid. |
| Unknown values | `Settings!B17:B29`, `Settings!B38:B47`; donor-only ranges `Settings!A40:B44`, `A49:C55` | Block migration until decoded or excluded. |
| Legacy formulas | `Calculator!M4`, unused margin settings `Settings!B11:B14`, imported donor scaffolding | Preserve for audit, do not implement as new SmartQuote logic without decision. |
| Suspected copy errors | Storage formulas for item rows that reference blank per-row `Settings` cells instead of `Settings!B16` | Treat as likely workbook copy drift; confirm with owner. |

## Labor Baseline

| Cell | Variable | Value | Unit | Usage |
| --- | --- | ---: | --- | --- |
| `Labor!A1` | Unloading time per cu ft | 0.5 | min / cu ft | Delivery unloading by volume. |
| `Labor!A2` | Packaging/loading/unloading per lb | 0.2 | min / lb | Pickup and Delivery by weight. |
| `Labor!A3` | Minimum loading time | 40 | min | Pickup min; Delivery min is `Labor!A3 - 10`. |
| `Labor!A4` | Wage per minute | 0.4763829167 | USD / min | Pickup and Delivery labor. |
| `Labor!A6` | Wage per mile at pickup/delivery | 0.6351772222 | USD / mile | Driving labor. |
| `Labor!A7` | Interstate driver cost per mile | 0.56825 | USD / mile | Interstate driver cost allocation. |
| `Labor!B21` | Pickup loading curve coefficient A | 205.57 | curve parameter | Pickup volume time. |
| `Labor!B22` | Pickup loading curve coefficient B | 144.87 | curve parameter | Pickup volume time. |
| `Labor!B23` | Pickup loading curve threshold | 80 | cu ft | After threshold linear formula applies. |
| `Labor!B24` | Threshold loading time | 73.13 | min | Base time after threshold. |

## Vehicle Baseline

| Vehicle | Excel capacity | SmartQuote capacity | Payload | Main mismatch notes |
| --- | ---: | ---: | ---: | --- |
| Sprinter 488 cu ft | 390.48 cu ft in Excel header `Volume, cu ft (80%)` | 488.1 cu ft | 3704 lb | Excel capacity appears already utilization-adjusted in column label, while SmartQuote uses full 488.1 for fit. |
| Box truck 16 ft | 640 cu ft | 800 cu ft | 4300 lb | Same physical/calculated utilization ambiguity. |
| Box truck 20 ft | 1200 cu ft | 1200 cu ft | 10000 lb | Match on volume. |
| Enterprise 26 ft | 1650 cu ft | 1650 cu ft | 8800 lb | Match on calculated capacity. |
| Penske 26 ft | 1650 cu ft | 1650 cu ft | 8800 lb | Active interstate vehicle in SmartQuote. |

Important: meeting discussion says a 26 ft truck physically holds about 1800 cu ft, but model uses 1650 cu ft as calculated capacity. Planned commercial utilization must be applied to 1650, not to 1800 again.

## Active Excel Formula Model

### Volume and Weight Selection

Excel calculates two pricing rows:

- `Calculations!4`: Volume model.
- `Calculations!5`: Weight model.

Final broker-fee base:

```text
Selected Price Excluding Broker Fee = MAX(Calculations!BG4:BG5)
Final Price Including Broker Fee = Selected Price Excluding Broker Fee / (1 - Broker Fee Rate)
Displayed Final Price = ROUNDUP(Final Price Including Broker Fee, nearest $10) + Storage
```

### Pickup Cost

```text
Pickup Cost =
  pickup distance * vehicle maintenance per mile
+ pickup distance * vehicle fuel per mile
+ max(pickup loading minutes, minimum loading minutes) * wage per minute * pickup crew
+ wage per mile * pickup distance * pickup crew
+ dispatch fee
+ management fee
+ warehouse handling
+ truck loading
+ packaging per shipment
```

Margin:

```text
Pickup Margin = Pickup Cost * Margin Rate
```

### Delivery Cost

```text
Delivery Cost =
  delivery distance * vehicle maintenance per mile
+ delivery distance * vehicle fuel per mile
+ max(delivery unloading minutes, minimum loading minutes - 10) * wage per minute * delivery crew
+ wage per mile * delivery distance * delivery crew
+ dispatch fee
+ management fee
+ warehouse handling
+ truck unloading
```

`Truck Unloading = Truck Loading / 2`.

Status: implemented in Excel and SmartQuote, but the business rationale for half-rate unloading is not documented. Treat as baseline rule until confirmed.

### Interstate Cost

```text
Interstate Cost =
  interstate miles * vehicle maintenance per mile per unit * order amount
+ interstate miles * vehicle fuel price per mile per unit * order amount
+ interstate driver cost per mile / vehicle capacity * interstate miles * order amount * interstate crew
```

`unit` is cu ft for volume row and lb for weight row.

Current gap: there is no route utilization coefficient and no Interstate Manager Fee.

### Damage / Repair

```text
Damage Surcharge by volume = order cu ft * repair cost per cu ft
Damage Surcharge by weight = order lb * repair cost per lb
```

Excel includes Damage Surcharge in Cost of Service, but outside Pickup Cost. Meeting decision suggests moving or allocating it primarily to Pickup for stage economics.

### Insurance / Protection

Excel item row:

```text
Insurance Premium = IF(item insurance rate > 0, item value * insurance rate + fixed fee, 0)
```

`Calculator!J38` is included in Cost of Service.

SmartQuote current Formula Sprint FVP logic applies fixed fee once per order, not once per item. This is an intentional newer SmartQuote rule and should not be overwritten by Excel without product decision.

## Cached Baseline Test Case

Workbook current input:

- Route: `NY Area -> CA South`
- Pickup distance: `34.83 mi`
- Interstate distance: `2800 mi`
- Delivery distance: `31.4 mi`
- Item: `12 x 12 x 3000 in`, qty `1`, weight `200 lb`
- Volume: `250 cu ft`
- Weight: `200 lb`
- Pickup crew: `2`
- Interstate crew: `1`
- Delivery crew: `2`
- Pickup/Delivery vehicle: `Sprinter 488 cu ft`
- Interstate vehicle: `Penske 26 ft`

Cached Excel output:

| Metric | Volume row | Weight row |
| --- | ---: | ---: |
| Pickup Cost | 459.16 | 169.11 |
| Delivery Cost | 340.00 | 145.27 |
| Interstate Cost | 703.96 | 105.59 |
| Damage | 45.80 | 8.60 |
| Cost of Service | 1548.92 | 428.57 |
| Margin | 526.09 | 146.99 |
| Price excl. Broker Fee | 2075.01 | 575.56 |
| Final incl. Broker Fee before rounding | 2161.47 | 599.54 |
| Displayed Final Price | 2170.00 | not selected |

Selected basis: volume.

## Baseline Risks

- Excel uses `Settings!B17:B29` and `Settings!B38:B47` in storage rows, but these cells are blank in the exported workbook.
- Excel imports Settings/Labor/Vehicles/Zones via `IMPORTRANGE` fallback formulas; exported values may be cached snapshots, not live donor truth.
- SmartQuote uses `marginRate = 30%`; the PROVISIONAL Excel baseline uses `35%`.
- SmartQuote active fuel calculation uses current `fuelPrices` plus surcharge, which differs from Excel vehicle fuel price cached values.
- SmartQuote calculates item-level packaging totals, but the active price path appears to include only `packagingPerShipment` inside Pickup cost.
