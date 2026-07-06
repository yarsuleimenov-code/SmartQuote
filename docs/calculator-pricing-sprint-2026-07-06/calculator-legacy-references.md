# Calculator Legacy References

## Baseline Status

Excel is a `PROVISIONAL BASELINE`. This file lists unknown values, legacy formulas, and suspected copy errors that block approval of the baseline.

## Finding

The exported Excel workbook contains active formulas that reference blank `Settings` cells. These cannot be migrated into SmartQuote as business variables until the owner confirms whether they are active, stale, hidden/imported, or shifted references.

## Blank Settings References

| Range | Usage | Observed formulas | Risk | Recommendation |
| --- | --- | --- | --- | --- |
| `Settings!B17:B29` | `Calculator!O7:O19` storage rows | `K row * N row * Settings!B17:B29` | Storage cost for rows 7-19 could be zero due to blank settings, not due to intentional zero rate. | Confirm whether every item row should use `Settings!B16`; likely formula copy drift. |
| `Settings!B38:B47` | `Calculator!O28:O37` storage rows | `K row * N row * Settings!B38:B47` | Same risk for ft-based item rows. | Confirm whether every item row should use `Settings!B16`; do not migrate blank cells. |
| `Settings!A40:B44` | Import fallback area | `IMPORTRANGE(...Settings!A40:B44...)` | Donor sheet may contain values not present in export. | Ask spreadsheet owner for donor sheet values or remove as legacy. |
| `Settings!A49:C55` | Import fallback area | `IMPORTRANGE(...Settings!A49:C55...)` | Same. | Same. |

## External / Cached References

The workbook contains formulas like:

```text
IFERROR(__xludf.DUMMYFUNCTION("IMPORTRANGE(...)"), fallback)
```

Affected sheets:

- `Settings`
- `Labor`
- `Vehicles`
- `Zones`
- `Warnings`

Meaning:

- The exported workbook is a cached/offline representation of a Google Sheets model.
- The visible values may be valid, but the true source of governance is the donor sheet.
- Any migration should store source, last reviewed date where available, and version.

## Formula Drift Risks

| Area | Risk | Impact |
| --- | --- | --- |
| Storage rows | Some rows use blank rates instead of `Settings!B16`. | Multi-item storage regression risk. |
| Margin settings `B11:B14` | Present but mostly unused in active final formula. `B14` appears only in legacy `Calculator!M4`. | Could be mistaken for active margin logic. |
| Vehicle volume labels | Excel `Vehicles!B` says `Volume, cu ft (80%)`; SmartQuote vehicle capacity may represent full calculated capacity for some vehicles. | Double application of utilization risk. |
| FVP fixed fee | Excel item rows apply fixed fee per insured row; SmartQuote applies once per order. | Do not overwrite newer SmartQuote behavior accidentally. |
| Fuel price | Excel cached fuel price differs from SmartQuote active `fuelPrices` with surcharge. | Baseline price mismatch. |

## Required Owner Follow-Up

1. Provide donor Google Sheet or confirm exported values are authoritative.
2. Confirm whether `Settings!B17:B29` and `B38:B47` are copy errors.
3. Confirm whether `Settings!B11:B14` are legacy and should remain hidden from active formula work.
4. Confirm vehicle capacity semantics: physical, calculated, or utilization-adjusted.
5. Confirm whether all item storage rows must use one global storage rate.
