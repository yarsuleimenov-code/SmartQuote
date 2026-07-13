# Actual Financial Review UI v1

## Scope

Status: `IMPLEMENTED`.

Actual Financial Review UI v1 is presented inside Cost Breakdown v4. The UI version change did not alter the Actual Financial Contract or review calculations.

It displays completed-trip actual data and quoted-vs-actual variance using the existing contract functions:

```text
normalizeActualFinancialRecord(rawActualRecord)
buildQuotedVsActualVariance(financialOutput, actualFinancialRecord)
buildFinancialReview(financialOutput, rawActualRecord)
```

The UI does not calculate actual totals, variance, gross profit, gross margin, reconciliation, or favorable/unfavorable statuses.

Browser QA status: `PASSED`.

It does not provide an Actual Trip Input Form, actual record editing, actual record persistence workflow, or external actual-data integration.

## Data Flow

```text
Selected Draft or Estimate Snapshot
-> Financial Output Contract
-> optional Actual Financial Record
-> buildFinancialReview()
-> Actual vs Quoted UI
```

Actual record lookup order:

```text
snapshot.actualFinancialRecord
snapshot.result.actualFinancialRecord
draft.actualFinancialRecord
null
```

Quoted and actual data remain separate. `calculationContract.financialOutput` remains immutable.

Quoted values must not be used as actual completed-trip values.

## Status Behavior

```text
NOT_AVAILABLE -> neutral compact placeholder
PARTIAL -> warning, variance shown only where contract values exist
COMPLETE -> success, complete and reconciled
INVALID -> critical, audit-only and not decision-ready
```

`INVALID` opens actual reconciliation and actual validation warnings by default.

## Rendered Sections

```text
Status Banner
Total Financial Comparison
Stage Cost Comparison
Actual Revenue
Actual Stage Details
Actual Order-Level Costs
Actual Cost and Revenue Reconciliation
Actual Validation Warnings
Actual Financial Record Metadata
```

## Source Mapping

Stage Cost Comparison uses:

```text
financialReview.quotedVsActual.variance.stages
```

Total Financial Comparison uses:

```text
financialReview.quotedVsActual.variance.totals
```

Actual Revenue uses:

```text
financialReview.actualFinancialRecord.revenue
```

Actual Stage Details use:

```text
financialReview.actualFinancialRecord.stages.PICKUP
financialReview.actualFinancialRecord.stages.INTERSTATE
financialReview.actualFinancialRecord.stages.DELIVERY
financialReview.actualFinancialRecord.stages.SHARED
```

Actual Order-Level Costs use:

```text
financialReview.actualFinancialRecord.orderLevel
```

Actual Reconciliation uses:

```text
financialReview.quotedVsActual.reconciliation
```

Warnings use both:

```text
financialReview.actualFinancialRecord.validationWarnings
financialReview.quotedVsActual.validationWarnings
```

Warnings are not deduplicated by code because context can differ.

## Revenue Rule

Collected revenue is separate from invoiced revenue.

The UI does not use invoiced revenue as a fallback when collected revenue is unavailable.

When collected revenue is `null`, the UI displays:

```text
Collected revenue is unavailable.
Actual gross profit and gross margin cannot be calculated.
```

## Missing Values

`null` values render as:

```text
—
```

Missing values are not shown as `$0`.

## Out of Scope

No external integration, import UI, Actual Trip Input Form, manual actual-cost entry, actual record editing, actual record persistence workflow, Route Economics activation, pricing change, payroll allocation, branch accounting, or dashboard reporting is included.

Future actual data should come from:

```text
Form Inputs
Variables
References
```
