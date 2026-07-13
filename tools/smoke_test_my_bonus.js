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
assert.strictEqual(data.broker.label, "Alex Morgan — Demo Broker");
assert(Object.isFrozen(data) && Object.isFrozen(data.periods), "Mock data container must be fixed.");
assert.strictEqual(data.defaultPeriodId, "2026-07");

const july = data.periods.find((period) => period.id === "2026-07");
const summary = app.summarizePeriod(july);
assert.deepStrictEqual(JSON.parse(JSON.stringify(summary)), {
  closedOrders: 6,
  eligibleOrders: 5,
  eligibleRevenue: 48000,
  confirmedBonus: 570,
  pendingBonus: 390,
  projectedMonthEndBonus: 1180,
  completionPercent: 84.95575221238938,
  remainingToNextTier: 8500,
});
assert.deepStrictEqual(Array.from(new Set(july.orders.map((order) => order.status))).sort(), ["Confirmed", "Excluded", "Pending Review"]);
assert(july.orders.find((order) => order.status === "Excluded").reason, "Excluded order must explain why it contributes zero.");
assert(data.periods.some((period) => period.orders.length === 0 && !period.unavailable), "Dataset must include no-closed-orders state.");
assert(data.periods.some((period) => period.unavailable), "Dataset must include unavailable state.");
assert(data.periods.some((period) => period.orders.length > 0 && period.orders.every((order) => order.status === "Pending Review")), "Dataset must include all-pending state.");
assert(data.periods.some((period) => period.targetRevenue == null && !period.unavailable), "Dataset must include unavailable-tier state.");

const html = fs.readFileSync(path.join(root, "my-bonus.html"), "utf8");
for (const id of ["bonusPeriod", "bonusKpis", "bonusProgressBar", "bonusOrderRows", "bonusEmptyState"]) {
  assert.strictEqual((html.match(new RegExp(`id=["']${id}["']`, "g")) || []).length, 1, `${id} must be unique.`);
}
for (const text of ["Prototype / mock compensation view", "not a payroll commitment", "How the estimate is calculated", "Confirmed", "Pending Review", "Excluded"]) {
  assert(html.includes(text), `Page must explain ${text}.`);
}
assert(!html.includes("localStorage") && !html.includes("Google Sheets") && !html.includes("Apps Script"), "Wireframe must remain isolated from production data and integrations.");
assert(html.indexOf("js/myBonusData.js") < html.indexOf("js/myBonus.js"), "Fixed data must load separately before render logic.");

console.log(JSON.stringify({ status: "passed", periods: data.periods.length, july: summary }, null, 2));
