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

function createDocumentStub() {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        id,
        textContent: "",
        innerHTML: "",
        value: "",
        disabled: false,
        className: "",
        style: {},
        open: false,
        classList: {
          toggle(hiddenClass, force) {
            this[hiddenClass] = force;
          },
        },
        addEventListener() {},
      });
    }
    return elements.get(id);
  }
  return {
    elements,
    getElementById: element,
    addEventListener() {},
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function createContext() {
  const localStorage = createLocalStorage();
  const document = createDocumentStub();
  const context = {
    window: {
      localStorage,
      location: { search: "" },
    },
    localStorage,
    document,
    console,
    URLSearchParams,
    Intl,
  };
  context.window.window = context.window;
  context.window.document = document;
  vm.createContext(context);

  [
    "js/zoneZipMap.js",
    "js/coverageZipData.js",
    "js/zipCoverage.js",
    "js/variables.js",
    "js/pricingConfig.js",
    "js/mockData.js",
    "js/calculator.js",
    "js/calculationContract.js",
    "js/storage.js",
    "js/breakdown.js",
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
const renderer = context.window.CostBreakdownV3;
const quotedNetRevenue = financialOutput.brokerFee.netOrderRevenueAfterBrokerFee;

assert(result.totals.finalPrice === 1510, "Production customer price must match the approved 35% margin baseline.");
assert(result.routeEconomicsAudit.routeEconomicsV1Price === 1780, "Route Economics v1 shadow price must match the approved 35% margin baseline.");
assert(result.routeEconomicsAudit.routeEconomicsV2Price === 1640, "Route Economics v2 shadow price must match the approved 35% margin baseline.");
assert(result.totals.routeEconomicsActivationMode === "SHADOW", "Route Economics must remain SHADOW.");

const noActualSections = renderer.renderFinancialSections(financialOutput, null);
assert(noActualSections.actualStatus === "NOT_AVAILABLE", "No actual record should render NOT_AVAILABLE.");
assert(noActualSections.actualsMessage.includes("Actual completed-trip financial data is not available"), "NOT_AVAILABLE message should be visible.");
assert(noActualSections.actualRows.includes(renderer.formatCurrency(null)), "Unavailable actual values should preserve dash rendering.");
assert(!noActualSections.actualReviewVisible, "NOT_AVAILABLE must not render empty actual metric cards.");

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
const favorableSections = renderer.renderFinancialSections(financialOutput, favorableRaw);
assert(favorableSections.actualStatus === "COMPLETE", "Complete favorable actual should render COMPLETE.");
assert(favorableSections.totalComparisonCards.includes("FAVORABLE"), "Complete favorable variance statuses should render.");
assert(favorableSections.stageComparisonRows.includes("Pickup"), "Stage comparison should include Pickup.");
assert(favorableSections.actualRevenueRows.includes("Invoiced Revenue"), "Actual revenue should render invoiced revenue.");
assert(favorableSections.actualRevenueRows.includes("Collected Revenue"), "Actual revenue should render collected revenue separately.");
assert(favorableSections.actualRevenueRows.includes("$1,510.00"), "Invoiced revenue should not be hidden.");
assert(favorableSections.actualRevenueRows.includes(renderer.formatCurrency(quotedNetRevenue)), "Collected/net revenue should come from collected revenue fixture.");
assert(favorableSections.actualStageDetails.includes("Fuel Cost"), "Actual stage details should render source fields.");
assert(favorableSections.actualOrderLevelRows.includes("Damage Cost"), "Actual order-level costs should remain separate.");
assert(favorableSections.actualReconciliationRows.includes("Reconciled"), "Complete favorable reconciliation should render reconciled.");
assert(favorableSections.actualMetadataRows.includes("Trip ID"), "Actual metadata should include Trip ID.");
assert(
  favorableSections.totalComparisonCards.includes(renderer.formatCurrency(favorableReview.quotedVsActual.variance.totals.totalCost.absoluteVariance)),
  "Rendered total variance must match contract output.",
);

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
const unfavorableSections = renderer.renderFinancialSections(financialOutput, unfavorableRaw);
assert(unfavorableSections.actualStatus === "COMPLETE", "Complete unfavorable actual should render COMPLETE.");
assert(unfavorableSections.totalComparisonCards.includes("UNFAVORABLE"), "Unfavorable variance statuses should render.");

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
const partialBefore = JSON.stringify(partialRaw);
const partialSections = renderer.renderFinancialSections(financialOutput, partialRaw);
assert(partialSections.actualStatus === "PARTIAL", "Partial actual should render PARTIAL.");
assert(partialSections.collectedRevenueNotice.includes("Collected revenue is unavailable"), "Missing collected revenue notice should render.");
assert(partialSections.totalComparisonCards.includes("NOT AVAILABLE"), "Partial records should not produce fake unavailable totals.");
assert(partialSections.actualStageDetails.includes(renderer.formatCurrency(null)), "Null actual values must render as dashes.");
assert(JSON.stringify(partialRaw) === partialBefore, "Renderer must not mutate the raw actual record.");

const invalidRaw = actualFixture({ recordId: "actual-004", totalCost: 1000.02 });
const invalidSections = renderer.renderFinancialSections(financialOutput, invalidRaw);
assert(invalidSections.actualStatus === "INVALID", "Invalid actual should render INVALID.");
assert(invalidSections.actualInvalid, "Invalid actual should mark variance as invalid for decisions.");
assert(invalidSections.actualReconciliationOpen, "Invalid reconciliation should open by default.");
assert(invalidSections.actualWarningsOpen, "Invalid warnings should open by default.");
assert(invalidSections.actualWarningsRows.includes("ACTUAL_COST_RECONCILIATION_FAILURE"), "Invalid actual warning should render.");

const frozenFinancialOutput = JSON.stringify(financialOutput);
renderer.renderFinancialSections(financialOutput, favorableRaw);
assert(JSON.stringify(financialOutput) === frozenFinancialOutput, "Renderer must not mutate financialOutput.");

const originalBuilder = context.window.CalculationContract.buildFinancialReview;
context.window.CalculationContract.buildFinancialReview = () => ({
  quotedFinancialOutput: {},
  actualFinancialRecord: {
    status: "COMPLETE",
    revenue: { invoicedRevenue: 1, collectedRevenue: 1, revenueStatus: "COMPLETE" },
    stages: {},
    orderLevel: {},
    validationWarnings: [],
  },
  quotedVsActual: {
    status: "COMPLETE",
    variance: {
      stages: {
        pickupCost: { quotedValue: 1, actualValue: 2, absoluteVariance: 12345.67, variancePercent: 0.5, status: "UNFAVORABLE" },
      },
      totals: {
        totalCost: { quotedValue: 1, actualValue: 2, absoluteVariance: 12345.67, variancePercent: 0.5, status: "UNFAVORABLE" },
      },
    },
    reconciliation: { cost: { delta: 0 }, revenue: { delta: 0 } },
    validationWarnings: [],
  },
});
const sentinelSections = renderer.renderFinancialSections(financialOutput, favorableRaw);
assert(sentinelSections.stageComparisonRows.includes("$12,345.67"), "UI must render variance supplied by buildFinancialReview.");
assert(sentinelSections.totalComparisonCards.includes("$12,345.67"), "UI must not calculate total variance itself.");
context.window.CalculationContract.buildFinancialReview = originalBuilder;

const completeSnapshot = renderer.buildSnapshot(quote, result);
assert(!completeSnapshot.actualFinancialRecord, "Generated baseline snapshot should not add fake actual data.");
const oldSnapshotSections = renderer.renderFinancialSections(completeSnapshot.calculationContract.financialOutput, completeSnapshot.actualFinancialRecord || null);
assert(oldSnapshotSections.actualStatus === "NOT_AVAILABLE", "Old snapshots without actual data should remain readable.");

const switchedFromActual = renderer.renderFinancialSections(financialOutput, favorableRaw);
const switchedToNoActual = renderer.renderFinancialSections(financialOutput, null);
assert(switchedFromActual.actualMetadataRows.includes("trip-001"), "Actual record should render before switching.");
assert(!switchedToNoActual.actualMetadataRows?.includes("trip-001"), "Switching to a record without actual data must not leak prior actual data.");

const html = fs.readFileSync("breakdown.html", "utf8");
const breakdownJs = fs.readFileSync("js/breakdown.js", "utf8");
[
  "Actual vs Quoted",
  "Total Financial Comparison",
  "Stage Cost Comparison",
  "Actual Revenue",
  "Actual Stage Details",
  "Actual Order-Level Costs",
  "Actual Cost and Revenue Reconciliation",
  "Actual Validation Warnings",
  "Actual Financial Record Metadata",
].forEach((label) => assert(html.includes(label), `Expected Actual UI section ${label}.`));
assert(breakdownJs.includes("buildFinancialReview"), "Cost Breakdown must use buildFinancialReview.");
assert(!breakdownJs.includes("stageBreakdown"), "Actual UI must not read legacy stageBreakdown.");
assert(!breakdownJs.includes("routeEconomics.orderInterstateRevenue"), "Actual UI must not read legacy Route Economics fields.");
assert(!breakdownJs.includes("totals."), "Actual UI must not read legacy totals fields.");

console.log(JSON.stringify({
  status: "passed",
  prices: {
    production: result.totals.finalPrice,
    routeEconomicsV1: result.routeEconomicsAudit.routeEconomicsV1Price,
    routeEconomicsV2: result.routeEconomicsAudit.routeEconomicsV2Price,
  },
  routeEconomicsActivationMode: result.totals.routeEconomicsActivationMode,
  fixtures: {
    noActualData: noActualSections.actualStatus,
    completeFavorable: favorableSections.actualStatus,
    completeUnfavorable: unfavorableSections.actualStatus,
    partial: partialSections.actualStatus,
    invalidReconciliation: invalidSections.actualStatus,
  },
  reconciliation: {
    favorable: "Reconciled",
    invalidOpenedByDefault: invalidSections.actualReconciliationOpen,
  },
}, null, 2));
