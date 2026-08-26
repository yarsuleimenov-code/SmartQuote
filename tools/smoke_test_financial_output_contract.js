const fs = require("fs");
const vm = require("vm");

function createLocalStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function approx(actual, expected, tolerance, message) {
  if (Math.abs(Number(actual) - Number(expected)) > tolerance) {
    throw new Error(`${message}: expected ${expected}, got ${actual}.`);
  }
}

function warningCodes(financialOutput) {
  return new Set((financialOutput.validationWarnings || []).map((warning) => warning.code));
}

function createContext(routeEconomicsMutator) {
  const localStorage = createLocalStorage();
  const context = { window: { localStorage }, localStorage, console };
  context.window.window = context.window;
  vm.createContext(context);

  [
    "js/zoneZipMap.js",
    "js/variables.js",
    "js/pricingConfig.js",
    "js/mockData.js",
    "js/calculator.js",
    "js/calculationContract.js",
  ].forEach((file) => vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file }));

  if (routeEconomicsMutator) {
    const config = context.window.PricingConfig.readRouteEconomics();
    context.window.PricingConfig.saveRouteEconomics(routeEconomicsMutator(config));
  }

  return context;
}

function calculate(quoteMutator, routeEconomicsMutator) {
  const context = createContext(routeEconomicsMutator);
  const quote = clone(context.window.CalculatorMockData);
  if (quoteMutator) quoteMutator(quote, context);
  return {
    context,
    result: context.window.PricingCalculator.calculateQuote(quote),
  };
}

function routeOperationalComponents(routeEconomics) {
  const components = routeEconomics?.orderOperationalComponents || {};
  return Number(components.fuel || 0)
    + Number(components.vehicleCost || 0)
    + Number(components.driver || 0)
    + Number(components.managerFee || 0);
}

function assertCommonContract(result) {
  const financialOutput = result.calculationContract.financialOutput;
  const order = financialOutput.order;
  const stages = financialOutput.stages;
  const brokerFee = financialOutput.brokerFee;

  assert(financialOutput.contractVersion === "financial-output-v3", "Expected Financial Output Contract v3.");
  assert(!("priceBeforeBrokerFee" in brokerFee), "Broker Fee must not expose ambiguous priceBeforeBrokerFee.");
  assert(!("netRevenueAfterBrokerFee" in brokerFee), "Broker Fee must expose net service/order revenue explicitly.");
  assert(!("priceBeforeBrokerFee" in order.sellSide), "Sell side must not expose ambiguous priceBeforeBrokerFee.");
  assert(result.totals.routeEconomicsActivationMode === "SHADOW", "Route Economics must remain in SHADOW.");

  assert(order.profitability.markupPercent !== 0.35, "35% markup must not be reported as 35% gross margin.");
  assert(order.buySide.hardCostFloor <= order.buySide.fullyAllocatedCostFloor, "Order hard floor must be <= fully allocated floor.");
  Object.values(stages).forEach((stage) => {
    assert(stage.hardCostFloor <= stage.fullyAllocatedCostFloor, `${stage.stage} hard floor must be <= fully allocated floor.`);
  });

  approx(
    brokerFee.brokerFeeAmount,
    brokerFee.brokerFeeBase * brokerFee.brokerFeeRate,
    0.01,
    "Broker Fee amount",
  );
  approx(
    brokerFee.netServiceRevenueAfterBrokerFee,
    brokerFee.brokerGrossedServicePrice - brokerFee.brokerFeeAmount,
    0.01,
    "Broker service revenue reconciliation",
  );
  approx(
    brokerFee.netOrderRevenueAfterBrokerFee,
    brokerFee.customerPriceBeforeRounding - brokerFee.brokerFeeAmount,
    0.01,
    "Broker order revenue reconciliation",
  );
  approx(brokerFee.reconciliation.delta, 0, 0.01, "Broker Fee must not be duplicated.");

  approx(financialOutput.reconciliation.cost.delta, 0, 0.01, "Stage plus order-level cost reconciliation.");
  approx(financialOutput.reconciliation.revenue.delta, 0, 0.01, "Stage plus order-level revenue reconciliation.");
  approx(financialOutput.reconciliation.brokerFee.delta, 0, 0.01, "Broker Fee reconciliation delta.");

  assert(financialOutput.stageRevenueAllocationMethod === "PROPORTIONAL_TO_FULLY_ALLOCATED_COST", "Expected explicit provisional revenue method.");
  assert(financialOutput.stageRevenueAllocationStatus === "PROVISIONAL_NOT_OWNER_APPROVED", "Expected provisional stage revenue status.");
  approx(
    Object.values(stages).reduce((sum, stage) => sum + stage.revenue, 0) + financialOutput.orderLevel.revenue,
    brokerFee.netOrderRevenueAfterBrokerFee,
    0.01,
    "Stage plus order-level revenue must reconcile.",
  );

  ["PICKUP", "DELIVERY"].forEach((stageKey) => {
    const stage = stages[stageKey];
    assert(stage.handlingLaborMinutes !== null, `${stageKey} handling labor minutes should be exposed.`);
    approx(stage.handlingLaborHours, stage.handlingLaborMinutes / 60, 0.01, `${stageKey} handling labor hours`);
    assert(stage.drivingLaborMinutes === null, `${stageKey} driving labor minutes should be null without approved source.`);
    assert(stage.totalLaborMinutes === null, `${stageKey} total labor minutes should be null when partial.`);
    assert(stage.totalLaborHours === null, `${stageKey} total labor hours should be null when partial.`);
    assert(stage.laborTimeStatus === "PARTIAL_HANDLING_ONLY", `${stageKey} should not label handling-only time as total labor.`);
  });

  assert(order.damageReserve.originalPricingAllocation === "ORDER_LEVEL", "Damage reserve original allocation should remain order-level.");
  assert(order.damageReserve.reportingAllocation === "PICKUP", "Damage reserve reporting allocation should be Pickup.");
  assert(result.totals.damageReserve === financialOutput.orderLevel.components.damageReserve.amount, "Damage Reserve must use explicit pricing-engine value.");
  assert(!warningCodes(financialOutput).has("DAMAGE_RESERVE_RESIDUAL_INFERENCE_ATTEMPT"), "Damage Reserve must not be inferred residually.");

  assert(financialOutput.actuals.status === "NOT_AVAILABLE", "Missing actuals must be NOT_AVAILABLE.");
  Object.entries(financialOutput.actuals).forEach(([key, value]) => {
    if (key !== "status") assert(value === null, `Actual ${key} should be null.`);
  });
  Object.entries(financialOutput.variance).forEach(([key, value]) => {
    assert(value === null, `Variance ${key} should be null.`);
  });

  const codes = warningCodes(financialOutput);
  assert(codes.has("PROVISIONAL_STAGE_REVENUE_ALLOCATION"), "Expected provisional stage revenue warning.");
  assert(codes.has("PARTIAL_LABOR_TIME_DATA"), "Expected partial labor-time warning.");

  return financialOutput;
}

