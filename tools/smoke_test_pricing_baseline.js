const fs = require("fs");
const vm = require("vm");

function createLocalStorage() {
  const store = new Map();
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
    keys() {
      return Array.from(store.keys());
    },
  };
}

const localStorage = createLocalStorage();
const context = {
  window: { localStorage },
  console,
};
context.window.window = context.window;
context.localStorage = localStorage;
vm.createContext(context);

[
  "js/zoneZipMap.js",
  "js/variables.js",
  "js/pricingConfig.js",
  "js/mockData.js",
  "js/calculator.js",
].forEach((file) => {
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
});

const requiredBuckets = [
  "currentVariables",
  "variablesVersions",
  "vehicles",
  "routeEconomics",
  "routeEconomicsSeedVersion",
  "fuelPrices",
  "drafts",
  "estimates",
  "calculationLogs",
];

for (const bucket of requiredBuckets) {
  if (!localStorage.getItem(bucket)) {
    throw new Error(`Expected localStorage bucket ${bucket} to be initialized.`);
  }
}

const currentVariables = JSON.parse(localStorage.getItem("currentVariables"));
const versions = JSON.parse(localStorage.getItem("variablesVersions"));
const vehicles = JSON.parse(localStorage.getItem("vehicles"));
const fuelPrices = JSON.parse(localStorage.getItem("fuelPrices"));

if (currentVariables.formulaVersion !== "route-pair-revenue-allocation-v1") {
  throw new Error(`Unexpected formulaVersion ${currentVariables.formulaVersion}.`);
}

if (currentVariables.variablesVersion !== "baseline-2026-06-02") {
  throw new Error(`Unexpected variablesVersion ${currentVariables.variablesVersion}.`);
}

if (!Array.isArray(versions) || versions.length !== 1 || versions[0].status !== "baseline") {
  throw new Error("Expected exactly one baseline variables version.");
}

if (!Array.isArray(vehicles) || vehicles.length < 1) {
  throw new Error("Expected baseline vehicles to be stored.");
}

if (!Array.isArray(fuelPrices) || fuelPrices.length !== 2) {
  throw new Error("Expected Regular and Diesel fuel price baseline records.");
}

const quote = JSON.parse(JSON.stringify(context.window.CalculatorMockData));
const result = context.window.PricingCalculator.calculateQuote(quote);

if (currentVariables.settings.coiFee !== 35) {
  throw new Error(`Expected active baseline COI fee to remain 35, got ${currentVariables.settings.coiFee}.`);
}

if (result.totals.accessFees !== 139) {
  throw new Error(`Expected baseline demo access fees to remain 139, got ${result.totals.accessFees}.`);
}

if (result.totals.rawPrice !== 1460.46) {
  throw new Error(`Expected shadow-mode demo raw price to keep production value 1460.46, got ${result.totals.rawPrice}.`);
}

if (result.totals.finalPrice !== 1470) {
  throw new Error(`Expected shadow-mode demo final price to keep production value 1470, got ${result.totals.finalPrice}.`);
}

console.log(JSON.stringify({
  formulaVersion: currentVariables.formulaVersion,
  variablesVersion: currentVariables.variablesVersion,
  coiFee: currentVariables.settings.coiFee,
  buckets: requiredBuckets,
  baselineVehicleCount: vehicles.length,
  baselineFuelTypes: fuelPrices.map((fuel) => fuel.fuelType),
  accessFees: result.totals.accessFees,
  rawPrice: result.totals.rawPrice,
  demoFinalPrice: result.totals.finalPrice,
}, null, 2));
