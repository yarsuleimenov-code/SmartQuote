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
  sections.priceStoryline,
  sections.priceMix,
  sections.operationalCostRows,
  sections.orderComponentCards,
  sections.profitabilityRows,
  sections.financialHealthCards,
  sections.ceoPreviewRows,
  sections.managerFeeRows,
  sections.routeUtilizationRows,
  sections.directionBalancingRows,
  sections.summaryCards,
  sections.stageRows,
  sections.stageDetails,
  sections.componentMarginRows,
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
assert(context.window.CostBreakdownV3.formatLabel("damageReserve") === "Damage Reserve", "camelCase label should be human-readable.");
assert(context.window.CostBreakdownV3.formatLabel("PARTIAL_HANDLING_ONLY") === "Partial Handling Only", "UPPER_SNAKE label should be human-readable.");
assert(context.window.CostBreakdownV3.formatLabel("stage_revenue_allocation") === "Stage Revenue Allocation", "snake_case label should be human-readable.");
assert(sections.stageRows.includes("Pickup"), "Stage table should render Pickup from financialOutput.");
assert(sections.stageRows.includes("Interstate"), "Stage table should render Interstate from financialOutput.");
assert(sections.stageRows.includes("Order Level"), "Stage table should keep Order Level separate.");
assert(sections.stageRows.includes("Total"), "Stage table should render a Total row.");
assert(sections.stageRows.includes("$301.02"), "Pickup operational cost should render from stage.operationalCost.");
assert(sections.stageRows.includes("$430.52"), "Pickup allocated revenue should render from stage.revenue.");

assert(sections.stageRevenueMethod === "PROPORTIONAL_TO_FULLY_ALLOCATED_COST", "Expected provisional revenue allocation method.");
assert(sections.stageRevenueStatus === "PROVISIONAL_NOT_OWNER_APPROVED", "Expected provisional revenue allocation status.");
assert(sections.priceStoryline.includes("Operational Cost"), "Price Storyline must start with operational cost.");
assert(sections.priceStoryline.includes("Additional Charges"), "Price Storyline must show additional charges.");
assert(sections.priceStoryline.includes("Markup"), "Price Storyline must show markup explicitly.");
assert(!sections.priceStoryline.includes("Markup / Pricing Revenue"), "Price Storyline must not use obsolete markup wording.");
assert(sections.priceStoryline.includes("Broker Fee Gross-up"), "Price Storyline must show Broker Fee gross-up.");
assert(!sections.priceStoryline.includes("Broker Fee Impact"), "Price Storyline must not use obsolete Broker Fee wording.");
assert(sections.priceStoryline.includes("Rounding Adjustment"), "Price Storyline must show rounding adjustment.");
assert(sections.priceStoryline.includes("Customer Price before Rounding"), "Price Storyline must show customer price before rounding.");
assert(sections.priceStoryline.includes("Final Customer Price"), "Price Storyline must end with final customer price.");
assert(sections.operationalCostRows.includes("Pickup"), "Price Composition must include Pickup operational cost.");
assert(sections.operationalCostRows.includes("Total Operational Cost"), "Price Composition must include total operational cost.");
assert(sections.orderComponentCards.includes("Damage Reserve"), "Price Composition must include readable Damage Reserve label.");
assert(sections.orderComponentCards.includes("inactive components hidden"), "Primary order-level composition should hide zero/no-impact components.");
assert(!sections.orderComponentCards.includes("Manual Adjustment"), "Zero/no-impact Manual Adjustment should not be a primary card.");
assert(sections.profitabilityRows.includes("Gross Margin"), "Gross margin must be shown separately.");
assert(sections.profitabilityRows.includes("Markup Rate"), "Markup rate must be shown separately.");
assert(!sections.summaryCards.includes("Markup Margin"), "Markup must not be labelled as margin.");
assert(sections.financialHealthCards.includes("Hard Cost Floor"), "Financial Health must include hard cost floor.");
assert(sections.financialHealthCards.includes("Financial Floor Status"), "Financial Health must include floor status.");
assert(sections.ceoPreviewVisible === true, "CEO Preview should be visible when Route Economics data exists.");
assert(sections.ceoPreviewMode.includes("CEO_PREVIEW"), "CEO Preview mode label should be explicit.");
assert(sections.ceoPreviewRows.includes("Production Price"), "CEO Preview must show production price.");
assert(sections.ceoPreviewRows.includes("Route Economics v1 Shadow Price"), "CEO Preview must show v1 shadow price.");
assert(sections.ceoPreviewRows.includes("Route Economics v2 Shadow Price"), "CEO Preview must show v2 shadow price.");
assert(sections.ceoPreviewRows.includes("CEO Preview Price"), "CEO Preview must show preview price.");
assert(sections.ceoPreviewRows.includes("Delta vs Production"), "CEO Preview must show delta vs production.");
assert(sections.managerFeeRows.includes("Interstate Manager Fee") === false, "Manager fee rows should be rendered under the Interstate Manager Fee heading, not duplicate the heading.");
assert(sections.managerFeeRows.includes("Route Pair Operational Cost"), "Manager Fee visibility must show application level.");
assert(sections.managerFeeRows.includes("$250.00"), "Manager Fee visibility must show configured/applied fee.");
assert(sections.routeUtilizationRows.includes("Vehicle Capacity"), "Route utilization must show vehicle capacity.");
assert(sections.routeUtilizationRows.includes("Planned Utilization"), "Route utilization must show planned utilization.");
assert(sections.routeUtilizationRows.includes("Planned Commercial Capacity"), "Route utilization must show planned commercial capacity.");
assert(sections.routeUtilizationRows.includes("Fallback Utilization"), "Route utilization must show fallback utilization.");
assert(sections.directionBalancingRows.includes("Round-Trip") === false, "Direction balancing rows should be rendered under the Round-Trip Direction Balancing heading, not duplicate the heading.");
assert(sections.directionBalancingRows.includes("Revenue Allocation Share"), "Direction balancing must show revenue allocation share.");
assert(sections.directionBalancingRows.includes("Impact on Route Economics Price"), "Direction balancing must show price impact.");

