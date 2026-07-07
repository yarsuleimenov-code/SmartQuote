const fs = require("fs");
const path = require("path");
const vm = require("vm");

const repoRoot = path.resolve(__dirname, "..");
const uatDocPath = path.join(repoRoot, "docs", "calculator-pricing-sprint-2026-07-06", "route-economics-uat-cases.md");
const outputDir = path.join(repoRoot, "outputs", "route_economics_sensitivity");
const outputPath = path.join(outputDir, "scenario_results.json");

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
    clear() {
      store.clear();
    },
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function round(value, digits = 4) {
  const factor = 10 ** digits;
  return Math.round(Number(value || 0) * factor) / factor;
}

function percentile(values, percentileRank) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = (sorted.length - 1) * percentileRank;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

function loadContext() {
  const localStorage = createLocalStorage();
  const context = { window: { localStorage }, localStorage, console };
  context.window.window = context.window;
  vm.createContext(context);
  [
    "js/zoneZipMap.js",
    "js/variables.js",
    "js/pricingConfig.js",
    "js/mockData.js",
    "js/calculator.js",
    "js/calculationContract.js",
  ].forEach((file) => {
    vm.runInContext(fs.readFileSync(path.join(repoRoot, file), "utf8"), context, { filename: file });
  });
  return context;
}

function readUatCases() {
  const content = fs.readFileSync(uatDocPath, "utf8");
  const lines = content.split(/\r?\n/);
  const startIndex = lines.findIndex((line) => line.trim() === "## UAT Cases");
  const endIndex = lines.findIndex((line, index) => index > startIndex && line.startsWith("## "));
  return lines
    .slice(startIndex + 1, endIndex > startIndex ? endIndex : lines.length)
    .filter((line) => /^\| (NY|CA)->/.test(line))
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim()).filter(Boolean);
      return {
        id: cells[0],
        direction: cells[1].replace(/\s+/g, ""),
        cuFt: Number(cells[2]),
        weight: Number(cells[3]),
      };
    });
}

function buildQuote(context, uatCase) {
  const quote = clone(context.window.CalculatorBlankQuote);
  quote.estimateId = uatCase.id;
  quote.route.pickupZip = uatCase.direction === "NY->CA" ? "11211" : "90021";
  quote.route.deliveryZip = uatCase.direction === "NY->CA" ? "90021" : "11211";
  quote.items = [{
    id: "item-1",
    name: uatCase.id,
    length: 12,
    width: 12,
    height: uatCase.cuFt * 12,
    unitMode: "in",
    weight: uatCase.weight,
    qty: 1,
    packaging: "None",
    insurance: "Basic Liability",
    protectionPlan: "RV",
    protectionLegacyType: "Basic Liability",
    declaredValue: 0,
    storageDays: uatCase.id.includes("storage") ? 5 : 0,
    fragile: uatCase.id.includes("fragile-bulky"),
    nonStackable: uatCase.id.includes("fragile-bulky"),
    crated: false,
    comment: "",
  }];
  if (uatCase.id.includes("fvp-priority")) {
    quote.items[0].insurance = "Full Coverage";
    quote.items[0].protectionPlan = "FVP";
    quote.items[0].protectionLegacyType = "Full Coverage";
    quote.items[0].declaredValue = 4000;
    quote.options.priorityDate = true;
  }
  return quote;
}

function applyScenario(context, scenario) {
  const pricingConfig = context.window.PricingConfig;
  const routeEconomics = pricingConfig.readRouteEconomics();
  const pair = routeEconomics.routePairs.find((entry) => entry.id === "ny-ca");
  const outbound = pair.directions.find((entry) => entry.id === "ny-ca-outbound");
  const returned = pair.directions.find((entry) => entry.id === "ca-ny-return");
  routeEconomics.routeEconomicsActivationMode = "SHADOW";
  routeEconomics.routeEconomicsConfigVersion = `sensitivity-${scenario.id}`;
  outbound.plannedUtilization = scenario.nyUtilization;
  returned.plannedUtilization = scenario.caUtilization;
  outbound.revenueAllocationShare = scenario.nyRevenueAllocation;
  returned.revenueAllocationShare = scenario.caRevenueAllocation;
  context.localStorage.setItem("routeEconomics", JSON.stringify(routeEconomics));
  context.window.CalculatorVariables.routeEconomics = pricingConfig.readRouteEconomics();
}

