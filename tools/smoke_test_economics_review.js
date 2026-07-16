const fs = require("fs");
const vm = require("vm");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function read(file) {
  assert(fs.existsSync(file), `${file} must exist.`);
  return fs.readFileSync(file, "utf8");
}

function includes(source, value, label = value) {
  assert(source.includes(value), `Expected ${label}.`);
}

const html = read("economics.html");
const js = read("js/economicsReview.js");
const navigationConfig = read("js/navigationConfig.js");
const combined = [html, js].join("\n");

includes(html, "Economics Review", "page title Economics Review");
includes(html, "CEO Preview / Audit Layer", "CEO Preview / Audit Layer label");
includes(html, "Production pricing remains unchanged", "production pricing unchanged note");
includes(combined, "SHADOW", "Route Economics SHADOW mode visibility");
includes(navigationConfig, "Economics Review", "navigation registry Economics Review entry");

[
  "Overview",
  "Orders",
  "Routes",
  "Brokers",
  "Component Audit",
  "Warnings",
].forEach((label) => includes(html, label, `tab label ${label}`));

[
  "Period",
  "Custom Date Range",
  "Route",
  "Direction",
  "Broker",
  "Source",
  "Status",
  "Scenario",
  "Group By",
  "Advanced Filters",
  "Data Source",
  "Local snapshots",
  "Demo dataset",
  "This Week",
  "Last Week",
  "This Month",
  "Last Month",
  "This Quarter",
  "Custom",
  "CEO Preview",
].forEach((label) => includes(html, label, `filter/control ${label}`));
assert(!html.includes("<option>Route Economics v1 Shadow</option>"), "Route Economics v1 must not be a primary Scenario selector option.");
assert(!html.includes("<option>Route Economics v2 Shadow</option>"), "Route Economics v2 must not be a primary Scenario selector option.");
assert(html.includes('id="erPricingMode" type="hidden" value="CEO Preview"'), "Scenario must keep a JS-compatible hidden CEO Preview value.");
assert(!html.includes('<select id="erPricingMode"'), "Scenario must be read-only, not an interactive selector.");
includes(html, "Production unchanged", "read-only Scenario badge should confirm Production is unchanged");

[
  "Period Economics Snapshot",
  "Scenario Revenue",
  "Net Service Revenue",
  "Gross Profit",
  "Gross Margin",
  "Production Revenue",
  "Revenue Delta",
  "Review Load",
].forEach((label) => includes(js, label, `KPI ${label}`));
assert(!js.includes("[\"Margin Delta\""), "Currency KPI must not be labelled as Margin Delta.");
assert(!html.includes("id=\"erKpiCards\" class=\"grid"), "KPI block must not render as one flat grid.");
assert(!js.includes("bg-slate-900 p-4"), "Executive Summary must not be a full dark heavy block.");
includes(js, "periodSnapshot", "global metrics should render as one compact Period Economics Snapshot");
assert(!js.includes("ceoInsightBlock"), "Legacy CEO Preview Impact block must be removed.");
assert(!js.includes("kpiGroup("), "Global KPI groups must not duplicate the summary hierarchy.");
includes(js, "erDataSourceMode", "Data Source switch should drive data loading");
includes(js, "compactRoute", "Orders table should use compact route display");
includes(js, "\\u2192", "Orders table should shorten route display with arrow");
includes(html, "whitespace-nowrap", "Orders table should prevent wrapping in compact columns");
includes(js, "floorStatusIndicator(order.floorStatus)", "Orders Floor Status should use the compact professional indicator");
includes(js, "warningList(warnings)", "Orders Warnings should use the compact severity list");
assert(!js.includes("warnings.map((warning) => badge(warning.type))"), "Orders Warnings must not return to pill badges.");
assert(!js.includes('inline-flex rounded-full px-2 py-1'), "Shared Economics Review statuses must not render as pills.");
assert(!js.includes('inline-flex rounded-full border px-2.5'), "Recommended Actions must not render as pills.");
assert(!js.includes("CEO Preview changes quoted revenue"), "CEO insight block must not include hardcoded narrative text.");
assert(!js.includes("Gross margin after Broker Fee is"), "CEO insight block must not include scenario-specific margin narrative.");

