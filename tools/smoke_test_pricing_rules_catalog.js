const fs = require("fs");
const path = require("path");
const vm = require("vm");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function firstColumnIds(csv) {
  return new Set([...csv.matchAll(/^"([^"]+)"/gm)].map((match) => match[1]));
}

const root = path.resolve(__dirname, "..");
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, "js/pricingRulesCatalog.js"), "utf8"), context);
const rules = context.window.PricingRulesCatalog;
const formulaIds = firstColumnIds(fs.readFileSync(path.join(root, "docs/formula-spec/normalized/formula_registry.csv"), "utf8"));
const variableIds = firstColumnIds(fs.readFileSync(path.join(root, "docs/formula-spec/normalized/variable_registry.csv"), "utf8"));
const referenceIds = firstColumnIds(fs.readFileSync(path.join(root, "docs/formula-spec/normalized/reference_registry.csv"), "utf8"));
const traceIds = new Set(["order-inputs", "shipment-totals", "route", "crew", "stage-pickup", "stage-interstate", "stage-delivery", "access-fees", "additional-charges", "price-before-rounding", "final-price"]);
const allowedModes = new Set(["PRODUCTION", "SHADOW", "TO_BE"]);
const allowedStatuses = new Set(["IMPLEMENTED", "PARTIAL", "DOCUMENTATION_ONLY", "NOT_IMPLEMENTED"]);
const required = ["id", "name", "description", "domain", "stage", "condition", "outcome", "mode", "implementation_status", "implementation_path"];

assert(Array.isArray(rules) && rules.length >= 15 && rules.length <= 30, "Catalog must contain 15–30 curated rules.");
assert(new Set(rules.map((rule) => rule.id)).size === rules.length, "Rule IDs must be unique.");
rules.forEach((rule) => {
  required.forEach((field) => assert(rule[field] !== undefined && rule[field] !== "", `${rule.id} missing ${field}.`));
  assert(allowedModes.has(rule.mode), `${rule.id} has invalid mode.`);
  assert(allowedStatuses.has(rule.implementation_status), `${rule.id} has invalid implementation status.`);
  assert(Number.isInteger(rule.execution_order) && rule.execution_order > 0, `${rule.id} has invalid execution order.`);
  assert(fs.existsSync(path.join(root, rule.implementation_path)), `${rule.id} implementation path does not exist.`);
  rule.formula_ids.forEach((id) => assert(formulaIds.has(id), `${rule.id} has unknown formula ${id}.`));
  rule.variable_dependencies.forEach((id) => assert(variableIds.has(id), `${rule.id} has unknown variable ${id}.`));
  rule.reference_dependencies.forEach((id) => assert(referenceIds.has(id), `${rule.id} has unknown reference ${id}.`));
  rule.trace_stage_ids.forEach((id) => assert(traceIds.has(id), `${rule.id} has invalid trace stage ${id}.`));
  if (rule.mode === "PRODUCTION") {
    assert(rule.implementation_status === "IMPLEMENTED" || rule.implementation_status === "PARTIAL", `${rule.id} falsely claims Production without runtime status.`);
    assert(rule.implementation_path.startsWith("js/"), `${rule.id} Production rule must point to runtime implementation.`);
  }
  if (rule.mode === "TO_BE") assert(rule.implementation_status === "NOT_IMPLEMENTED", `${rule.id} TO-BE rule must be NOT_IMPLEMENTED.`);
});

const orderedKeys = rules.filter((rule) => rule.execution_order).map((rule) => `${rule.mode}:${rule.stage}:${rule.execution_order}`);
assert(new Set(orderedKeys).size === orderedKeys.length, "Execution order must be unique within mode and stage.");
assert(rules.some((rule) => rule.mode === "SHADOW" && /Route Economics/.test(rule.name)), "Route Economics must remain represented as SHADOW.");
assert(!rules.some((rule) => rule.mode === "PRODUCTION" && /global minimum|minimum customer charge/i.test(`${rule.name} ${rule.description}`)), "Global minimum customer charge must not be an active Production rule.");

const modelSource = fs.readFileSync(path.join(root, "js/pricingRulesCatalog.js"), "utf8");
assert(!/\b(?:rate|fee|amount|increment|threshold|value)\s*:\s*-?\d/i.test(modelSource), "Catalog must not contain authoritative numeric values.");
const html = fs.readFileSync(path.join(root, "pricing-rules.html"), "utf8");
const page = fs.readFileSync(path.join(root, "js/pricingRulesPage.js"), "utf8");
const navigation = fs.readFileSync(path.join(root, "js/navigationConfig.js"), "utf8");
assert(html.includes("js/pricingRulesCatalog.js") && html.includes("js/pricingRulesPage.js"), "Pricing Rules scripts must be loaded.");
assert(navigation.includes('page("pricing-rules", "Pricing Rules", "pricing-rules.html"'), "Pricing Rules must have a working navigation route.");
assert(page.includes('state = { search: "", domain: "all", mode: "active"'), "TO-BE rules must be hidden by default.");
assert(!/contenteditable|type="number"/.test(html), "Pricing Rules UI must remain read-only.");

const counts = rules.reduce((result, rule) => {
  result.mode[rule.mode] = (result.mode[rule.mode] || 0) + 1;
  result.status[rule.implementation_status] = (result.status[rule.implementation_status] || 0) + 1;
  return result;
}, { mode: {}, status: {} });
console.log(JSON.stringify({ status: "passed", rules: rules.length, ...counts }));
