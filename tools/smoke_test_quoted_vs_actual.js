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

function warningCodes(record) {
  return new Set((record.validationWarnings || []).map((warning) => warning.code));
}

function createContext() {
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

  return context;
}

function actualFixture(overrides = {}) {
  return {
    contractVersion: "actual-financial-record-v1",
    recordId: "actual-001",
    orderId: "order-001",
    estimateId: "estimate-001",
    tripId: "trip-001",
    source: "CONTROLLED_FIXTURE",
    sourceRecordId: "fixture-001",
    sourceVersion: "test-v1",
    importedAt: "2026-07-07T12:00:00.000Z",
    completedAt: "2026-07-06T22:00:00.000Z",
    currency: "USD",
    stages: {
      PICKUP: { laborCost: 150, fuelCost: 25, vehicleCost: 40, driverCost: 60, totalCost: 275 },
      INTERSTATE: { fuelCost: 250, vehicleCost: 90, driverCost: 120, totalCost: 460 },
      DELIVERY: { laborCost: 120, fuelCost: 20, vehicleCost: 35, driverCost: 55, totalCost: 230 },
      SHARED: { managementCost: 0, totalCost: 0 },
    },
    orderLevel: {
      damageCost: 20,
      protectionPlanCost: 0,
      storageCost: 0,
      accessCost: 0,
      otherCost: 0,
      totalCost: 20,
    },
    revenue: {
      invoicedRevenue: 1410,
      collectedRevenue: 1400,
      refunds: 0,
      discounts: 0,
      chargebacks: 0,
      brokerFee: 0,
    },
    totalCost: 985,
    ...overrides,
  };
}

const context = createContext();
const quote = clone(context.window.CalculatorMockData);
const result = context.window.PricingCalculator.calculateQuote(quote);
const financialOutput = result.calculationContract.financialOutput;
const contract = context.window.CalculationContract;
const quotedNetRevenue = financialOutput.brokerFee.netOrderRevenueAfterBrokerFee;

assert(result.totals.finalPrice === 1510, "Production customer price must match the approved 35% margin baseline.");
assert(result.routeEconomicsAudit.currentPrice === 1510, "Production shadow price must match the approved 35% margin baseline.");
assert(result.routeEconomicsAudit.routeEconomicsV1Price === 1780, "Route Economics v1 shadow price must match the approved 35% margin baseline.");
assert(result.routeEconomicsAudit.routeEconomicsV2Price === 1640, "Route Economics v2 shadow price must match the approved 35% margin baseline.");
assert(result.totals.routeEconomicsActivationMode === "SHADOW", "Route Economics must remain in SHADOW.");

