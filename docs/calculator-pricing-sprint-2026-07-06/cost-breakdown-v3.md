# Cost Breakdown v3

Status: HISTORICAL UI CONTRACT. Superseded for current presentation by `docs/cost-breakdown-v4.md`. Financial Output Contract v3 remains current and unchanged.

## Scope

Cost Breakdown v3 is a UI view over `result.calculationContract.financialOutput`.

It does not change pricing formulas, Route Economics v1/v2, Broker Fee logic, stage revenue allocation, configuration values, actual-data contracts, or activation mode.

`routeEconomicsActivationMode` remains `SHADOW`.

CEO Preview: Route Economics is an audit/shadow layer. It shows Route Economics impact for executive review, but it does not change production quote price, estimate generation price, or customer-facing estimate document price.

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

## Information Architecture

The page now renders in this order:

1. Page header with review source, record, draft/snapshot mode, estimate ID, customer, route, formula version, and calculation mode.
2. Price Storyline.
3. Price Composition.
4. Financial Health.
5. CEO Preview: Route Economics.
6. Stage Economics.
7. Component Margin Treatment.
8. Actual vs Quoted Financial Review.
9. Financial Audit.

The first screen explains the customer price before showing detailed audit tables.

## Price Storyline

The top financial section displays this sequence from contract fields:

```text
Operational Cost
+ Additional Charges
+ Quote Adjustments
+ Markup
+ Broker Fee Gross-up
= Customer Price before Rounding
+ Rounding Adjustment
= Final Customer Price
```

Source mapping:

```text
Operational Cost -> order.buySide.directOperationalCost
Additional Charges -> order.sellSide.additionalChargesOutsideBrokerFeeBase
Quote Adjustments -> order.sellSide.quoteAdjustmentsOutsideBrokerFeeBase
Markup -> order.profitability.markupAmount
Broker Fee Gross-up -> brokerFee.brokerFeeAmount
Customer Price before Rounding -> order.sellSide.customerPriceBeforeRounding
Rounding Adjustment -> orderLevel.components.rounding.amount
Final Customer Price -> order.sellSide.finalCustomerPrice
```

The UI labels markup as markup. It does not call markup `Margin`.

## Price Composition

Operational Cost displays:

```text
Pickup
Interstate
Delivery
Shared
Order Level
Total Operational Cost
```

Additional and Order-Level Components displays every component from:

```text
financialOutput.orderLevel.components
```

In the primary composition block, components with:

```text
amount = 0
priceImpact = false
```

are hidden to reduce visual noise. A compact inactive-count message is shown instead.

The full component list, including zero-value components, remains available in `Financial Audit -> Order-Level Components`.

Revenue and Profitability displays:

```text
Net Order Revenue after Broker Fee
Markup Amount
Markup Rate
Gross Profit
Gross Margin
Contribution Amount
Contribution Margin
Final Customer Price
```

Markup and Gross Margin are visually and terminologically separate.

## Financial Health

Financial Health displays:

```text
Hard Cost Floor
Fully Allocated Cost Floor
Net Order Revenue
Gross Profit
Gross Margin
Financial Floor Status
```

The UI includes this limitation:

```text
Financial floor statuses are reporting-only and do not block quoting.

## CEO Preview: Route Economics

Status: `IMPLEMENTED`.

CEO Preview displays Route Economics shadow values without activating Route Economics for production pricing.

Displayed values:

```text
Production Price
Route Economics v1 Shadow Price
Route Economics v2 Shadow Price
CEO Preview Price
Delta vs Production
Activation Mode: SHADOW / CEO_PREVIEW
```

The section also displays:

```text
Interstate Manager Fee
Route Utilization
Round-Trip Direction Balancing
```

Interstate Manager Fee shows Route Pair, Direction, Fee Type, Configured Fee, Applied Fee, and Application Level. The UI explicitly states that the fee is applied once per route pair, not once per order.

Route Utilization shows vehicle capacity, planned utilization, planned commercial capacity, order volume, utilization impact, and fallback utilization.

Round-Trip Direction Balancing shows outbound/return direction context, current and opposite direction load, revenue allocation share, balancing adjustment, and impact on Route Economics price.
```

## Stage Economics

The stage table remains available below the primary pricing explanation.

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

Order Level gross profit, gross margin, and markup are displayed as a dash unless the contract supplies explicit values.

The visible provisional warning is:

```text
Stage revenue allocation is provisional.
Not approved for payroll or branch accounting.
```

The UI also displays:

```text
stageRevenueAllocationMethod
stageRevenueAllocationStatus
```

## Route Stage Details

