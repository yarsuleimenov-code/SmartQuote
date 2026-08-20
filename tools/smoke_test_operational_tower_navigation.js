const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const context = {
  window: {},
  document: { readyState: "loading", addEventListener() {} },
  URLSearchParams,
  Set,
  console,
};
context.window.window = context.window;
context.window.document = context.document;
context.window.location = { pathname: "/index.html", search: "" };
context.window.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
vm.createContext(context);

for (const file of ["js/navigationConfig.js", "js/navigation.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
}

const registry = context.window.OperationalTowerNavigation;
const runtime = context.window.OperationalTowerNavigationRuntime;
assert(registry && runtime, "Registry and runtime must load.");
assert.strictEqual(registry.modules.length, 9, "Expected exactly nine business modules.");
assert.strictEqual(registry.storageKey, "zot-nav:v1:expanded-module", "Expected versioned accordion storage key.");

const moduleIds = registry.modules.map((module) => module.id);
assert.strictEqual(new Set(moduleIds).size, moduleIds.length, "Module IDs must be unique.");
const items = registry.modules.flatMap((module) => module.items);
const hiddenItems = registry.hiddenItems || [];
const allItems = [...items, ...hiddenItems];
const itemIds = allItems.map((item) => item.id);
assert.strictEqual(new Set(itemIds).size, itemIds.length, "Page IDs must be unique.");

const routedItems = allItems.filter((item) => item.target?.href);
const routes = routedItems.map((item) => item.target.href);
assert.strictEqual(new Set(routes).size, routes.length, "Routes must not be duplicated without an alias.");

for (const item of allItems) {
  if (["active", "beta", "deprecated"].includes(item.navigationStatus)) {
    assert(item.target?.href, `${item.id} must have a route.`);
  }
  if (item.navigationStatus === "planned") {
    assert.strictEqual(item.target, null, `${item.id} planned target must be null.`);
    assert(!runtime.renderItem(item, false).includes("<a"), `${item.id} must not render as an anchor.`);
    assert(runtime.renderItem(item, false).includes('aria-disabled="true"'), `${item.id} must be aria-disabled.`);
  }
}

const byModule = Object.fromEntries(registry.modules.map((module) => [module.id, module]));
assert.deepStrictEqual(Array.from(byModule.dispatching.items, (item) => item.label), [
  "Orders",
  "Route Planning",
  "Schedule Board",
  "PU/DEL Table",
  "Dispatch Alerts",
], "Dispatching must expose separate Orders and Route Planning entries.");
const routePlanning = byModule.dispatching.items.find((item) => item.id === "route-planning");
assert(routePlanning, "Route Planning must be registered in Dispatching.");
assert.strictEqual(routePlanning.target.href, "route-planning.html");
assert.strictEqual(routePlanning.navigationStatus, "beta");
const vendorsDirectory = byModule["knowledge-base"].items.find((item) => item.id === "vendors-purchasing");
assert(vendorsDirectory, "Vendors & Purchasing must be registered in Knowledge Base.");
assert.strictEqual(vendorsDirectory.target.href, "vendors_new.html", "Vendors & Purchasing must open the accepted Vendors_new page.");
const contactDirectory = byModule["knowledge-base"].items.find((item) => item.id === "contact-directory");
assert(contactDirectory, "Contact Directory must be registered in Knowledge Base.");
assert.strictEqual(contactDirectory.target.href, "contacts_directory.html");
assert.strictEqual(contactDirectory.navigationStatus, "beta");
assert.deepStrictEqual(Array.from(contactDirectory.legacyVisibility), ["admin", "basic"], "Contact Directory must be visible without Admin Login.");
const broker = byModule["broker-calculator"];
const estimateDocument = broker.items.find((item) => item.id === "estimate-document");
assert(estimateDocument, "Estimate Document must be in Broker Calculator.");
assert.strictEqual(estimateDocument.target.href, "estimate-document.html");
assert.strictEqual(estimateDocument.navigationStatus, "active");
assert.strictEqual(estimateDocument.owner, "broker-calculator");
const myBonus = broker.items.find((item) => item.id === "my-bonus");
assert(myBonus, "My Bonus must replace Cost Summary in Broker Calculator.");
assert.strictEqual(myBonus.target.href, "my-bonus.html");
assert.strictEqual(myBonus.navigationStatus, "active");
assert.strictEqual(myBonus.productMaturity, "prototype");
assert.strictEqual(myBonus.owner, "broker-calculator");
assert(!broker.items.some((item) => item.id === "cost-summary" || item.label === "Cost Summary"), "Cost Summary placeholder must be removed.");
const activeMyBonus = runtime.findActiveEntry(runtime.visibleModules(registry, "basic"), "/my-bonus.html");
assert.strictEqual(activeMyBonus.item?.id, "my-bonus", "My Bonus route must receive active state.");

const logistics = byModule.logistics;
assert.deepStrictEqual(Array.from(logistics.items, (item) => item.label), ["Actual Trip Data"]);
const actualTrip = logistics.items[0];
assert.strictEqual(actualTrip.navigationStatus, "beta");
assert.strictEqual(actualTrip.productMaturity, "prototype");
assert.strictEqual(actualTrip.target.type, "internal");
assert.strictEqual(actualTrip.target.href, "actual-trip.html");
assert.strictEqual(actualTrip.source.branch, "logistics-operations-extraction");
assert.strictEqual(actualTrip.source.commit, "a1741fada8629f39791892747bb392f2ebfd12fa");
assert(fs.existsSync(path.join(root, "actual-trip.html")), "Actual Trip Data HTML route must exist in main.");
assert(fs.existsSync(path.join(root, "js/actualTrip.js")), "Actual Trip Data runtime must exist in main.");
const actualTripMarkup = runtime.renderItem(actualTrip, true);
assert(actualTripMarkup.includes("<a"), "Actual Trip Data must render as a link.");
assert(actualTripMarkup.includes("Beta"), "Actual Trip Data must render a Beta badge.");
assert(actualTripMarkup.includes('aria-current="page"'), "Actual Trip Data must render active semantics.");
for (const forbidden of ["Interstate Trips", "Route Schedule", "In-Transit Control", "Exceptions"]) {
  assert(!logistics.items.some((item) => item.label === forbidden), `Logistics must not include ${forbidden}.`);
}

const invoices = hiddenItems.find((item) => item.id === "invoices");
assert(invoices && invoices.navigationStatus === "hidden", "Invoices must be hidden.");
assert(!runtime.visibleModules(registry, "admin").flatMap((module) => module.items).some((item) => item.id === "invoices"), "Hidden items must not render.");

const ownership = {
  orders: "dispatching",
  ebol: "warehouse",
  "economics-review": "ceo",
  "internal-cost-breakdown": "ceo",
  "system-lifecycle": "knowledge-base",
};
for (const [id, owner] of Object.entries(ownership)) {
  assert.strictEqual(items.find((item) => item.id === id)?.owner, owner, `${id} owner must be ${owner}.`);
}

assert.strictEqual(runtime.normalizeRoute("/estimates.html?estimateId=ES-1#review"), "estimates");
const adminModules = runtime.visibleModules(registry, "admin");
const visibleRoutedItems = adminModules.flatMap((module) => module.items).filter((item) => item.target?.href);
for (const item of visibleRoutedItems) {
  const extensionless = item.target.href.replace(/\.html$/i, "");
  for (const pathname of [
    `/${item.target.href}`,
    `/${extensionless}`,
    `/deployed/runtime/${item.target.href}`,
    `/deployed/runtime/${extensionless}/`,
    `/${extensionless}?source=smoke#current`,
  ]) {
    const activeRoute = runtime.findActiveEntry(adminModules, pathname);
    assert.strictEqual(activeRoute.item?.id, item.id, `${pathname} must activate ${item.id}.`);
    assert.strictEqual(runtime.resolveInitialExpanded(adminModules, activeRoute, "engine"), activeRoute.module.id, `${pathname} must expand its active module.`);
    assert.strictEqual(visibleRoutedItems.filter((candidate) => runtime.normalizeRoute(candidate.target.href) === activeRoute.currentRoute).length, 1, `${pathname} must match exactly one sidebar item.`);
  }
}
const activeEstimate = runtime.findActiveEntry(adminModules, "/estimate-document.html?estimateId=ES-1");
assert.strictEqual(activeEstimate.item.id, "estimate-document", "Query parameters must not break active route detection.");
assert.strictEqual(runtime.resolveInitialExpanded(adminModules, activeEstimate, "engine"), "broker-calculator", "Active module must override saved state.");
assert.strictEqual(runtime.resolveInitialExpanded(adminModules, { module: null }, "engine"), "engine", "Valid saved module must be restored.");
const activeActualTrip = runtime.findActiveEntry(adminModules, "/actual-trip.html?tripId=TRIP-1#allocation");
assert.strictEqual(activeActualTrip.item.id, "actual-trip-data", "Actual Trip query/hash must resolve to the Logistics route.");
assert.strictEqual(runtime.resolveInitialExpanded(adminModules, activeActualTrip, "engine"), "logistics", "Active Actual Trip route must expand Logistics.");

const internalSectionLabels = ["Overview", "Route Timeline", "Orders / Manifest", "Trip Legs", "Texas Warehouse Event", "Order-Level Revenue", "Allocation Preview", "Reconciliation", "Validation Issues"];
for (const label of internalSectionLabels) {
  assert(!items.some((item) => item.label === label), `${label} must remain internal screen navigation.`);
}

const basicModules = runtime.visibleModules(registry, "basic");
assert.deepStrictEqual(Array.from(basicModules, (module) => module.id), [
  "broker-calculator",
  "dispatching",
  "logistics",
  "warehouse",
  "analytics",
  "ceo",
  "engine",
  "knowledge-base",
], "Public navigation must expose all modules except Administration.");
assert(!basicModules.some((module) => module.id === "administration"), "Public navigation must hide Administration.");
for (const publicModule of ["ceo", "engine", "logistics"]) {
  assert(basicModules.some((module) => module.id === publicModule), `${publicModule} must be public.`);
}
assert(basicModules.flatMap((module) => module.items).some((item) => item.id === "actual-trip-data"), "Actual Trip Data must be public.");
assert(basicModules.flatMap((module) => module.items).some((item) => item.id === "contact-directory"), "Contact Directory must be shown without Admin Login.");
assert(adminModules.flatMap((module) => module.items).some((item) => item.id === "contact-directory"), "Contact Directory must remain available to an admin session.");
assert.strictEqual(adminModules.length, 9, "Admin must see all nine modules.");
assert(adminModules.some((module) => module.id === "administration"), "Admin navigation must expose Administration.");
assert.deepStrictEqual(
  Array.from(adminModules, (module) => module.id).filter((id) => !basicModules.some((module) => module.id === id)),
  ["administration"],
  "Login/logout must change only Administration visibility.",
);
const estimatesHtml = fs.readFileSync(path.join(root, "estimates.html"), "utf8");
assert(!estimatesHtml.includes("actual-trip.html") && !estimatesHtml.includes("Actual Trip Data Prototype"), "Historical Estimates entry point must not be restored.");

for (const route of routes) {
  assert(fs.existsSync(path.join(root, route)), `Existing route file is missing: ${route}`);
}
assert(fs.existsSync(path.join(root, "admin-login.html")), "Admin Login route must remain.");

const loader = fs.readFileSync(path.join(root, "sidebar.js"), "utf8");
assert(loader.includes("js/navigationConfig.js") && loader.includes("js/navigation.js"), "sidebar.js must remain the compatibility entry point.");
const navigationRuntime = fs.readFileSync(path.join(root, "js/navigation.js"), "utf8");
assert(navigationRuntime.includes('href="admin-login.html"'), "Public utility must expose Admin Login.");
assert(navigationRuntime.includes('id="adminLogout"'), "Admin utility must expose Sign Out.");
assert(navigationRuntime.includes('fetch("/api/admin/session")'), "Existing admin session verification must remain.");
assert(navigationRuntime.includes('fetch("/api/admin/logout"'), "Existing admin logout endpoint must remain.");
const middleware = fs.readFileSync(path.join(root, "functions/_middleware.js"), "utf8");
for (const publicRoute of ["actual-trip.html", "breakdown.html", "economics.html", "variables.html", "references.html", "coverage-zips.html", "formulas.html"]) {
  assert(!middleware.includes(`"/${publicRoute}"`), `${publicRoute} must not require admin middleware login.`);
}

console.log(JSON.stringify({
  status: "passed",
  modules: registry.modules.length,
  pages: allItems.length,
  activeAndBetaRoutes: allItems.filter((item) => ["active", "beta"].includes(item.navigationStatus)).length,
  plannedItems: allItems.filter((item) => item.navigationStatus === "planned").length,
  hiddenItems: hiddenItems.length,
  storageKey: registry.storageKey,
}, null, 2));