[
  "Production vs Scenario Comparison",
  "Main Business Drivers",
  "Opportunities",
  "Risks",
  "Recommended Actions",
  "Production is the approved baseline",
  "selected preview",
].forEach((label) => includes(html, label, `Overview executive section ${label}`));
assert(!html.includes("CEO Decision Summary"), "Overview must not duplicate the global KPI summary.");

[
  "erScenarioComparisonRows",
  "erPositiveDrivers",
  "erRiskDrivers",
  "erTopOpportunities",
  "erTopRisks",
  "erRecommendedActions",
].forEach((label) => includes(html, label, `Overview container ${label}`));
assert(!js.includes('"erPricingMode", "erGroupBy"'), "Scenario field must not receive a change listener.");
includes(js, '.filter(([type]) => !(belowFloorCount && type === "Below Floor"))', "aggregated below-floor risk should suppress duplicate Below Floor warning type");
const overviewPanel = html.slice(html.indexOf('id="erOverviewPanel"'), html.indexOf('id="erOrdersPanel"'));
assert(!overviewPanel.includes("Route Economics v1"), "Overview must not expose Route Economics v1 as a primary pricing truth.");
assert(!overviewPanel.includes("Route Economics v2"), "Overview must not expose Route Economics v2 as a primary pricing truth.");

[
  "scenarioNetRevenue",
  "scenarioGrossProfit",
  "scenarioGrossMargin",
  "buildExecutiveActions",
  "topOpportunities",
  "topRisks",
  "mainBusinessDrivers",
  "warningCountByType",
  "formatCurrencyDelta",
  "No major risk drivers for selected period.",
  "Review below-floor orders before approval",
  "Review warning queue",
  "Validate missing Broker Fee cases",
  "Confirm handling hours assumptions",
  "Continue CEO Preview shadow review",
  "Review margin pressure before scenario approval",
].forEach((label) => includes(js, label, `Overview dynamic helper ${label}`));

[
  "Notes / Термины и методология расчета",
  "Production Revenue = sum(Production Price)",
  "CEO Preview Revenue = sum(CEO Preview Price)",
  "Revenue Delta = CEO Preview Revenue - Production Revenue",
  "Broker Fee = Active Price × Broker Fee Rate",
  "Net Service Revenue = Customer Price - Broker Fee",
  "Operational Cost = Pickup Cost + Interstate Cost + Delivery Cost + applicable order-level operational components",
  "Gross Profit = Net Service Revenue - Operational Cost",
  "Gross Margin = Gross Profit / Net Service Revenue",
  "Period Gross Margin = Period Gross Profit / Period Net Service Revenue",
  "Markup = Gross Profit / Operational Cost",
  "Gross Profit Delta = CEO Preview Gross Profit - Production Gross Profit",
  "Gross Margin Delta = CEO Preview Gross Margin - Production Gross Margin",
  "Route Economics Impact = CEO Preview Revenue - Production Revenue",
  "Route Economics работает в SHADOW / CEO Preview mode",
  "отдельная логика маржи не production-approved",
  "Damage Surcharge / Reserve",
  "Orders Below Floor",
  "Warnings Count",
  "Review Load показывает Warnings Count и Orders Below Floor вместе",
  "14 warnings / 4 below floor",
  "Чем выше Review Load",
  "Pickup Handling Hours / Delivery Handling Hours",
  "Driving time is not included",
  "Это не полные трудозатраты маршрута",
  "Route Economics v1 Shadow",
  "Route Economics v2 Shadow",
  "Production pricing остается неизменным",
  "Local snapshots",
  "Demo dataset не является production-данными",
].forEach((label) => includes(html, label, `Russian notes methodology ${label}`));
assert(!html.includes("Review Load = Warnings Count / Orders Below Floor"), "Review Load must not be presented as a division formula.");