const baseline = calculate();
const baselineResult = baseline.result;
const baselineFinancial = assertCommonContract(baselineResult);

assert(baselineResult.totals.finalPrice === 1510, "Production customer price must match the approved 35% margin baseline.");
assert(baselineResult.routeEconomicsAudit.currentPrice === 1510, "Production shadow price must match the approved 35% margin baseline.");
assert(baselineResult.routeEconomicsAudit.candidatePrice === 1780, "Route Economics v1 shadow price must match the approved 35% margin baseline.");
assert(baselineResult.routeEconomicsAudit.routeEconomicsV1Price === 1780, "Route Economics v1 shadow price must match the approved 35% margin baseline.");
assert(baselineResult.routeEconomicsAudit.routeEconomicsV2Price === 1640, "Route Economics v2 shadow price must match the approved 35% margin baseline.");

const v1Operational = routeOperationalComponents(baselineResult.routeEconomicsAudit.routeEconomicsV1);
const v2Operational = routeOperationalComponents(baselineResult.routeEconomicsAudit.routeEconomicsV2);
assert(v1Operational < baselineResult.routeEconomicsAudit.routeEconomicsV1.orderInterstateRevenue, "V1 operational cost must remain distinct from sell revenue.");
assert(v2Operational < baselineResult.routeEconomicsAudit.routeEconomicsV2.orderInterstateRevenue, "V2 operational cost must remain distinct from sell revenue.");

assert(baselineFinancial.orderLevel.components.protectionPlan.allocationStatus === "UNRESOLVED", "FVP policy must remain unresolved order-level allocation.");
assert(baselineFinancial.orderLevel.components.storage.allocationStatus === "UNRESOLVED", "Storage policy must remain unresolved order-level allocation.");
assert(baselineFinancial.orderLevel.components.accessFees.allocationStatus === "UNRESOLVED", "Access fee policy must remain unresolved order-level allocation.");
assert(warningCodes(baselineFinancial).has("UNRESOLVED_ORDER_LEVEL_ALLOCATION"), "Expected unresolved order-level warning.");

