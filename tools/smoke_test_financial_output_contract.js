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

const quote = clone(context.window.CalculatorMockData);
const result = context.window.PricingCalculator.calculateQuote(quote);
const financialOutput = result.calculationContract.financialOutput;
const order = financialOutput.order;
const stages = financialOutput.stages;
const brokerFee = financialOutput.brokerFee;

assert(financialOutput.contractVersion === "financial-output-v3", "Expected Financial Output Contract v3.");
assert(result.totals.finalPrice === 1470, "Production customer price must remain unchanged.");
assert(result.routeEconomicsAudit.currentPrice === 1470, "Production shadow price must remain unchanged.");
assert(result.routeEconomicsAudit.candidatePrice === 1720, "Route Economics v1 shadow price must remain unchanged.");
assert(result.routeEconomicsAudit.routeEconomicsV2Price === 1580, "Route Economics v2 shadow price must remain unchanged.");
assert(result.totals.routeEconomicsActivationMode === "SHADOW", "Route Economics must remain in SHADOW.");

assert(order.profitability.markupPercent !== 0.3, "30% markup must not be reported as 30% gross margin.");
approx(order.profitability.grossMarginPercent, 0.3007973356, 0.000001, "Expected effective gross margin after broker fee.");
assert(order.buySide.hardCostFloor <= order.buySide.fullyAllocatedCostFloor, "Order hard floor must be <= fully allocated floor.");
Object.values(stages).forEach((stage) => {
  assert(stage.hardCostFloor <= stage.fullyAllocatedCostFloor, `${stage.stage} hard floor must be <= fully allocated floor.`);
});

assert(context.window.CalculationContract.financialFloorStatus(120, 80, 100) === "STANDARD", "Expected STANDARD status.");
assert(context.window.CalculationContract.financialFloorStatus(90, 80, 100) === "APPROVAL_REQUIRED", "Expected APPROVAL_REQUIRED status.");
assert(context.window.CalculationContract.financialFloorStatus(70, 80, 100) === "BLOCK", "Expected BLOCK status.");

approx(
  brokerFee.netRevenueAfterBrokerFee,
  brokerFee.customerPriceBeforeRounding - brokerFee.brokerFeeAmount,
  0.01,
  "Broker Fee reconciliation",
);
approx(brokerFee.reconciliation.delta, 0, 0.01, "Broker Fee must not be duplicated.");

const stageOperationalCost = Object.values(stages).reduce((sum, stage) => sum + stage.operationalCost, 0);
approx(stageOperationalCost, result.totals.operationalCost, 0.01, "Stage operational costs must reconcile to order operational cost.");

const stageRevenue = Object.values(stages).reduce((sum, stage) => sum + stage.revenue, 0);
approx(stageRevenue, order.sellSide.netRevenueAfterBrokerFee, 0.01, "Stage revenues must reconcile to order net revenue.");

Object.values(stages).forEach((stage) => {
  approx(stage.laborHours, stage.laborMinutes / 60, 0.01, `${stage.stage} labor hours`);
});

assert(order.damageReserve.originalPricingAllocation === "ORDER_LEVEL", "Damage reserve original allocation should remain order-level.");
assert(order.damageReserve.reportingAllocation === "PICKUP", "Damage reserve reporting allocation should be Pickup.");
assert(result.totals.finalPrice === 1470, "Damage reporting allocation must not change final price.");

assert(financialOutput.actuals.status === "NOT_AVAILABLE", "Missing actuals must be NOT_AVAILABLE.");
Object.entries(financialOutput.actuals).forEach(([key, value]) => {
  if (key !== "status") assert(value === null, `Actual ${key} should be null.`);
});
Object.entries(financialOutput.variance).forEach(([key, value]) => {
  assert(value === null, `Variance ${key} should be null.`);
});

console.log(JSON.stringify({
  status: "passed",
  finalPrice: result.totals.finalPrice,
  routeEconomicsActivationMode: result.totals.routeEconomicsActivationMode,
  hardCostFloor: order.buySide.hardCostFloor,
  fullyAllocatedCostFloor: order.buySide.fullyAllocatedCostFloor,
  stageOperationalCost,
  stageRevenue,
  netRevenueAfterBrokerFee: order.sellSide.netRevenueAfterBrokerFee,
  brokerFeeAmount: brokerFee.brokerFeeAmount,
  grossMarginPercent: order.profitability.grossMarginPercent,
  markupPercent: order.profitability.markupPercent,
}, null, 2));