assert(sections.orderLevelRows.includes("UNRESOLVED"), "Unresolved order-level components must remain visible.");
assert(sections.orderLevelRows.includes("Protection Plan"), "Protection Plan must remain order-level in audit.");
assert(sections.orderLevelRows.includes("Storage"), "Storage must remain order-level in audit.");
assert(sections.orderLevelRows.includes("Access Fees"), "Access fees must remain order-level in audit.");

assert(sections.actualRows.includes(context.window.CostBreakdownV3.formatCurrency(null)), "Null actuals and variance values must render as dashes.");
assert(sections.actualsMessage.includes("Actual completed-trip financial data is not available"), "Missing actual data message should be visible.");
assert(!sections.actualRows.includes("rounded-lg"), "NOT_AVAILABLE actual state should not render empty metric cards.");
assert(sections.actualsMessage.includes("Actual vs Quoted analysis will appear after actual financial data is attached"), "Compact Actual vs Quoted placeholder should be visible.");
assert(sections.hasPartialLabor, "Partial labor status should be detected.");
assert(sections.laborRows.includes("PARTIAL HANDLING ONLY"), "Partial handling-only labor status should render.");
assert(sections.laborRows.includes("Partial Handling Only"), "Partial handling-only labor status should render as human-readable.");
assert(sections.routeShadowNotice.includes("Shadow calculation only"), "SHADOW Route Economics notice should be visible.");
assert(sections.routeRows.includes("Route Economics v2 Price"), "Route section should show v2 shadow price.");
assert(sections.brokerRows.includes("Broker Fee Amount"), "Broker Fee audit must show Broker Fee Amount.");
assert(sections.brokerRows.includes("Expected Net Revenue after Broker Fee"), "Broker Fee audit must show expected net revenue.");
assert(sections.brokerRows.includes("Actual Net Revenue after Broker Fee"), "Broker Fee audit must show actual net revenue.");
assert(sections.reconciliationRows.includes("Broker Fee Amount"), "Broker Fee reconciliation must not show only delta.");
assert(sections.reconciliationRows.includes("Reconciliation Delta"), "Broker Fee reconciliation must keep reconciliation delta.");
assert(sections.componentMarginRows.includes("Component Margin Treatment") === false, "Component rows should be rendered under the Component Margin Treatment heading, not duplicate the heading.");
assert(sections.componentMarginRows.includes("Protection Plan / Insurance"), "Component margin treatment must include Protection Plan / Insurance.");
assert(sections.componentMarginRows.includes("Damage Surcharge"), "Component margin treatment must include Damage Surcharge.");
assert(sections.componentMarginRows.includes("Margin treatment not production-approved"), "Unapproved component margin treatment must be visible.");
assert(sections.componentMarginRows.includes("Broker Fee is deducted") || sections.componentMarginRows.includes("Deducted from customer price"), "Broker Fee treatment must be clarified.");
assert(sections.reconciliationRows.includes("Reconciled"), "Reconciliation status should render.");
assert(sections.stageDetails.includes("Pickup Details"), "Route stage details should include Pickup.");
assert(sections.stageDetails.includes("Interstate Details"), "Route stage details should include Interstate.");
assert(sections.stageDetails.includes("Delivery Details"), "Route stage details should include Delivery.");
assert(!sections.stageDetails.includes("<details"), "Route stage detail cards must not be collapsible.");
assert(!sections.stageDetails.includes("<summary"), "Route stage detail cards must not use summary dropdown headers.");
assert(!sections.stageDetails.includes("No component details available"), "Stage detail blocks must not show empty component placeholders.");
assert(sections.stageDetails.includes("Hard Cost Floor"), "Stage details should use contract financial fields.");
assert(sections.stageDetails.includes("Pickup Handling Hours"), "Stage details should label pickup handling hours explicitly.");
assert(sections.stageDetails.includes("Delivery Handling Hours"), "Stage details should label delivery handling hours explicitly.");
assert(sections.stageDetails.includes("Driving Hours"), "Stage details should show driving hours status.");
assert(sections.stageDetails.includes("Not Included"), "Stage details should make clear that driving hours are not included.");
assert(sections.reconciliationHasError === false, "Baseline reconciliation should not auto-open.");
assert(sections.validationHasActionableWarnings === false, "Reporting-only warnings should not auto-open validation audit.");