const frozenQuote = JSON.stringify(financialOutput);
const favorableRaw = actualFixture({
  revenue: {
    invoicedRevenue: result.totals.finalPrice,
    collectedRevenue: quotedNetRevenue,
    refunds: 0,
    discounts: 0,
    chargebacks: 0,
    brokerFee: 0,
  },
});
const favorableReview = contract.buildFinancialReview(financialOutput, favorableRaw);
assert(JSON.stringify(financialOutput) === frozenQuote, "Actual overlay must not mutate quoted financial output.");
assert(favorableReview.quotedFinancialOutput !== financialOutput, "Quoted output must be cloned into the review overlay.");
assert(favorableReview.actualFinancialRecord.status === "COMPLETE", "Favorable fixture should normalize as COMPLETE.");
assert(favorableReview.quotedVsActual.status === "COMPLETE", "Favorable fixture should produce COMPLETE variance.");
assert(favorableReview.actualFinancialRecord.revenue.netActualRevenue === quotedNetRevenue, "Collected revenue should drive net actual revenue.");
assert(favorableReview.actualFinancialRecord.revenue.invoicedRevenue !== favorableReview.actualFinancialRecord.revenue.netActualRevenue, "Invoiced revenue must not be treated as collected revenue.");
assert(favorableReview.quotedVsActual.variance.totals.totalCost.absoluteVariance < 0, "Cost variance must use actual - quoted.");
assert(favorableReview.quotedVsActual.variance.totals.totalCost.status === "FAVORABLE", "Lower actual cost should be favorable.");
approx(favorableReview.quotedVsActual.variance.totals.netRevenue.absoluteVariance, 0, 0.01, "Equal collected revenue should be on target.");
assert(favorableReview.quotedVsActual.variance.totals.netRevenue.status === "ON_TARGET", "Equal collected revenue should be on target.");
approx(
  favorableReview.quotedVsActual.actual.grossProfit,
  favorableReview.quotedVsActual.actual.netRevenue - favorableReview.quotedVsActual.actual.totalCost,
  0.01,
  "Actual gross profit",
);
approx(
  favorableReview.quotedVsActual.actual.grossMargin,
  favorableReview.quotedVsActual.actual.grossProfit / favorableReview.quotedVsActual.actual.netRevenue,
  0.0001,
  "Actual gross margin",
);
approx(favorableReview.quotedVsActual.reconciliation.cost.delta, 0, 0.01, "Favorable cost reconciliation.");
approx(favorableReview.quotedVsActual.reconciliation.revenue.delta, 0, 0.01, "Favorable revenue reconciliation.");

const unfavorableRaw = actualFixture({
  recordId: "actual-002",
  stages: {
    PICKUP: { laborCost: 200, fuelCost: 30, vehicleCost: 50, driverCost: 75, totalCost: 355 },
    INTERSTATE: { fuelCost: 470, vehicleCost: 180, driverCost: 275, totalCost: 925 },
    DELIVERY: { laborCost: 170, fuelCost: 35, vehicleCost: 55, driverCost: 80, totalCost: 340 },
    SHARED: { managementCost: 0, totalCost: 0 },
  },
  orderLevel: { damageCost: 80, protectionPlanCost: 0, storageCost: 0, accessCost: 0, otherCost: 0, totalCost: 80 },
  totalCost: 1700,
  revenue: {
    invoicedRevenue: 1290,
    collectedRevenue: 1280,
    refunds: 20,
    discounts: 0,
    chargebacks: 0,
    brokerFee: 0,
  },
});
const unfavorableReview = contract.buildFinancialReview(financialOutput, unfavorableRaw);
assert(unfavorableReview.actualFinancialRecord.status === "COMPLETE", "Unfavorable fixture should normalize as COMPLETE.");
assert(unfavorableReview.quotedVsActual.variance.totals.totalCost.absoluteVariance > 0, "Higher actual cost should produce positive cost variance.");
assert(unfavorableReview.quotedVsActual.variance.totals.totalCost.status === "UNFAVORABLE", "Higher actual cost should be unfavorable.");
assert(unfavorableReview.quotedVsActual.variance.totals.netRevenue.absoluteVariance < 0, "Revenue variance must use actual - quoted.");
assert(unfavorableReview.quotedVsActual.variance.totals.netRevenue.status === "UNFAVORABLE", "Lower actual revenue should be unfavorable.");
assert(unfavorableReview.quotedVsActual.variance.totals.grossProfit.status === "UNFAVORABLE", "Lower gross profit should be unfavorable.");
assert(unfavorableReview.quotedVsActual.variance.totals.grossMargin.status === "UNFAVORABLE", "Lower gross margin should be unfavorable.");

