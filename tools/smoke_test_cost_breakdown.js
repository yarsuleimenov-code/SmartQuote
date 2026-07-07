const fs = require("fs");
const vm = require("vm");

function createLocalStorage(seed = {}) {
  const store = new Map(Object.entries(seed).map(([key, value]) => [key, String(value)]));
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
        classList: {
          toggle() {},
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

const document = createDocumentStub();
const localStorage = createLocalStorage();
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
].forEach((file) => {
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
});

const quote = clone(context.window.CalculatorMockData);
const result = context.window.PricingCalculator.calculateQuote(quote);
const financialOutput = result.calculationContract.financialOutput;
const sections = context.window.CostBreakdownV3.renderFinancialSections(financialOutput);
const combinedHtml = [
  sections.summaryCards,
  sections.stageRows,
  sections.brokerRows,
  sections.costFloorRows,
  sections.orderLevelRows,
  sections.laborRows,
  sections.routeRows,
  sections.reconciliationRows,
  sections.warningGroups,
  sections.actualRows,
].join("\n");

assert(result.totals.finalPrice === 1470, "Production customer price must remain unchanged.");
assert(result.routeEconomicsAudit.routeEconomicsV1Price === 1720, "Route Economics v1 shadow price must remain unchanged.");
assert(result.routeEconomicsAudit.routeEconomicsV2Price === 1580, "Route Economics v2 shadow price must remain unchanged.");
assert(result.totals.routeEconomicsActivationMode === "SHADOW", "Route Economics activation mode must remain SHADOW.");

assert(!sections.unavailable, "Expected Financial Output Contract v3 to render.");
assert(sections.stageRows.includes("Pickup"), "Stage table should render Pickup from financialOutput.");
assert(sections.stageRows.includes("Interstate"), "Stage table should render Interstate from financialOutput.");
assert(sections.stageRows.includes("Order Level"), "Stage table should keep Order Level separate.");
assert(sections.stageRows.includes("Total"), "Stage table should render a Total row.");
assert(sections.stageRows.includes("$301.02"), "Pickup operational cost should render from stage.operationalCost.");
assert(sections.stageRows.includes("$430.52"), "Pickup allocated revenue should render from stage.revenue.");

assert(sections.stageRevenueMethod === "PROPORTIONAL_TO_FULLY_ALLOCATED_COST", "Expected provisional revenue allocation method.");
assert(sections.stageRevenueStatus === "PROVISIONAL_NOT_OWNER_APPROVED", "Expected provisional revenue allocation status.");
assert(sections.summaryCards.includes("Gross Margin"), "Gross margin must be shown separately.");
assert(sections.summaryCards.includes("Markup Rate"), "Markup rate must be shown separately.");
assert(!sections.summaryCards.includes("Markup Margin"), "Markup must not be labelled as margin.");

assert(sections.orderLevelRows.includes("UNRESOLVED"), "Unresolved order-level components must remain visible.");
assert(sections.orderLevelRows.includes("protectionPlan") || sections.orderLevelRows.includes("protection Plan"), "Protection Plan must remain order-level.");
assert(sections.orderLevelRows.includes("storage"), "Storage must remain order-level.");
assert(sections.orderLevelRows.includes("accessFees"), "Access fees must remain order-level.");

assert(sections.actualRows.includes("—"), "Null actuals and variance values must render as dashes.");
assert(sections.actualsMessage.includes("Actual completed-trip financial data is not available"), "Missing actual data message should be visible.");
assert(sections.hasPartialLabor, "Partial labor status should be detected.");
assert(sections.laborRows.includes("PARTIAL HANDLING ONLY"), "Partial handling-only labor status should render.");
assert(sections.routeShadowNotice.includes("Shadow calculation only"), "SHADOW Route Economics notice should be visible.");
assert(sections.routeRows.includes("Route Economics v2 Price"), "Route section should show v2 shadow price.");
assert(sections.reconciliationRows.includes("Reconciled"), "Reconciliation status should render.");

const toleranceClone = clone(financialOutput);
toleranceClone.reconciliation.cost.delta = 0.01;
const toleranceSections = context.window.CostBreakdownV3.renderFinancialSections(toleranceClone);
assert(toleranceSections.reconciliationRows.includes("Reconciled"), "Delta at $0.01 should be reconciled.");
toleranceClone.reconciliation.cost.delta = 0.02;
const errorSections = context.window.CostBreakdownV3.renderFinancialSections(toleranceClone);
assert(errorSections.reconciliationRows.includes("Reconciliation Error"), "Delta above $0.01 should be an error.");

const missing = context.window.CostBreakdownV3.renderFinancialSections(null);
assert(missing.unavailable, "Missing contract must show unavailable state.");
assert(missing.message.includes("Financial Output Contract is unavailable"), "Missing contract message should be explicit.");

const originalCalculateQuote = context.window.PricingCalculator.calculateQuote;
context.window.PricingCalculator.calculateQuote = () => {
  throw new Error("renderFinancialSections must not call pricing formulas.");
};
context.window.CostBreakdownV3.renderFinancialSections(financialOutput);
context.window.PricingCalculator.calculateQuote = originalCalculateQuote;

const snapshot = context.window.CostBreakdownV3.buildSnapshot(quote, result);
assert(snapshot.snapshotVersion === 2, "Cost Breakdown must generate canonical snapshotVersion 2.");
assert(snapshot.calculationContract?.financialOutput, "Generated snapshot must preserve financialOutput.");
assert(snapshot.result?.calculationContract?.financialOutput, "Generated snapshot result must preserve financialOutput.");
assert(snapshot.calculationContract.financialOutput.routePair?.shadowComparison?.activationMode === "SHADOW", "Generated snapshot must preserve Route Economics SHADOW data.");
assert(snapshot.formulaVersion === "route-pair-revenue-allocation-v1", "Generated snapshot must preserve formula version.");
assert(snapshot.variablesSnapshot?.routeEconomics?.routeEconomicsConfigVersion === "route-economics-seed-2026-07-06-v1", "Generated snapshot must preserve Route Economics config version.");
assert(snapshot.quote !== quote, "Generated snapshot must freeze a quote copy.");
assert(snapshot.result !== result, "Generated snapshot must freeze a result copy.");

approx(financialOutput.reconciliation.cost.delta, -0.01, 0.01, "Cost reconciliation delta.");
approx(financialOutput.reconciliation.revenue.delta, 0, 0.01, "Revenue reconciliation delta.");
approx(financialOutput.reconciliation.brokerFee.delta, 0, 0.01, "Broker Fee reconciliation delta.");

const html = fs.readFileSync("breakdown.html", "utf8");
const breakdownJs = fs.readFileSync("js/breakdown.js", "utf8");
[
  "Cost Breakdown v3",
  "Provisional Stage Revenue Allocation",
  "Stage Financials",
  "Order-Level Components",
  "Labor Time",
  "Route Economics",
  "Reconciliation",
  "Validation Warnings",
  "Quoted vs Actual",
  "Financial Output Contract Payload",
].forEach((label) => assert(html.includes(label), `Expected Cost Breakdown v3 UI to include ${label}.`));
assert(breakdownJs.includes("renderFinancialSections"), "Expected contract-only renderer.");
assert(!breakdownJs.includes("totals.margin"), "Cost Breakdown UI must not read totals.margin.");
assert(!breakdownJs.includes("stageBreakdown"), "Cost Breakdown UI must not read legacy stageBreakdown.");
assert(!breakdownJs.includes("routeEconomics.orderInterstateRevenue"), "Cost Breakdown UI must not read legacy route economics sell revenue.");
assert(combinedHtml.includes("$1,470.00"), "Final customer price should use contract sell side.");

console.log(JSON.stringify({
  status: "passed",
  productionPrice: result.totals.finalPrice,
  routeEconomicsV1Price: result.routeEconomicsAudit.routeEconomicsV1Price,
  routeEconomicsV2Price: result.routeEconomicsAudit.routeEconomicsV2Price,
  routeEconomicsActivationMode: result.totals.routeEconomicsActivationMode,
  costReconciliationDelta: financialOutput.reconciliation.cost.delta,
  revenueReconciliationDelta: financialOutput.reconciliation.revenue.delta,
  brokerFeeReconciliationDelta: financialOutput.reconciliation.brokerFee.delta,
  stageRevenueAllocationStatus: financialOutput.stageRevenueAllocationStatus,
}, null, 2));