[
  "Order / Estimate ID",
  "Date",
  "Customer",
  "Broker",
  "Route",
  "Direction",
  "Production Price",
  "Scenario Price",
  "Delta",
  "Net Service Revenue",
  "Operational Cost",
  "Gross Profit",
  "Gross Margin",
  "Floor Status",
  "Warnings",
  "Actions",
  "Cost Breakdown",
  "Details",
].forEach((label) => includes(combined, label, `Orders table field ${label}`));
includes(html, 'min-w-[220px] whitespace-nowrap px-3 py-3 text-right">Actions', "Orders Actions header should be non-wrapping and wide enough for both buttons");
includes(js, 'class="flex flex-nowrap justify-end gap-1.5"', "Orders actions should stay in one horizontal row");
includes(js, 'whitespace-nowrap rounded-md border border-slate-300 px-2.5 py-1.5 text-xs', "Cost Breakdown action should use compact non-wrapping styling");
includes(js, 'whitespace-nowrap rounded-md bg-teal-500 px-2.5 py-1.5 text-xs', "Details action should use compact non-wrapping styling");
[
  "Markup",
  "Broker Fee",
  "Protection Plan",
  "Damage Surcharge",
  "Pickup Revenue",
  "Pickup Cost",
  "Pickup Margin",
  "Interstate Revenue",
  "Interstate Cost",
  "Interstate Margin",
  "Delivery Revenue",
  "Delivery Cost",
  "Delivery Margin",
  "Pickup Handling Hours",
  "Delivery Handling Hours",
].forEach((label) => {
  assert(!html.includes(`<th class="text-right px-3 py-3">${label}</th>`), `${label} must not be a default Orders table column.`);
});

[
  "Scenario Revenue",
  "Revenue Delta",
  "Net Service Revenue",
  "Operational Cost",
  "Gross Profit",
  "Gross Margin",
  "Orders Below Floor",
].forEach((label) => includes(html, label, `Routes table field ${label}`));
[
  "Total Volume",
  "Total Weight",
  "Average Utilization",
  "Route Economics v1",
  "Route Economics v2",
].forEach((label) => {
  assert(!html.includes(`<th class="text-right px-4 py-3">${label}</th>`), `${label} must not be a default Routes table column.`);
});

[
  "Show brokers with no orders",
  "Scenario Revenue",
  "Broker Fee Total",
  "CEO can compare sales economics by broker",
].forEach((label) => includes(html, label, `Brokers table field ${label}`));
const brokersPanel = html.slice(html.indexOf('id="erBrokersPanel"'), html.indexOf('id="erComponentsPanel"'));
[
  "Status",
  "Operational Cost",
  "Average Order Value",
].forEach((label) => {
  assert(!brokersPanel.includes(`>${label}</th>`), `${label} must not be a default Brokers table column.`);
});

[
  "Local Broker",
  "sales@zaberman.com",
  "sales1@zaberman.com",
  "sales2@zaberman.com",
  "sales3@zaberman.com",
  "sales4@zaberman.com",
  "sales5@zaberman.com",
  "Active",
  "No orders",
].forEach((label) => includes(js, label, `Brokers demo row ${label}`));

[
  "Component",
  "Component Type",
  "Total Base Amount",
  "Customer Price Impact",
  "Cost / Reserve",
  "Gross Profit Impact",
  "Margin Treatment",
  "Included in Broker Fee Base",
  "Production Approved",
].forEach((label) => includes(html, label, `Component Audit table field ${label}`));

[
  "Pickup",
  "Interstate",
  "Delivery",
  "Broker Fee",
  "Protection Plan / Insurance",
  "Damage Surcharge",
  "Additional Charges",
  "Quote Adjustments",
  "Operational cost components",
  "Eligible for stage margin",
  "Production approved",
  "Broker Fee is not operational cost",
  "Gross margin is calculated after Broker Fee deduction",
  "No separate stage margin is calculated on Broker Fee",
  "Margin treatment not production-approved",
  "Not separately marked up in production formula unless explicitly approved",
  "Not production-approved for separate margin",
].forEach((label) => includes(js, label, `component treatment ${label}`));

[
  "Below Floor",
  "Negative Margin",
  "Low Gross Margin",
  "Missing Broker Fee",
  "Missing Protection Plan Treatment",
  "Missing Damage Surcharge Treatment",
  "Route Economics Delta High",
  "Missing Handling Hours",
  "Missing Route Utilization",
  "Critical",
  "Warning",
  "Info",
  "Recommended Action",
].forEach((label) => includes(combined, label, `warning contract ${label}`));

[
  "DEMO_ORDERS",
  "CalculatorStorage",
  "loadOrders",
  "aggregateOrders",
  "brokerFeeRate",
  "brokerFeeAmount",
  "netServiceRevenue",
  "grossProfit",
  "grossMargin",
  "markup",
  "priceDelta",
  "stageRevenue",
  "grossProfitDelta",
  "grossMarginDelta",
  "formatPercentagePoints",
].forEach((label) => includes(js, label, `data/formula helper ${label}`));