function summarizeScenario(context, scenario, uatCases) {
  applyScenario(context, scenario);
  const rows = uatCases.map((uatCase) => {
    const result = context.window.PricingCalculator.calculateQuote(buildQuote(context, uatCase));
    const audit = result.routeEconomicsAudit;
    const v2 = audit.routeEconomicsV2;
    const delta = audit.routeEconomicsV2Price - audit.productionPrice;
    const deltaPercent = audit.productionPrice ? delta / audit.productionPrice : 0;
    const directionAllocation = uatCase.direction === "NY->CA" ? scenario.nyRevenueAllocation : scenario.caRevenueAllocation;
    return {
      caseId: uatCase.id,
      direction: uatCase.direction,
      cuFt: uatCase.cuFt,
      weight: uatCase.weight,
      selectedBasis: v2.measure,
      productionPrice: audit.productionPrice,
      v1Price: audit.routeEconomicsV1Price,
      v2Price: audit.routeEconomicsV2Price,
      delta,
      deltaPercent,
      highImpactWarning: Math.abs(deltaPercent) > 0.2,
      costFloorWarning: Boolean(v2.financialValidationError) || v2.costFloorDeltaV2 < -0.01,
      routePairOperationalCost: v2.routePairOperationalCost,
      routePairRequiredRevenue: v2.routePairRequiredRevenue,
      routePairMarkupAmount: v2.routePairMarkupAmount,
      routePairMarkupRate: v2.routePairOperationalCost ? v2.routePairMarkupAmount / v2.routePairOperationalCost : 0,
      routePairCostFloor: v2.routePairCostFloor,
      residualRevenue: v2.residualRevenue,
      directionCostFloor: v2.directionCostFloor,
      directionRequiredRevenue: v2.directionRequiredRevenueV2,
      allocatedResidualRevenue: v2.allocatedResidualRevenue,
      directionAllocation,
      plannedUtilization: v2.plannedUtilization,
      plannedCommercialCapacity: v2.plannedCommercialCapacity,
      unitRevenue: v2.directionUnitRevenue,
      reconciliationDelta: v2.reconciliationDelta,
    };
  });
  const deltas = rows.map((row) => row.deltaPercent);
  const nyRows = rows.filter((row) => row.direction === "NY->CA");
  const caRows = rows.filter((row) => row.direction === "CA->NY");
  const average = (items, field) => items.reduce((sum, row) => sum + row[field], 0) / items.length;
  const first = rows[0];
  const maxReconciliationDelta = Math.max(...rows.map((row) => Math.abs(row.reconciliationDelta)));
  return {
    ...scenario,
    nyAverageDelta: round(average(nyRows, "deltaPercent")),
    caAverageDelta: round(average(caRows, "deltaPercent")),
    overallAverageDelta: round(average(rows, "deltaPercent")),
    maximumDelta: round(Math.max(...deltas)),
    minimumDelta: round(Math.min(...deltas)),
    p50Delta: round(percentile(deltas, 0.5)),
    p75Delta: round(percentile(deltas, 0.75)),
    p90Delta: round(percentile(deltas, 0.9)),
    highImpactWarningCount: rows.filter((row) => row.highImpactWarning).length,
    costFloorWarningCount: rows.filter((row) => row.costFloorWarning).length,
    routePairOperationalCost: round(first.routePairOperationalCost, 2),
    routePairRequiredRevenue: round(first.routePairRequiredRevenue, 2),
    reconciledMarkupAmount: round(first.routePairMarkupAmount, 2),
    reconciledMarkupRate: round(first.routePairMarkupRate),
    maxReconciliationDelta: round(maxReconciliationDelta, 6),
    satisfiesFinancialRules: rows.every((row) => !row.costFloorWarning)
      && maxReconciliationDelta <= 0.01
      && Math.abs(first.routePairMarkupRate - 0.3) < 0.000001,
    satisfiesCommercialTargets: false,
    rows,
  };
}

