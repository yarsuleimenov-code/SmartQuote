const fs = require("fs");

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
const sidebar = read("sidebar.js");
const combined = [html, js, sidebar].join("\n");

includes(html, "Economics Review", "page title Economics Review");
includes(html, "CEO Preview / Audit Layer", "CEO Preview / Audit Layer label");
includes(html, "Production pricing remains unchanged", "production pricing unchanged note");
includes(sidebar, "Economics Review", "sidebar Economics Review entry");

[
  "Overview",
  "Orders",
  "Routes",
  "Brokers",
  "Components",
  "Warnings",
].forEach((label) => includes(html, label, `tab label ${label}`));

[
  "Period",
  "Date Range",
  "Route",
  "Direction",
  "Broker",
  "Source",
  "Status",
  "Pricing Mode",
  "Group By",
  "This Week",
  "Last Week",
  "This Month",
  "Last Month",
  "This Quarter",
  "Custom",
  "Production",
  "Route Economics v1 Shadow",
  "Route Economics v2 Shadow",
  "CEO Preview",
].forEach((label) => includes(html, label, `filter/control ${label}`));

[
  "Orders Count",
  "Total Customer Price",
  "Net Service Revenue",
  "Operational Cost",
  "Gross Profit",
  "Gross Margin",
  "Average Markup",
  "Broker Fee Total",
  "Protection Plan Revenue",
  "Damage Surcharge / Reserve",
  "Average Revenue per Order",
  "Average Profit per Order",
  "Orders Below Floor",
  "Warnings Count",
  "Production Revenue",
  "CEO Preview Revenue",
  "Revenue Delta vs Production",
  "Margin Delta",
  "Route Economics Impact",
].forEach((label) => includes(js, label, `KPI ${label}`));

[
  "Order / Estimate ID",
  "Date",
  "Customer",
  "Broker",
  "Source",
  "Status",
  "Route",
  "Direction",
  "Volume",
  "Weight",
  "Production Price",
  "CEO Preview Price",
  "Price Delta",
  "Net Service Revenue",
  "Operational Cost",
  "Gross Profit",
  "Gross Margin",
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
  "Floor Status",
  "Warnings",
  "Actions",
  "Open Cost Breakdown",
  "View Details",
].forEach((label) => includes(combined, label, `Orders table field ${label}`));

[
  "Total Volume",
  "Total Weight",
  "Average Utilization",
  "Route Economics v1",
  "Route Economics v2",
  "Orders Below Floor",
].forEach((label) => includes(html, label, `Routes table field ${label}`));

[
  "Average Order Value",
  "Broker Fee Total",
  "CEO can compare sales economics by broker",
].forEach((label) => includes(html, label, `Brokers table field ${label}`));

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
].forEach((label) => includes(html, label, `Components table field ${label}`));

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
  "netServiceRevenue",
  "grossProfit",
  "grossMargin",
  "markup",
  "priceDelta",
  "stageRevenue",
].forEach((label) => includes(js, label, `data/formula helper ${label}`));

[
  "Order Economics Details",
  "Stage Economics Summary",
  "Route Economics Summary",
  "Open Cost Breakdown",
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
  tabs: ["Overview", "Orders", "Routes", "Brokers", "Components", "Warnings"],
  logisticsReferences: "none",
}, null, 2));
