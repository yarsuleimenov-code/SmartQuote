# Financial Output Contract v3

## Scope

`financialOutput` is an engine-level reporting contract under `calculationContract`.

It does not change customer price, production pricing, Route Economics v1/v2, Broker Fee, markup rate, fuel, storage, FVP, packaging, or activation mode.

Current activation mode remains `SHADOW`.

## Contract Structure

```text
financialOutput:
  contractVersion = financial-output-v3
  formulaVersion
  configurationVersion
  selectedBasis
  order
  stages
  routePair
  brokerFee
  actuals
  variance
  validationWarnings
```

Future UI must consume this contract directly and must not recalculate financial values.

## Cost Floors

```text
hardCostFloor =
incremental variable costs

fullyAllocatedCostFloor =
hardCostFloor
+ fixed cost allocation
+ mandatory shared cost allocation
```

Floor status:

```text
revenue >= fullyAllocatedCostFloor
-> STANDARD

hardCostFloor <= revenue < fullyAllocatedCostFloor
-> APPROVAL_REQUIRED

revenue < hardCostFloor
-> BLOCK
```

Floor status is reporting-only. It does not block quote calculation or customer pricing.

## Buy/Sell Separation

```text
buySide:
  variableCost
  fixedCostAllocation
  sharedCostAllocation
  directOperationalCost
  hardCostFloor
  fullyAllocatedCostFloor

sellSide:
  priceBeforeBrokerFee
  brokerFeeAmount
  netRevenueAfterBrokerFee
  finalCustomerPrice
```

Profitability:

```text
contributionAmount =
netRevenueAfterBrokerFee - variableCost

grossProfitAmount =
netRevenueAfterBrokerFee - fullyAllocatedCostFloor

markupAmount =
netRevenueAfterBrokerFee - operationalCost

markupPercent =
markupAmount / operationalCost

grossMarginPercent =
grossProfitAmount / netRevenueAfterBrokerFee
```

Markup is not gross margin. A `30%` markup does not equal a `30%` gross margin.

## Stage Outputs

Stages:

```text
PICKUP
INTERSTATE
DELIVERY
SHARED
```

Each stage exposes:

```text
operationalCost
variableCost
fixedCostAllocation
sharedCostAllocation
hardCostFloor
fullyAllocatedCostFloor
revenue
markupAmount
markupPercent
grossProfitAmount
grossMarginPercent
laborCost
laborMinutes
laborHours
laborCostPercent
financialFloorStatus
```

Stage operational costs reconcile to `order.buySide.directOperationalCost`.

Stage revenues reconcile to `order.sellSide.netRevenueAfterBrokerFee` within `$0.01`.

## Damage Reporting Allocation

Damage Reserve remains priced at order level.

```text
originalPricingAllocation = ORDER_LEVEL
reportingAllocation = PICKUP
```

This is reporting-only and does not change final price.

## Broker Fee Reconciliation

Broker Fee is calculated once from the existing gross-up flow.

```text
netRevenueAfterBrokerFee =
customerPriceBeforeRounding - brokerFeeAmount
```

The contract exposes:

```text
priceBeforeBrokerFee
brokerFeeRate
brokerFeeAmount
netRevenueAfterBrokerFee
effectiveMarkupAfterBrokerFee
effectiveGrossMarginAfterBrokerFee
```

No second Broker Fee or extra markup on Broker Fee is added.

## Actual Data Placeholders

Actuals are not available in the current engine.

```text
actuals:
  status = NOT_AVAILABLE
  pickupCost = null
  interstateCost = null
  deliveryCost = null
  routePairCost = null
  revenue = null
  grossProfit = null
  grossMarginPercent = null

variance:
  pickupCost = null
  interstateCost = null
  deliveryCost = null
  routePairCost = null
  revenue = null
  grossProfit = null
  grossMarginPercent = null
```

Do not return fake zero variance when actual data is unavailable.
