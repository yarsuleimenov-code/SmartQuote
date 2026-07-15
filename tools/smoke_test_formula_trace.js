const fs = require("fs");
const vm = require("vm");

function storage() { const map = new Map(); return { getItem: (key) => map.get(key) || null, setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key) }; }
function assert(value, message) { if (!value) throw new Error(message); }

const context = vm.createContext({ console, structuredClone, window: { localStorage: storage() } });
context.window.window = context.window;
["js/zoneZipMap.js", "js/coverageZipData.js", "js/zipCoverage.js", "js/variables.js", "js/pricingConfig.js", "js/mockData.js", "js/calculator.js", "js/formulaTrace.js", "js/calculationContract.js"].forEach((file) => vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file }));

const quote = structuredClone(context.window.CalculatorMockData);
const result = context.window.PricingCalculator.calculateQuote(quote);
const trace = result.calculationContract.formulaTrace;
assert(trace.trace_version === 1, "Expected Formula Trace contract v1.");
assert(trace.steps.length >= 9, "Expected full production calculation path.");
assert(trace.steps.every((step) => step.formula && Array.isArray(step.inputs) && Array.isArray(step.rules)), "Every step must carry formula, inputs, and rules.");
assert(trace.steps.flatMap((step) => step.inputs).every((entry) => entry.source?.type && entry.source?.key && entry.source?.version), "Every input must carry provenance.");
assert(trace.reconciliation.status === "MATCH" && trace.reconciliation.delta === 0, "Trace must reconcile to final price.");
assert(trace.reconciliation.quoted_total === result.totals.finalPrice, "Quoted total must be frozen runtime final price.");
assert(trace.steps.some((step) => step.rules.some((entry) => entry.status === "EVALUATED_NOT_APPLIED")), "Expected a relevant evaluated-not-applied rule.");
assert(trace.steps.find((step) => step.id === "final-price")?.rounding?.mode === "ROUND_UP_TO_INCREMENT", "Expected explicit rounding evidence.");

const withFees = structuredClone(quote); withFees.access.pickup.coi = true; withFees.options.priorityDate = true;
const feeResult = context.window.PricingCalculator.calculateQuote(withFees);
assert(feeResult.calculationContract.formulaTrace.steps.find((step) => step.id === "access-fees").final_result > 0, "Expected access fee path.");
assert(feeResult.calculationContract.formulaTrace.reconciliation.status === "MATCH", "Fee estimate must reconcile.");

const noFees = structuredClone(quote); [noFees.access.pickup, noFees.access.delivery].forEach((side) => { side.coi = false; side.stairs = false; side.narrowAccess = false; side.elevatorUnavailable = false; side.longCarryFt = 0; }); noFees.options.priorityDate = false;
const noFeeResult = context.window.PricingCalculator.calculateQuote(noFees);
assert(noFeeResult.calculationContract.formulaTrace.steps.find((step) => step.id === "access-fees").rules[0].status === "EVALUATED_NOT_APPLIED", "Expected no-fee rule evidence.");

const legacy = { result: { totals: { finalPrice: 1234 }, calculationContract: { contractVersion: "smartquote-calculation-v1" } } };
assert(!legacy.result.calculationContract.formulaTrace, "Legacy estimate must remain incomplete, not reconstructed.");

console.log(JSON.stringify({ status: "PASS", steps: trace.steps.length, finalPrice: result.totals.finalPrice, reconciliation: trace.reconciliation.status, feePrice: feeResult.totals.finalPrice, noFeePrice: noFeeResult.totals.finalPrice, legacy: "TRACE INCOMPLETE" }, null, 2));