Pickup, Interstate, and Delivery each have a collapsible detail block for available cost components and labor information.

These details are secondary. They do not appear before the price explanation.

Because the current Financial Output Contract does not expose detailed stage component breakdown, the detail blocks use only available contract fields:

```text
Operational Cost
Allocated Revenue
Hard Cost Floor
Fully Allocated Cost Floor
Gross Profit
Gross Margin
Markup
Labor Cost
Handling Hours
Labor Time Status
Floor Status
```

The UI does not show empty `No component details available` placeholders.

## Human-Readable Labels

The UI formats technical identifiers for display only. Contract field names are not changed.

Supported input formats:

```text
camelCase
snake_case
UPPER_SNAKE_CASE
```

Examples:

```text
damageReserve -> Damage Reserve
protectionPlan -> Protection Plan
accessFees -> Access Fees
PARTIAL_HANDLING_ONLY -> Partial Handling Only
```

## Order-Level Components

All components from `financialOutput.orderLevel.components` remain in the audit table.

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
Driving time is not included, so these values are not full route labor time.

## Component Margin Treatment

Status: `IMPLEMENTED`.

The Component Margin Treatment table shows how major price components are treated in production pricing and financial reporting.

Rows include:

```text
Pickup
Interstate
Delivery
Protection Plan / Insurance
Damage Surcharge
Broker Fee
Additional Charges
Quote Adjustments
```

Protection Plan / Insurance and Damage Surcharge are visible, but their margin treatment is not production-approved. Current production behavior shows them as included in service cost / financial reporting, not separately marked up in the production formula.

Broker Fee is documented as a sell-side deduction / commission, not an operational cost stage. It does not receive separate stage margin.

## Financial Audit

Technical details are grouped below the main pricing explanation:

```text
Broker Fee
Order-Level Components
Labor Time
Cost and Revenue Reconciliation
Validation Warnings
Route Economics
Financial Output Contract Payload
```

Raw contract payload remains the last audit block.

Default accordion behavior:

```text
Stage Economics table -> collapsed
Route Stage Details -> collapsed
Broker Fee -> collapsed
Order-Level Components -> collapsed
Labor Time -> collapsed
Route Economics -> collapsed
Financial Output Contract Payload -> collapsed
```

Reconciliation opens automatically only when any reconciliation delta is greater than `$0.01`.

Validation Warnings opens automatically only for `warning` or `critical` levels. `reporting_only` warnings do not auto-open the audit block.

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

UI labels:

```text
Broker Fee Amount -> brokerFee.brokerFeeAmount
Expected Net Revenue after Broker Fee -> brokerFee.reconciliation.netOrderRevenueAfterBrokerFee
Actual Net Revenue after Broker Fee -> brokerFee.netOrderRevenueAfterBrokerFee
Reconciliation Delta -> brokerFee.reconciliation.delta
```

The UI does not calculate Broker Fee.

Broker Fee Amount and Reconciliation Delta are separate audit values. A `$0.00` reconciliation delta means the broker fee reconciles; it does not mean Broker Fee Amount is zero.

Gross margin is calculated after broker fee deduction.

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

## Actual vs Quoted

Status: `IMPLEMENTED`.

The page now renders the Actual vs Quoted Financial Review UI from the existing contract adapter:

```text
CalculationContract.buildFinancialReview(financialOutput, rawActualRecord)
```

Actual records are read in this order:

```text
snapshot.actualFinancialRecord
snapshot.result.actualFinancialRecord
draft.actualFinancialRecord
null
```

The UI keeps quoted and actual data separate. It does not mutate `calculationContract.financialOutput` or the raw actual record.

Quoted values must not be used as actual completed-trip values.

Supported statuses:

```text
NOT_AVAILABLE
PARTIAL
COMPLETE
INVALID
```

When actual data is missing, the UI shows the compact state:

```text
Actual completed-trip financial data is not available.
Actual vs Quoted analysis will appear after actual financial data is attached.
```

The missing-data state does not show empty metric cards.

When actual data exists, the section displays:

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

Variance values, actual totals, gross profit, gross margin, reconciliation, and favorable/unfavorable statuses are supplied by the contract. The UI formats and displays them only.

Collected revenue is displayed separately from invoiced revenue. If collected revenue is unavailable, the UI shows:

```text
Collected revenue is unavailable.
Actual gross profit and gross margin cannot be calculated.
```

Invalid actual data opens reconciliation and warnings by default and is marked as audit-only, not decision-ready.

Browser QA status: `PASSED`.

Not implemented in this page:

```text
Actual Trip Input Form
actual record save/edit workflow
external actual-data integrations
branch accounting
payroll use
```