const toleranceClone = clone(financialOutput);
toleranceClone.reconciliation.cost.delta = 0.01;
const toleranceSections = context.window.CostBreakdownV3.renderFinancialSections(toleranceClone);
assert(toleranceSections.reconciliationRows.includes("Reconciled"), "Delta at $0.01 should be reconciled.");
assert(toleranceSections.reconciliationHasError === false, "Delta at $0.01 should not auto-open reconciliation.");
toleranceClone.reconciliation.cost.delta = 0.02;
const errorSections = context.window.CostBreakdownV3.renderFinancialSections(toleranceClone);
assert(errorSections.reconciliationRows.includes("Reconciliation Error"), "Delta above $0.01 should be an error.");
assert(errorSections.reconciliationHasError === true, "Delta above $0.01 should auto-open reconciliation.");

const warningClone = clone(financialOutput);
warningClone.validationWarnings.push({ code: "TEST_WARNING", level: "warning", message: "Actionable test warning." });
const warningSections = context.window.CostBreakdownV3.renderFinancialSections(warningClone);
assert(warningSections.validationHasActionableWarnings === true, "Warning/critical validation should auto-open.");

const zeroComponentsClone = clone(financialOutput);
Object.keys(zeroComponentsClone.orderLevel.components).forEach((key) => {
  zeroComponentsClone.orderLevel.components[key].amount = 0;
  zeroComponentsClone.orderLevel.components[key].priceImpact = false;
});
const zeroComponentSections = context.window.CostBreakdownV3.renderFinancialSections(zeroComponentsClone);
assert(zeroComponentSections.orderComponentCards.includes("No additional charges for this quote."), "All-zero primary components should collapse to a compact empty state.");
assert(zeroComponentSections.orderLevelRows.includes("Damage Reserve"), "Audit must keep zero-value components.");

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
  "Cost Breakdown v4",
  "Price Storyline",
  "Operational Cost",
  "Additional and Order-Level Components",
  "Revenue and Profitability",
  "Financial Health",
  "CEO Preview: Route Economics",
  "Interstate Manager Fee",
  "Route Utilization",
  "Round-Trip Direction Balancing",
  "Stage Economics",
  "Component Margin Treatment",
  "Financial Audit",
  "Order-Level Components",
  "Labor Time",
  "Route Economics",
  "Cost and Revenue Reconciliation",
  "Validation Warnings",
  "Actual vs Quoted",
  "Financial Output Contract Payload",
].forEach((label) => assert(html.includes(label), `Expected Cost Breakdown v4 UI to include ${label}.`));
assert(html.includes('data-cb4-tab="overview"') && html.includes('data-cb4-tab="audit"') && html.includes('data-cb4-tab="trace"'), "Expected six Cost Breakdown v4 tabs.");
assert(html.includes('aria-controls="cb4Trace"') && html.includes('aria-labelledby="cb4TabTrace"'), "Expected linked Formula Trace tab and tabpanel ARIA contracts.");
assert(html.indexOf('id="bdFormulaTraceSection"') > html.indexOf('id="cb4Trace"') && html.indexOf('id="cb4Trace"') > html.indexOf('id="cb4Audit"'), "Formula Trace section must live in its own top-level panel after Audit.");
assert(html.includes('id="bdTraceExpandAll"') && html.includes('id="bdTraceCollapseAll"'), "Expected Formula Trace expand/collapse controls.");
assert(html.includes("js/costBreakdownV4.js"), "Expected Cost Breakdown v4 UI orchestrator.");
const v4Ui = fs.readFileSync("js/costBreakdownV4.js", "utf8");
assert(v4Ui.includes('activateTab("overview")'), "Expected Overview as the default Cost Breakdown v4 tab.");
assert(v4Ui.includes('trace: "cb4Trace"'), "Expected Formula Trace in tab activation map.");
assert(v4Ui.includes("FormulaTraceView?.setExpanded?.(true)") && v4Ui.includes("FormulaTraceView?.setExpanded?.(false)"), "Expected Formula Trace expand/collapse behavior.");
assert(v4Ui.includes('window.addEventListener("beforeprint"'), "Expected print mode to reveal Cost Breakdown v4 sections.");
assert(v4Ui.includes("bdShowAllMargin"), "Expected Component Margin Treatment Needs Review filter control.");
assert(v4Ui.includes('"ArrowLeft", "ArrowRight", "Home", "End"'), "Expected keyboard navigation for Cost Breakdown v4 tabs.");
assert(html.includes('aria-controls="cb4Overview"') && html.includes('aria-labelledby="cb4TabOverview"'), "Expected linked tab and tabpanel ARIA contracts.");
assert(html.includes('id="bdCostBreakdownNotes"') && html.includes("Cost Breakdown Notes"), "Expected collapsed Cost Breakdown Notes.");
assert(["Назначение", "Основная методология", "Ключевые финансовые термины", "Определения статусов", "Известные ограничения"].every((heading) => html.includes(heading)), "Expected localized structured CEO/CFO Cost Breakdown Notes.");
assert(html.includes("Term</th>") && html.includes("Бизнес-применение</th>"), "Expected localized compact financial terms table.");
assert(!html.includes("position:sticky") && !html.includes("class=\"cb4-surface sticky"), "Expected Executive Summary and tabs in normal page flow.");
assert(breakdownJs.includes("renderFinancialSections"), "Expected contract-only renderer.");
assert(!breakdownJs.includes("totals."), "Cost Breakdown UI must not read legacy totals fields.");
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
