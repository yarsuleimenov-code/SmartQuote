const fs = require("fs");
const vm = require("vm");

function assert(value, message) { if (!value) throw new Error(message); }
function node() { return { className: "", textContent: "", innerHTML: "", classList: { add() {}, remove() {} } }; }

const elements = new Map([
  ["bdFormulaTraceStatus", node()], ["bdFormulaTraceNotice", node()], ["bdFormulaTraceSteps", node()], ["bdFormulaTraceReconciliation", node()],
]);
const disclosures = [{ open: false }, { open: true }];
const document = {
  getElementById: (id) => elements.get(id) || null,
  querySelectorAll: (selector) => selector === "#bdFormulaTraceSteps > details" ? disclosures : [],
};
const context = vm.createContext({ document, Intl, window: {} });
vm.runInContext(fs.readFileSync("js/formulaTraceView.js", "utf8"), context, { filename: "js/formulaTraceView.js" });

const step = { label: "Long production stage", purpose: "Audit", formula: "A + B", substitution: "1 + 2", inputs: [{ name: "A", value: 1, unit: "USD", source: { type: "Pricing Variables", version: "pricing-version-with-a-very-long-id", key: "settings.a" } }], raw_result: 3, final_result: 3, unit: "USD", rules: [] };
["MATCH", "ROUNDING DIFFERENCE", "MISMATCH"].forEach((status) => {
  context.window.FormulaTraceView.render({ steps: [step], reconciliation: { status, calculated_total: 3, quoted_total: status === "MISMATCH" ? 4 : 3, delta: status === "MISMATCH" ? -1 : 0 } }, true);
  assert(elements.get("bdFormulaTraceStatus").textContent === status, `Expected ${status} status.`);
  assert(elements.get("bdFormulaTraceSteps").innerHTML.includes("pricing-version-with-a-very-long-id"), "Expected provenance in trace UI.");
  assert(disclosures.every((details) => details.open), "Expected every trace stage to be open after render.");
  if (status === "MISMATCH") assert(elements.get("bdFormulaTraceReconciliation").innerHTML.includes("Diagnostic warning"), "Expected mismatch warning.");
});
context.window.FormulaTraceView.render(null, true);
assert(elements.get("bdFormulaTraceStatus").textContent === "TRACE INCOMPLETE", "Expected legacy trace-incomplete state.");
assert(elements.get("bdFormulaTraceNotice").textContent.includes("legacy frozen estimate"), "Expected explicit legacy notice.");
context.window.FormulaTraceView.setExpanded(true);
assert(disclosures.every((details) => details.open), "Expand all must open every stage.");
context.window.FormulaTraceView.setExpanded(false);
assert(disclosures.every((details) => !details.open), "Collapse all must close every stage.");

console.log(JSON.stringify({ status: "PASS", states: ["MATCH", "ROUNDING DIFFERENCE", "MISMATCH", "TRACE INCOMPLETE"], controls: ["Expand all", "Collapse all"] }, null, 2));