includes(js, "Missing Broker Fee Rate", "missing broker fee rate warning");
includes(js, "applyGroupByBehavior", "Group By tab switching behavior");

const documentStub = {
  addEventListener() {},
  getElementById() {
    return null;
  },
  querySelectorAll() {
    return [];
  },
};
const context = {
  window: {},
  document: documentStub,
  Intl,
  URLSearchParams,
};
context.window.window = context.window;
context.window.document = documentStub;
vm.createContext(context);
vm.runInContext(js, context, { filename: "js/economicsReview.js" });

const economics = context.window.EconomicsReview;
assert(economics, "EconomicsReview API must be exposed for smoke tests.");
const demoOrder = economics.mockOrders.find((order) => order.id === "EST-291");
assert(demoOrder, "Expected EST-291 demo order.");
assert(demoOrder.brokerFeeRate === 0.1, "Mock order brokerFeeRate must be derived from production broker fee.");
assert(economics.formulas.brokerFeeAmount(demoOrder, "Production") === 147, "Production Broker Fee must use production price x rate.");
assert(economics.formulas.brokerFeeAmount(demoOrder, "CEO Preview") === 158, "CEO Preview Broker Fee must use CEO Preview price x rate.");
assert(economics.formulas.netServiceRevenue(demoOrder, "CEO Preview") === 1422, "CEO Preview Net Revenue must use CEO Preview Broker Fee.");

const oneOrderSummary = economics.aggregateOrders([demoOrder], "CEO Preview");
assert(oneOrderSummary.productionNetRevenue === 1323, "Production net revenue must equal production price minus production broker fee.");
assert(oneOrderSummary.ceoPreviewNetRevenue === 1422, "CEO Preview net revenue must equal CEO Preview price minus CEO Preview broker fee.");
assert(oneOrderSummary.grossProfitDelta === 99, "Gross Profit Delta must be a currency/profit delta.");
assert(Math.abs(oneOrderSummary.grossMarginDelta - 0.05399174297004314) < 0.000000001, "Gross Margin Delta must be a percentage/ratio delta.");
assert(Number.isFinite(oneOrderSummary.grossMarginDelta), "Gross Margin Delta must be numeric for pp formatting.");
const emptyBrokerSummary = economics.aggregateOrders([], "CEO Preview");
assert(emptyBrokerSummary.count === 0, "Placeholder broker rows must show zero orders.");
assert(emptyBrokerSummary.productionRevenue === 0, "Placeholder broker rows must show zero production revenue.");
assert(emptyBrokerSummary.ceoPreviewRevenue === 0, "Placeholder broker rows must show zero CEO Preview revenue.");
assert(emptyBrokerSummary.netRevenue === 0, "Placeholder broker rows must show zero net service revenue.");
assert(emptyBrokerSummary.cost === 0, "Placeholder broker rows must show zero operational cost.");
assert(emptyBrokerSummary.profit === 0, "Placeholder broker rows must show zero gross profit.");
assert(emptyBrokerSummary.grossMargin === 0, "Placeholder broker rows must show zero gross margin.");
assert(emptyBrokerSummary.averageRevenuePerOrder === 0, "Placeholder broker rows must show zero average order value.");
assert(emptyBrokerSummary.brokerFeeTotal === 0, "Placeholder broker rows must show zero broker fee total.");
assert(emptyBrokerSummary.belowFloorCount === 0, "Placeholder broker rows must show zero below-floor orders.");
assert(emptyBrokerSummary.warningsCount === 0, "Placeholder broker rows must show zero warnings.");

[
  "Order Economics Details",
  "Stage Economics Summary",
  "Route Economics Summary",
  "Open Order Economics",
  "handling-only",
].forEach((label) => includes(combined, label, `drill-down/details ${label}`));

[
  "actual-trip.html",
  "js/actualTrip.js",
  "docs/logistics-project-bootstrap",
  "Actual Trip Data Prototype",
].forEach((forbidden) => {
  assert(!combined.includes(forbidden), `Forbidden Logistics reference found: ${forbidden}.`);
});

console.log(JSON.stringify({
  status: "passed",
  page: "economics.html",
  script: "js/economicsReview.js",
  tabs: ["Overview", "Orders", "Routes", "Brokers", "Component Audit", "Warnings"],
  logisticsReferences: "none",
}, null, 2));
