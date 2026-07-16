const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "order-economics.html"), "utf8");
const js = fs.readFileSync(path.join(root, "js", "orderEconomics.js"), "utf8");
const navigation = fs.readFileSync(path.join(root, "js", "navigationConfig.js"), "utf8");
const assert = (condition, message) => { if (!condition) throw new Error(message); };

["Customer Price", "Operational Cost", "Gross Profit", "Gross Margin", "Actual Data Status", "Reconciliation Status"].forEach((label) => assert(js.includes(label), `Missing Order Economics KPI: ${label}`));
["Overview", "Quoted vs Actual", "Calculation Trace", "Audit"].forEach((label) => assert(html.includes(label), `Missing Order Economics UI: ${label}`));
assert(html.includes("js/formulaTraceView.js"), "Order Economics must reuse the Formula Trace renderer.");
assert(html.includes("All stages open by default"), "Order Economics must explain the default expanded trace state.");
assert(!html.includes("js/calculator.js") && !html.includes("js/formulaTrace.js"), "Order Economics must not recalculate frozen estimates.");
assert(navigation.includes('page("order-economics", "Order Economics", "order-economics.html"'), "Order Economics must be an active navigation route.");
assert(js.includes("Actual values are never backfilled") || html.includes("Actual values are never backfilled"), "Actual values must not be substituted from quoted values.");

const context = {
  window: {
    CalculationContract: {
      buildFinancialReview(financialOutput, actual) {
        return {
          actualFinancialRecord: actual || { status: "NOT_AVAILABLE" },
          quotedVsActual: {
            status: actual?.status || "NOT_AVAILABLE",
            quoted: { totalCost: 900, netRevenue: 1400, grossProfit: 500, grossMargin: 0.357 },
            actual: { totalCost: actual?.totalCost ?? null, netRevenue: null, grossProfit: null, grossMargin: null },
            variance: { totals: {} },
          },
        };
      },
    },
  },
  Intl,
  Number,
};
vm.createContext(context);
vm.runInContext(js, context);
const snapshot = {
  snapshotId: "snap-1",
  estimateId: "EST-1",
  quote: { customer: { name: "Test Customer" } },
  result: { calculationContract: { financialOutput: {
    formulaVersion: "test-v1",
    order: { sellSide: { finalCustomerPrice: 1470 }, buySide: { directOperationalCost: 900 }, profitability: { grossProfitAmount: 500, grossMarginPercent: 0.34 } },
    routePair: { shadowComparison: { activationMode: "SHADOW", routeEconomicsV1Price: 1500, routeEconomicsV2Price: 1520 } },
    reconciliation: { cost: { delta: 0 }, revenue: { delta: 0 } },
  }, formulaTrace: { trace_version: 1, reconciliation: { status: "MATCH" }, steps: [{}] } } },
};
const model = context.window.OrderEconomics.buildViewModel(snapshot);
assert(model.production.customerPrice === 1470, "Production Customer Price must come from the frozen Financial Output Contract.");
assert(model.actualStatus === "NOT_AVAILABLE", "Missing Actual Financial Contract must remain NOT_AVAILABLE.");
assert(model.shadow.activationMode === "SHADOW" && model.shadow.routeEconomicsV2Price === 1520, "SHADOW values must remain separate.");
assert(model.reconciliationStatus === "RECONCILED", "Frozen reconciliation must be reported.");
assert(context.window.OrderEconomics.resolveSnapshot([snapshot], "missing") === null, "Explicit unknown order must not fall back to another snapshot.");
console.log("Order Economics smoke test passed.");
