# Actual Financial Contract v1

## Purpose

Status: `IMPLEMENTED`.

Actual trip financial data is represented as a separate overlay on top of the immutable quoted Financial Output Contract v3.

Quoted values remain in:

```text
calculationContract.financialOutput
```

Actual completed-trip data is normalized into:

```text
actualFinancialRecord
```

Quoted-vs-actual comparison is returned as:

```text
financialReview:
  quotedFinancialOutput
  actualFinancialRecord
  quotedVsActual
```

The actual overlay must not overwrite or recalculate a frozen estimate snapshot.

Quoted values are not actual values. They may be used only as the immutable comparison baseline.

## Actual Record

```text
actualFinancialRecord:
  contractVersion = actual-financial-record-v1
  recordId
  orderId
  estimateId
  tripId
  source
  sourceRecordId
  sourceVersion
  importedAt
  completedAt
  currency
  status
  stages
  orderLevel
  revenue
  totalCost
  reportedTotalCost
  reconciliation
  validationWarnings
```

The canonical adapter is:

```text
normalizeActualFinancialRecord(rawActualRecord)
```

Source-specific field names must be mapped before the variance engine consumes the record.

Current actual-data input status:

```text
Actual Trip Input Form: NOT IMPLEMENTED
actual record save/edit workflow: NOT IMPLEMENTED
external actual-data integration: NOT IMPLEMENTED
```

Expected future actual-data sources:

```text
Form Inputs
approved Variables
approved References
```

External database, Kommo, Spoke, CRM, TMS, or Google Sheets integrations are not required for the current MVP.

## Status Rules

| Status | Meaning |
| ------ | ------- |
| NOT_AVAILABLE | No actual financial record exists. |
| PARTIAL | A record exists, but required stage cost or collected revenue data is missing. |
| COMPLETE | Required stage costs and collected revenue are available and reconciled. |
| INVALID | Identifier, currency, numeric value, or reconciliation validation failed. |

Missing values remain `null`. They are not converted to zero for completeness or variance.

## Stage Costs

Supported stages:

```text
PICKUP
INTERSTATE
DELIVERY
SHARED
```

Each stage exposes:

```text
operationalCost
laborCost
fuelCost
vehicleCost
driverCost
handlingCost
managementCost
tolls
parking
otherCost
totalCost
sourceStatus
```

`totalCost` is either the supplied stage total or the sum of available cost components. Missing components remain `null`; the stage can still be `PARTIAL`.

## Order-Level Costs

Order-level actuals stay order-level unless Product approves an allocation policy:

```text
protectionPlanCost
storageCost
accessCost
damageCost
claimCost
manualAdjustment
otherCost
totalCost
```

They are not automatically allocated to Pickup, Interstate, Delivery, or Shared.

## Revenue

Actual revenue separates invoiced and collected amounts:

```text
invoicedRevenue
collectedRevenue
refunds
discounts
chargebacks
brokerFee
netActualRevenue
revenueStatus
```

Canonical net revenue:

```text
netActualRevenue =
collectedRevenue
- refunds
- chargebacks
- brokerFee
```

`invoicedRevenue` is not treated as collected revenue.

## Variance Convention

```text
costVariance = actualCost - quotedCost
```

Positive cost variance means actual cost exceeded quote and is unfavorable.

```text
revenueVariance = actualNetRevenue - quotedNetRevenue
```

Positive revenue variance means actual revenue exceeded quote and is favorable.

```text
actualGrossProfit =
actualNetRevenue - actualTotalCost
```

```text
grossProfitVariance =
actualGrossProfit - quotedGrossProfit
```

```text
actualGrossMargin =
actualGrossProfit / actualNetRevenue
```

```text
grossMarginVariance =
actualGrossMargin - quotedGrossMargin
```

Variance rows expose:

```text
quotedValue
actualValue
absoluteVariance
variancePercent
status
```

Statuses:

```text
FAVORABLE
UNFAVORABLE
ON_TARGET
NOT_AVAILABLE
```

Default classification tolerance:

```text
monetary = 1.00 USD
percentage = 0.5%
```

Tolerance affects only classification, not values.

## Reconciliation

Actual cost reconciliation:

```text
sum(actual stage total costs)
+ actual order-level total cost
= actual total cost
```

Actual revenue reconciliation:

```text
collectedRevenue
- refunds
- chargebacks
- brokerFee
= netActualRevenue
```

Tolerance:

```text
0.01 USD
```

Failure sets the actual record to `INVALID` and adds a validation warning.

## Validation Warnings

Supported warning codes:

```text
ACTUAL_IDENTIFIER_MISMATCH
ACTUAL_CURRENCY_MISMATCH
ACTUAL_STAGE_DATA_PARTIAL
ACTUAL_REVENUE_NOT_COLLECTED
ACTUAL_COST_RECONCILIATION_FAILURE
ACTUAL_REVENUE_RECONCILIATION_FAILURE
NEGATIVE_ACTUAL_COST
MISSING_COMPLETION_DATE
MISSING_TRIP_ID
QUOTED_ACTUAL_VERSION_MISMATCH
```

Warnings are reporting-only for customer pricing. They do not mutate quoted price, Route Economics, or estimate snapshots.

## Future Integration Boundary

Future form or external sources should provide raw actual records through a source-specific adapter, then call:

```text
normalizeActualFinancialRecord(rawActualRecord)
buildQuotedVsActualVariance(financialOutput, actualFinancialRecord)
buildFinancialReview(financialOutput, rawActualRecord)
```

The variance model must not depend on form, TMS, CRM, spreadsheet, or database-specific field names.