function scenarioRankScore(scenario) {
  const nyExcess = Math.max(0, scenario.nyAverageDelta - 0.15);
  const caExcess = Math.max(0, scenario.caAverageDelta - 0.15);
  const maxExcess = Math.max(0, scenario.maximumDelta - 0.2);
  return scenario.highImpactWarningCount * 100
    + maxExcess * 100
    + nyExcess * 50
    + caExcess * 50
    + Math.abs(scenario.nyAverageDelta - scenario.caAverageDelta) * 10
    + scenario.overallAverageDelta;
}

function main() {
  const context = loadContext();
  const uatCases = readUatCases();
  if (uatCases.length !== 20) throw new Error(`Expected 20 UAT cases, found ${uatCases.length}.`);

  const allocations = [
    { id: "RA-01", nyRevenueAllocation: 0.65, caRevenueAllocation: 0.35 },
    { id: "RA-02", nyRevenueAllocation: 0.68, caRevenueAllocation: 0.32 },
    { id: "RA-03", nyRevenueAllocation: 0.7, caRevenueAllocation: 0.3 },
    { id: "RA-04", nyRevenueAllocation: 0.72, caRevenueAllocation: 0.28 },
    { id: "RA-05", nyRevenueAllocation: 0.75, caRevenueAllocation: 0.25 },
  ];
  const nyUtilizations = [0.9, 0.95];
  const caUtilizations = [0.67, 0.7, 0.75];
  const scenarios = [];
  allocations.forEach((allocation) => {
    nyUtilizations.forEach((nyUtilization) => {
      caUtilizations.forEach((caUtilization) => {
        scenarios.push({
          id: `${allocation.id}-NYU${Math.round(nyUtilization * 100)}-CAU${Math.round(caUtilization * 100)}`,
          allocationScenario: allocation.id,
          nyUtilization,
          caUtilization,
          nyRevenueAllocation: allocation.nyRevenueAllocation,
          caRevenueAllocation: allocation.caRevenueAllocation,
        });
      });
    });
  });

  const results = scenarios.map((scenario) => summarizeScenario(context, scenario, uatCases));
  results.forEach((scenario) => {
    scenario.satisfiesCommercialTargets = scenario.satisfiesFinancialRules
      && scenario.nyAverageDelta <= 0.15
      && scenario.caAverageDelta <= 0.15
      && scenario.maximumDelta <= 0.2;
    scenario.rankScore = round(scenarioRankScore(scenario), 6);
  });
  results.sort((a, b) => a.rankScore - b.rankScore);

  const payload = {
    generatedAt: new Date().toISOString(),
    formulaVersion: "route-pair-floor-protected-allocation-v2",
    activationMode: "SHADOW",
    uatCaseCount: uatCases.length,
    matrix: {
      revenueAllocationScenarios: allocations,
      nyUtilizations,
      caUtilizations,
      scenarioCount: results.length,
    },
    assumptions: {
      calculatedVolumeCapacityCuFt: 1650,
      payloadLb: 8800,
      markupRate: 0.3,
      utilizationAboveHistoricalSupportRequiresValidation: [0.7, 0.75, 0.95],
    },
    results,
  };

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(JSON.stringify({
    status: "passed",
    outputPath: path.relative(repoRoot, outputPath),
    scenarios: results.length,
    bestScenario: results[0].id,
    bestScenarioMetrics: {
      nyAverageDelta: results[0].nyAverageDelta,
      caAverageDelta: results[0].caAverageDelta,
      maximumDelta: results[0].maximumDelta,
      highImpactWarningCount: results[0].highImpactWarningCount,
      costFloorWarningCount: results[0].costFloorWarningCount,
    },
  }, null, 2));
}

main();
