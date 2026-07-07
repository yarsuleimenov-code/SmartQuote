# Cost Breakdown v3

## Scope

Cost Breakdown v3 is a UI view over `result.calculationContract.financialOutput`.

It does not change pricing formulas, Route Economics v1/v2, Broker Fee logic, stage revenue allocation, configuration values, or activation mode.

`routeEconomicsActivationMode` remains `SHADOW`.

## Data Source

The UI consumes these contract sections only:

```text
financialOutput.order
financialOutput.stages
financialOutput.orderLevel
financialOutput.routePair
financialOutput.brokerFee
financialOutput.reconciliation
financialOutput.actuals
financialOutput.variance
financialOutput.validationWarnings
```

If `financialOutput` is missing, the page shows:

```text
Financial Output Contract is unavailable for this estimate.
Recalculate the estimate using the current formula version.
```

The UI must not rebuild values from legacy `totals`, `stageBreakdown`, or Route Economics audit fields.

## UI Sections

Cost Breakdown v3 renders:

- Provisional Stage Revenue Allocation notice.
- Order Summary cards.
- Stage Financials table.
- Broker Fee section.
- Cost Floors section.
- Order-Level Components table.
- Labor Time table.
- Route Economics section when contract data exists.
- Reconciliation section.
- Validation Warnings grouped by level.
- Quoted vs Actual placeholder.
- Financial Output Contract payload for audit.

## Stage Table Mapping

```text
Operational Cost -> stage.operationalCost
Allocated Revenue -> stage.revenue
Gross Profit -> stage.grossProfitAmount
Gross Margin -> stage.grossMarginPercent
Markup -> stage.markupPercent
Labor Cost -> stage.laborCost
Handling Hours -> stage.handlingLaborHours
Floor Status -> stage.financialFloorStatus
```

Order Level uses:

```text
financialOutput.orderLevel.operationalCost
financialOutput.orderLevel.revenue
```

Order Level gross profit, gross margin, and markup are displayed as `—` unless the contract supplies explicit values.

## Provisional Revenue Warning

The UI always shows:

```text
Stage revenue is allocated provisionally in proportion to fully allocated cost.
It is not approved branch revenue and must not be used for payroll or accounting.
```

It also displays:

```text
stageRevenueAllocationMethod
stageRevenueAllocationStatus
```

## Order-Level Components

All components from `financialOutput.orderLevel.components` remain in the Order Level table.

Unresolved components such as FVP, storage, access fees, manual adjustment, extra labor, and exclusive delivery uplift are not merged into Pickup, Interstate, Delivery, or Shared.

`UNRESOLVED` is displayed visibly.

## Labor-Time Limitation

Pickup and Delivery display handling time separately:

```text
handlingLaborMinutes
handlingLaborHours
drivingLaborMinutes
totalLaborMinutes
totalLaborHours
laborTimeStatus
```

When `laborTimeStatus = PARTIAL_HANDLING_ONLY`, the UI shows:

```text
Only handling time is available. Driving time is not included.
```

Handling hours are not labelled as total labor hours.

## Broker Fee

The Broker Fee section maps directly from `financialOutput.brokerFee`:

```text
brokerFeeBase
brokerGrossedServicePrice
brokerFeeRate
brokerFeeAmount
netServiceRevenueAfterBrokerFee
netOrderRevenueAfterBrokerFee
additionalChargesOutsideBrokerFeeBase
quoteAdjustmentsOutsideBrokerFeeBase
customerPriceBeforeRounding
finalCustomerPrice
reconciliation.delta
```

The UI does not calculate Broker Fee.

## Route Economics

When `financialOutput.routePair` exists, the UI displays Route Pair, direction, selected basis, utilization, planned capacity, revenue allocation, route pair revenue, direction floor/revenue, and shadow comparison prices.

When mode is `SHADOW`, the UI shows:

```text
Shadow calculation only. Customer price is still based on production pricing.
```

The UI does not imply v2 is active.

## Reconciliation

The page displays contract reconciliation values:

```text
cost.stageOperationalCost
cost.orderLevelOperationalCost
cost.orderDirectOperationalCost
cost.delta

revenue.stageRevenue
revenue.orderLevelRevenue
revenue.netOrderRevenueAfterBrokerFee
revenue.delta

brokerFee.delta
```

Status rule:

```text
abs(delta) <= 0.01 -> Reconciled
abs(delta) > 0.01 -> Reconciliation Error
```

Small non-zero deltas are still displayed.

## Actuals

When `actuals.status = NOT_AVAILABLE`, the UI shows:

```text
Actual completed-trip financial data is not available.
Quoted-vs-actual variance will appear after actual cost integration.
```

Null actual and variance fields render as `—`, not `$0`.