const partialRaw = actualFixture({
  recordId: "actual-003",
  stages: {
    PICKUP: { laborCost: 100, totalCost: 100 },
    INTERSTATE: {},
    DELIVERY: { laborCost: 90, totalCost: 90 },
    SHARED: {},
  },
  orderLevel: { damageCost: null, storageCost: null, accessCost: null },
  revenue: {
    invoicedRevenue: 1200,
    collectedRevenue: null,
    refunds: null,
    chargebacks: null,
    brokerFee: null,
  },
  totalCost: 190,
});
const partialReview = contract.buildFinancialReview(financialOutput, partialRaw);
assert(partialReview.actualFinancialRecord.status === "PARTIAL", "Partial fixture should normalize as PARTIAL.");
assert(partialReview.actualFinancialRecord.stages.INTERSTATE.totalCost === null, "Missing stage cost must remain null.");
assert(partialReview.actualFinancialRecord.orderLevel.damageCost === null, "Missing order-level cost must remain null.");
assert(partialReview.quotedVsActual.variance.totals.netRevenue.status === "NOT_AVAILABLE", "Missing collected revenue must not create fake variance.");
assert(partialReview.quotedVsActual.actual.grossProfit === null, "Partial record must not create fake gross profit.");
assert(warningCodes(partialReview.actualFinancialRecord).has("ACTUAL_STAGE_DATA_PARTIAL"), "Partial stage warning expected.");
assert(warningCodes(partialReview.actualFinancialRecord).has("ACTUAL_REVENUE_NOT_COLLECTED"), "Missing collected revenue warning expected.");

const invalidRaw = actualFixture({
  recordId: "actual-004",
  totalCost: 1000.02,
});
const invalidReview = contract.buildFinancialReview(financialOutput, invalidRaw);
assert(invalidReview.actualFinancialRecord.status === "INVALID", "Invalid reconciliation fixture should normalize as INVALID.");
assert(warningCodes(invalidReview.actualFinancialRecord).has("ACTUAL_COST_RECONCILIATION_FAILURE"), "Invalid cost reconciliation warning expected.");
assert(Math.abs(invalidReview.actualFinancialRecord.reconciliation.cost.delta) > 0.01, "Cost reconciliation tolerance must be $0.01.");

const noActual = contract.buildQuotedVsActualVariance(financialOutput, null);
assert(noActual.status === "NOT_AVAILABLE", "No actual data should return NOT_AVAILABLE.");
assert(noActual.actual.status === "NOT_AVAILABLE", "No actual record should normalize as NOT_AVAILABLE.");
assert(noActual.variance === null, "No actual data should not produce variance values.");

const negativeRaw = actualFixture({
  recordId: "actual-005",
  stages: {
    PICKUP: { laborCost: -1, totalCost: -1 },
    INTERSTATE: { fuelCost: 250, vehicleCost: 90, driverCost: 120, totalCost: 460 },
    DELIVERY: { laborCost: 120, fuelCost: 20, vehicleCost: 35, driverCost: 55, totalCost: 230 },
    SHARED: { totalCost: 0 },
  },
  totalCost: 709,
});
const negativeRecord = contract.normalizeActualFinancialRecord(negativeRaw);
assert(negativeRecord.status === "INVALID", "Negative actual costs should invalidate the record.");
assert(warningCodes(negativeRecord).has("NEGATIVE_ACTUAL_COST"), "Negative cost warning expected.");

console.log(JSON.stringify({
  status: "passed",
  prices: {
    production: result.totals.finalPrice,
    routeEconomicsV1: result.routeEconomicsAudit.routeEconomicsV1Price,
    routeEconomicsV2: result.routeEconomicsAudit.routeEconomicsV2Price,
  },
  routeEconomicsActivationMode: result.totals.routeEconomicsActivationMode,
  fixtures: {
    completeFavorable: favorableReview.quotedVsActual.status,
    completeUnfavorable: unfavorableReview.quotedVsActual.status,
    partial: partialReview.quotedVsActual.status,
    invalidReconciliation: invalidReview.quotedVsActual.status,
    noActualData: noActual.status,
  },
  reconciliation: {
    favorableCostDelta: favorableReview.quotedVsActual.reconciliation.cost.delta,
    favorableRevenueDelta: favorableReview.quotedVsActual.reconciliation.revenue.delta,
    invalidCostDelta: invalidReview.quotedVsActual.reconciliation.cost.delta,
  },
}, null, 2));
