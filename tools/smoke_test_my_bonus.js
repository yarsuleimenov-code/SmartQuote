const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const listeners = {};
const context = {
  window: {},
  document: { readyState: "loading", addEventListener(type, handler) { listeners[type] = handler; } },
  Intl,
  Date,
  Number,
  console,
};
context.window.window = context.window;
context.window.document = context.document;
vm.createContext(context);

for (const file of ["js/myBonusData.js", "js/myBonus.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
}

const data = context.window.MyBonusMockData;
const app = context.window.MyBonusApp;
assert(data && app, "My Bonus data and app contracts must load.");
assert.strictEqual(data.broker.label, "Arthur Morgan");
assert(Object.isFrozen(data) && Object.isFrozen(data.periods), "Mock data container must be fixed.");
assert.strictEqual(data.defaultPeriodId, "2026-07");
assert.strictEqual(data.brokerFeeRate, 0.04, "Mock dataset must expose the current 4% broker fee rate once.");

const july = data.periods.find((period) => period.id === "2026-07");
const summary = app.summarizePeriod(july);
assert.deepStrictEqual(JSON.parse(JSON.stringify(summary)), {
  closedOrders: 6,
  eligibleOrders: 5,
  eligibleRevenue: 8450,
  confirmedBonus: 188,
  pendingBonus: 150,
  projectedMonthEndBonus: 338,
  completionPercent: 84.5,
  remainingToNextTier: 1550,
});
assert.deepStrictEqual(Array.from(new Set(july.orders.map((order) => order.status))).sort(), ["Confirmed", "Excluded", "Pending Review"]);
assert(july.orders.find((order) => order.status === "Excluded").reason, "Excluded order must explain why it contributes zero.");
const allOrders = data.periods.flatMap((period) => period.orders);
assert(allOrders.every((order) => order.finalPrice >= 500 && order.finalPrice <= 3000), "Every mock check must stay within $500-$3,000.");
assert(allOrders.filter((order) => order.status !== "Excluded").every((order) => order.rate === 0.04), "Every eligible mock order must use the 4% broker fee rate.");
assert(allOrders.every((order) => order.bonusBasis <= order.finalPrice), "Broker Fee Base must not exceed Final Price.");
assert(allOrders.every((order) => app.estimatedBonus(order) === order.bonusBasis * order.rate), "Estimated Bonus must equal Broker Fee Base x Broker Fee Rate.");
assert(data.periods.some((period) => period.orders.length === 0 && !period.unavailable), "Dataset must include no-closed-orders state.");
assert(data.periods.some((period) => period.unavailable), "Dataset must include unavailable state.");
assert(data.periods.some((period) => period.orders.length > 0 && period.orders.every((order) => order.status === "Pending Review")), "Dataset must include all-pending state.");
assert(data.periods.some((period) => period.targetRevenue == null && !period.unavailable), "Dataset must include unavailable-target state.");

const html = fs.readFileSync(path.join(root, "my-bonus.html"), "utf8");
for (const id of ["bonusPeriod", "bonusKpis", "bonusProgressBar", "bonusOrderRows", "bonusEmptyState"]) {
  assert.strictEqual((html.match(new RegExp(`id=["']${id}["']`, "g")) || []).length, 1, `${id} must be unique.`);
}
for (const text of ["Synthetic demonstration data", "not a payroll commitment", "Broker Fee Base × Broker Fee Rate (4%)", "Confirmed", "Pending Review", "Excluded"]) {
  assert(html.includes(text), `Page must explain ${text}.`);
}
assert(html.includes(".bonus-status::before"), "Statuses must use compact semantic dots.");
const statusRule = html.match(/\.bonus-status \{([^}]*)\}/)?.[1] || "";
assert(!statusRule.includes("background:") && !statusRule.includes("border-radius:"), "Status container must not use a pill background or shape.");
assert(!html.includes(".bonus-status--confirmed {") && !html.includes(".bonus-status--pending {") && !html.includes(".bonus-status--excluded {"), "Status variants must style dots only.");
assert(!html.includes("localStorage") && !html.includes("Google Sheets") && !html.includes("Apps Script"), "Wireframe must remain isolated from production data and integrations.");
assert(html.indexOf("js/myBonusData.js") < html.indexOf("js/myBonus.js"), "Fixed data must load separately before render logic.");

console.log(JSON.stringify({ status: "passed", periods: data.periods.length, july: summary }, null, 2));