const active = calculate(null, (config) => ({ ...config, routeEconomicsActivationMode: "ACTIVE" }));
const activeResult = active.result;
const activeFinancial = activeResult.calculationContract.financialOutput;
assert(activeResult.totals.finalPrice === activeResult.routeEconomicsAudit.candidatePrice, "Simulated ACTIVE should use Route Economics v1 candidate price.");
assert(activeResult.stageBreakdown.interstate.operationalCost !== activeResult.stageBreakdown.interstate.total, "ACTIVE Interstate operational cost must not equal sell revenue.");
approx(
  activeResult.stageBreakdown.interstate.operationalCost,
  routeOperationalComponents(activeResult.routeEconomics),
  0.01,
  "ACTIVE Interstate operational cost must use explicit route operational components.",
);
assert(
  activeFinancial.stages.INTERSTATE.operationalCost !== activeFinancial.stages.INTERSTATE.revenue,
  "Financial output must not consume Interstate sell revenue as operational cost.",
);
assert(
  warningCodes(activeFinancial).has("INTERSTATE_SELL_REVENUE_DIFFERS_FROM_OPERATIONAL_COST"),
  "Expected warning when Interstate sell revenue differs from operational cost.",
);

const exclusive = calculate((quote) => {
  quote.options.exclusiveDelivery = true;
});
const exclusiveFinancial = assertCommonContract(exclusive.result);
assert(exclusive.result.totals.exclusiveDeliveryUplift > 0, "Exclusive delivery should expose service uplift.");
assert(exclusiveFinancial.orderLevel.components.exclusiveDeliveryUplift.amount > 0, "Exclusive delivery uplift should be order-level.");
assert(
  exclusiveFinancial.orderLevel.components.damageReserve.amount === baselineFinancial.orderLevel.components.damageReserve.amount,
  "Exclusive delivery uplift must not be classified as Damage Reserve.",
);

const adjusted = calculate((quote) => {
  quote.options.manualAdjustment = 100;
  quote.options.extraLaborPeople = 1;
  quote.options.extraLaborHours = 2;
});
const adjustedFinancial = assertCommonContract(adjusted.result);
assert(adjustedFinancial.orderLevel.components.manualAdjustment.amount === 100, "Manual adjustment must remain order-level.");
assert(adjustedFinancial.orderLevel.components.extraLabor.amount === 100, "Extra labor must remain order-level.");
assert(adjustedFinancial.brokerFee.quoteAdjustmentsOutsideBrokerFeeBase === 200, "Quote adjustments outside Broker Fee base should stay identifiable.");

const zeroAdditional = calculate((quote) => {
  quote.access.pickup = clone(baseline.context.window.CalculatorBlankQuote.access.pickup);
  quote.access.delivery = clone(baseline.context.window.CalculatorBlankQuote.access.delivery);
  quote.items.forEach((item) => {
    item.storageDays = 0;
    item.protectionPlan = "RV";
    item.protectionLegacyType = "Basic Liability";
    item.insurance = "Basic Liability";
    item.declaredValue = 0;
  });
});
const zeroFinancial = assertCommonContract(zeroAdditional.result);
assert(zeroFinancial.orderLevel.components.storage.amount === 0, "Zero storage should be explicit.");
assert(zeroFinancial.orderLevel.components.accessFees.amount === 0, "Zero access fees should be explicit.");
assert(zeroFinancial.orderLevel.components.protectionPlan.amount === 0, "Zero FVP should be explicit.");

const contract = baseline.context.window.CalculationContract;
assert(contract.financialFloorStatus(120, 80, 100) === "STANDARD", "Expected STANDARD status.");
assert(contract.financialFloorStatus(90, 80, 100) === "APPROVAL_REQUIRED", "Expected APPROVAL_REQUIRED status.");
assert(contract.financialFloorStatus(70, 80, 100) === "BLOCK", "Expected BLOCK status.");

console.log(JSON.stringify({
  status: "passed",
  prices: {
    production: baselineResult.totals.finalPrice,
    routeEconomicsV1: baselineResult.routeEconomicsAudit.routeEconomicsV1Price,
    routeEconomicsV2: baselineResult.routeEconomicsAudit.routeEconomicsV2Price,
  },
  routeEconomicsActivationMode: baselineResult.totals.routeEconomicsActivationMode,
  costReconciliationDelta: baselineFinancial.reconciliation.cost.delta,
  revenueReconciliationDelta: baselineFinancial.reconciliation.revenue.delta,
  brokerFeeReconciliationDelta: baselineFinancial.reconciliation.brokerFee.delta,
  validationWarnings: baselineFinancial.validationWarnings.map((warning) => warning.code),
}, null, 2));
