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
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function approx(actual, expected, tolerance, message) {
  if (Math.abs(Number(actual) - Number(expected)) > tolerance) {
    throw new Error(`${message}: expected ${expected}, got ${actual}.`);
  }
}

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
].forEach((file) => vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file }));

const pricingConfig = context.window.PricingConfig;
const quote = clone(context.window.CalculatorMockData);
const baseline = context.window.PricingCalculator.calculateQuote(quote);
const routeEconomics = pricingConfig.readRouteEconomics();
const pair = routeEconomics.routePairs.find((entry) => entry.id === "ny-ca");
const outbound = pair.directions.find((entry) => entry.id === "ny-ca-outbound");
const returned = pair.directions.find((entry) => entry.id === "ca-ny-return");

assert(routeEconomics.routeEconomicsMode === "ROUTE_PAIR_REVENUE_ALLOCATION", "Expected Route Pair Revenue Allocation mode.");
assert(routeEconomics.routeEconomicsActivationMode === "SHADOW", "Expected Route Economics to start in SHADOW mode.");
assert(context.window.CalculatorVariables.formulaVersion === "route-pair-revenue-allocation-v1", "Expected Route Economics formula version.");
approx(outbound.plannedUtilization, 0.9, 0.000001, "GT-RE-01 planned utilization");
approx(outbound.revenueAllocationShare, 0.65, 0.000001, "GT-RE-01 revenue allocation");
approx(1650 * outbound.plannedUtilization, 1485, 0.000001, "GT-RE-01 planned commercial capacity");
approx(returned.plannedUtilization, 0.67, 0.000001, "GT-RE-02 planned utilization");
approx(returned.revenueAllocationShare, 0.35, 0.000001, "GT-RE-02 revenue allocation");
approx(1650 * returned.plannedUtilization, 1105.5, 0.000001, "GT-RE-02 planned commercial capacity");
approx(outbound.revenueAllocationShare + returned.revenueAllocationShare, 1, 0.0001, "GT-RE-03 allocation total");

const badAllocation = clone(routeEconomics);
badAllocation.routePairs[0].directions[0].revenueAllocationShare = 0.6;
badAllocation.routePairs[0].directions[1].revenueAllocationShare = 0.35;
assert(!pricingConfig.validateRouteEconomics(badAllocation).valid, "GT-RE-04 invalid allocation should fail validation.");

[0, -0.1, 1.01, null].forEach((value) => {
  const badUtilization = clone(routeEconomics);
  badUtilization.routePairs[0].directions[0].plannedUtilization = value;
  assert(!pricingConfig.validateRouteEconomics(badUtilization).valid, `GT-RE-05 utilization ${value} should fail validation.`);
});

const baselineCandidate = baseline.routeEconomicsAudit.candidateRouteEconomics;
const baselineV2 = baseline.routeEconomicsAudit.routeEconomicsV2;
assert(baseline.totals.finalPrice === 1470, "SHADOW mode must keep current production price.");
assert(baseline.routeEconomics === null, "SHADOW mode must not expose candidate as active route economics.");
assert(baseline.routeEconomicsAudit.activationMode === "SHADOW", "Expected shadow audit mode.");
assert(baseline.routeEconomicsAudit.currentPrice === 1470, "Expected current production price in shadow audit.");
assert(baseline.routeEconomicsAudit.candidatePrice === 1720, "Expected candidate price in shadow audit.");
assert(baseline.routeEconomicsAudit.routeEconomicsV1Price === 1720, "Expected v1 shadow price.");
assert(baseline.routeEconomicsAudit.routeEconomicsV2Price === 1580, "Expected v2 shadow price.");
assert(baselineCandidate.routePairId === "ny-ca", "Expected quote to match NY-CA Route Pair candidate.");
assert(baselineCandidate.routeDirectionId === "ny-ca-outbound", "Expected quote to match outbound direction candidate.");
approx(baselineCandidate.plannedCommercialCapacity, 1485, 0.000001, "Baseline candidate planned commercial capacity");
assert(baselineV2.formulaVersion === "route-pair-floor-protected-allocation-v2", "V2 formula version should be separate.");
approx(baselineV2.directionCostFloor + baselineV2.allocatedResidualRevenue, baselineV2.directionRequiredRevenueV2, 0.000001, "V2 residual allocation formula");
approx(baselineV2.directionRequiredRevenueV2, baselineV2.directionRequiredRevenue, 0.000001, "V2 direction required revenue alias");
approx(baselineV2.costFloorDeltaV2, baselineV2.allocatedResidualRevenue, 0.000001, "V2 cost-floor delta should equal allocated residual.");
assert(baselineV2.costFloorDeltaV2 >= 0, "V2 must protect direction cost floor.");
approx(baselineV2.routePairOperationalCost, baselineV2.routePairCostFloor, 0.000001, "V2 cost floor should reconcile to operational cost with current shared costs.");
approx(baselineV2.residualRevenue, baselineV2.routePairMarkupAmount, 0.000001, "V2 residual should equal markup amount in current config.");
approx(baselineV2.reconciliationDelta, 0, 0.01, "V2 direction revenue reconciliation");
assert(baselineV2.sharedCostAllocationMethod === "PLANNED_CAPACITY_SHARE", "V2 shared costs should use planned capacity share.");
approx(baselineV2.directionCostFloors.reduce((sum, entry) => sum + entry.directionAllocatedSharedCost, 0), baselineV2.managerFee, 0.000001, "V2 Manager Fee allocated once.");
approx(baselineV2.directionCostFloors.reduce((sum, entry) => sum + entry.directionCostFloor, 0), baselineV2.routePairCostFloor, 0.000001, "V2 direction cost floors total.");
assert(
  baseline.calculationContract.trace.some((row) => row.formulaId === "RE-011" && row.outputPath === "routeEconomics.orderInterstateRevenue"),
  "Expected Route Economics formula trace row.",
);
assert(
  baseline.calculationContract.trace.some((row) => row.formulaId === "RE-SHADOW-004" && row.outputPath === "routeEconomicsAudit.priceDelta"),
  "Expected Route Economics shadow trace row.",
);
assert(
  baseline.calculationContract.trace.some((row) => row.formulaId === "RE-V2-023" && row.outputPath === "routeEconomicsAudit.routeEconomicsV2.costFloorDeltaV2"),
  "Expected v2 Formula Trace cost-floor row.",
);

const frozenEstimate = clone({ formulaVersion: baseline.calculationContract.formulaVersion, result: baseline });
const changedUtilization = clone(routeEconomics);
changedUtilization.routePairs[0].directions[0].plannedUtilization = 0.85;
pricingConfig.saveRouteEconomics(changedUtilization);
const changedUtilizationQuote = context.window.PricingCalculator.calculateQuote(quote);
const changedUtilizationCandidate = changedUtilizationQuote.routeEconomicsAudit.candidateRouteEconomics;
assert(changedUtilizationQuote.routeEconomicsAudit.candidateRouteEconomics.routeEconomicsConfigVersion !== baselineCandidate.routeEconomicsConfigVersion, "GT-RE-06 config version should change after edited variables.");
approx(changedUtilizationCandidate.plannedCommercialCapacity, 1402.5, 0.000001, "GT-RE-06 planned commercial capacity after utilization change");
assert(changedUtilizationCandidate.directionUnitRevenue > baselineCandidate.directionUnitRevenue, "GT-RE-06 unit revenue should increase when planned capacity decreases.");
assert(changedUtilizationQuote.routeEconomicsAudit.routeEconomicsV2.routeEconomicsConfigVersion !== baselineV2.routeEconomicsConfigVersion, "V2 config version should change after edited variables.");
approx(changedUtilizationQuote.routeEconomicsAudit.routeEconomicsV2.plannedCommercialCapacity, 1402.5, 0.000001, "V2 planned commercial capacity after utilization change");
assert(frozenEstimate.result.routeEconomicsAudit.candidateRouteEconomics.plannedCommercialCapacity === 1485, "GT-RE-06 frozen estimate must retain original planned capacity.");
assert(frozenEstimate.result.routeEconomicsAudit.routeEconomicsV2.plannedCommercialCapacity === 1485, "V2 frozen estimate must retain original planned capacity.");
assert(frozenEstimate.result.totals.finalPrice === baseline.totals.finalPrice, "GT-RE-06 frozen estimate must retain original final price.");
assert(frozenEstimate.result.calculationContract.trace.some((row) => row.formulaId === "RE-013" && row.value === "route-economics-seed-2026-07-06-v1"), "GT-RE-06 frozen trace must retain original config version.");

const changedAllocation = clone(routeEconomics);
changedAllocation.routePairs[0].directions[0].revenueAllocationShare = 0.6;
changedAllocation.routePairs[0].directions[1].revenueAllocationShare = 0.4;
pricingConfig.saveRouteEconomics(changedAllocation);
const outboundAfterAllocation = context.window.PricingCalculator.calculateQuote(quote);
const reverseQuote = clone(quote);
reverseQuote.route.pickupZip = "90021";
reverseQuote.route.deliveryZip = "11211";
const returnAfterAllocation = context.window.PricingCalculator.calculateQuote(reverseQuote);
approx(outboundAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.routePairRequiredRevenue, baselineCandidate.routePairRequiredRevenue, 0.000001, "GT-RE-07 route pair required revenue");
approx(outboundAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.revenueAllocationShare, 0.6, 0.000001, "GT-RE-07 outbound allocation");
approx(returnAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.revenueAllocationShare, 0.4, 0.000001, "GT-RE-07 return allocation");
approx(outboundAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.revenueAllocationShare + returnAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.revenueAllocationShare, 1, 0.0001, "GT-RE-07 allocation total");
const outboundV2AfterAllocation = outboundAfterAllocation.routeEconomicsAudit.routeEconomicsV2;
const returnV2AfterAllocation = returnAfterAllocation.routeEconomicsAudit.routeEconomicsV2;
approx(outboundV2AfterAllocation.routePairRequiredRevenue, baselineV2.routePairRequiredRevenue, 0.000001, "V2 route pair required revenue unchanged after allocation edit");
approx(outboundV2AfterAllocation.routePairCostFloor, baselineV2.routePairCostFloor, 0.000001, "V2 route pair cost floor unchanged after allocation edit");
approx(outboundV2AfterAllocation.directionCostFloor, baselineV2.directionCostFloor, 0.000001, "V2 outbound cost floor unchanged after allocation edit");
approx(outboundV2AfterAllocation.revenueAllocationShare, 0.6, 0.000001, "V2 outbound allocation");
approx(returnV2AfterAllocation.revenueAllocationShare, 0.4, 0.000001, "V2 return allocation");
approx(outboundV2AfterAllocation.allocatedResidualRevenue, outboundV2AfterAllocation.residualRevenue * 0.6, 0.000001, "V2 outbound residual allocation");
approx(returnV2AfterAllocation.allocatedResidualRevenue, returnV2AfterAllocation.residualRevenue * 0.4, 0.000001, "V2 return residual allocation");
approx(outboundV2AfterAllocation.directionRequiredRevenueV2 + returnV2AfterAllocation.directionRequiredRevenueV2, outboundV2AfterAllocation.routePairRequiredRevenue, 0.01, "V2 required revenue reconciliation after allocation edit");

const tripTotal = baselineCandidate.tripCosts.reduce((sum, trip) => sum + trip.total, 0);
approx(baselineCandidate.routePairOperationalCost, tripTotal + 250, 0.000001, "GT-RE-08 Manager Fee applied once");
assert(!baselineCandidate.tripCosts.some((trip) => Math.abs(trip.total - 250) < 0.000001), "GT-RE-08 Manager Fee must not be duplicated inside directions.");
approx(baselineV2.routePairOperationalCost, tripTotal + baselineV2.managerFee, 0.000001, "V2 Manager Fee applied once");
approx(baselineV2.directionAllocatedSharedCost + baselineV2.directionCostFloors.find((entry) => entry.routeDirectionId === "ca-ny-return").directionAllocatedSharedCost, baselineV2.managerFee, 0.000001, "V2 Manager Fee distributed across directions.");

assert(["volume", "weight"].includes(baseline.totals.selectedCostBasis), "GT-RE-09 selected basis should be explicit.");
assert(baseline.routeEconomicsAudit.selectedBasis === baselineCandidate.measure, "GT-RE-09 candidate selected basis must match route economics measure.");
assert(baseline.routeEconomicsAudit.routeEconomicsV2.measure === baseline.routeEconomicsAudit.selectedBasis, "V2 selected basis must match audit selected basis.");
assert(baseline.routeEconomicsAudit.routeEconomicsV2.capacityUnit === "cu ft", "V2 volume result should not mix weight capacity.");
assert(baseline.totals.rawPrice > baseline.totals.routeCost, "GT-RE-09 Broker Fee and margin flow should remain active.");

const activeConfig = clone(pricingConfig.readRouteEconomics());
activeConfig.routeEconomicsActivationMode = "ACTIVE";
pricingConfig.saveRouteEconomics(activeConfig);
const activeResult = context.window.PricingCalculator.calculateQuote(quote);
assert(activeResult.totals.finalPrice === activeResult.routeEconomicsAudit.candidatePrice, "ACTIVE mode should use Route Economics candidate price.");
assert(activeResult.routeEconomics.routeDirectionId === "ny-ca-outbound", "ACTIVE mode should expose active route economics.");

const offConfig = clone(pricingConfig.readRouteEconomics());
offConfig.routeEconomicsActivationMode = "OFF";
pricingConfig.saveRouteEconomics(offConfig);
const offResult = context.window.PricingCalculator.calculateQuote(quote);
assert(offResult.totals.finalPrice === 1470, "OFF mode should use production price.");
assert(offResult.routeEconomicsAudit.candidatePrice === null, "OFF mode should not calculate candidate price.");

const invalidResidualConfig = clone(routeEconomics);
invalidResidualConfig.routePairs[0].targetMarginRate = -0.01;
pricingConfig.saveRouteEconomics(invalidResidualConfig);
const invalidResidualResult = context.window.PricingCalculator.calculateQuote(quote);
assert(invalidResidualResult.totals.finalPrice === 1470, "Invalid v2 residual must keep production customer price.");
assert(invalidResidualResult.routeEconomicsAudit.routeEconomicsV2Price === null, "Invalid v2 residual should not produce a v2 price.");
assert(
  invalidResidualResult.routeEconomicsAudit.routeEconomicsV2.financialValidationError?.code === "ROUTE_PAIR_NEGATIVE_RESIDUAL_REVENUE",
  "Invalid residual should create financial validation error.",
);

pricingConfig.saveRouteEconomics(routeEconomics);
const caLocalQuote = clone(quote);
caLocalQuote.route.pickupZip = "90021";
caLocalQuote.route.deliveryZip = "94601";
const caLocal = context.window.PricingCalculator.calculateQuote(caLocalQuote);
assert(caLocal.routeEconomicsAudit.candidatePrice === null, "CA local route must not use Route Pair.");

const nyLocalQuote = clone(quote);
nyLocalQuote.route.pickupZip = "11211";
nyLocalQuote.route.deliveryZip = "11385";
const nyLocal = context.window.PricingCalculator.calculateQuote(nyLocalQuote);
assert(nyLocal.routeEconomicsAudit.candidatePrice === null, "NY local route must not use Route Pair.");

const unknownDirectionQuote = clone(quote);
unknownDirectionQuote.route.pickupZip = "02108";
unknownDirectionQuote.route.deliveryZip = "90021";
const unknownDirection = context.window.PricingCalculator.calculateQuote(unknownDirectionQuote);
assert(unknownDirection.routeEconomicsAudit.candidatePrice === null, "Unknown direction should keep prior pricing logic without Route Pair.");

const inactivePair = clone(routeEconomics);
inactivePair.routePairs[0].active = false;
pricingConfig.saveRouteEconomics(inactivePair);
const inactivePairResult = context.window.PricingCalculator.calculateQuote(quote);
assert(inactivePairResult.routeEconomicsAudit.candidatePrice === null, "Inactive Route Pair must not match.");

const inactiveDirection = clone(routeEconomics);
inactiveDirection.routePairs[0].directions[0].active = false;
pricingConfig.saveRouteEconomics(inactiveDirection);
const inactiveDirectionResult = context.window.PricingCalculator.calculateQuote(quote);
assert(inactiveDirectionResult.routeEconomicsAudit.candidatePrice === null, "Inactive Route Direction must not match.");

const ambiguous = clone(routeEconomics);
ambiguous.routePairs.push({
  ...clone(ambiguous.routePairs[0]),
  id: "ny-ca-duplicate",
  name: "NY CA Duplicate",
  directions: ambiguous.routePairs[0].directions.map((direction) => ({
    ...direction,
    id: `${direction.id}-duplicate`,
    routePairId: "ny-ca-duplicate",
  })),
});
assert(!pricingConfig.validateRouteEconomics(ambiguous).valid, "Ambiguous active Route Direction match must fail validation.");
localStorage.setItem("routeEconomics", JSON.stringify(ambiguous));
let ambiguousCalculationFailed = false;
try {
  context.window.PricingCalculator.calculateQuote(quote);
} catch (error) {
  ambiguousCalculationFailed = String(error.message || "").includes("Ambiguous Route Economics match");
}
assert(ambiguousCalculationFailed, "Ambiguous active Route Direction match must fail calculation explicitly.");

console.log(JSON.stringify({
  status: "passed",
  formulaVersion: baseline.calculationContract.formulaVersion,
  activationMode: baseline.routeEconomicsAudit.activationMode,
  routeEconomicsConfigVersion: baselineCandidate.routeEconomicsConfigVersion,
  outboundPlannedCapacity: baselineCandidate.plannedCommercialCapacity,
  outboundAllocation: baselineCandidate.revenueAllocationShare,
  changedUtilizationPlannedCapacity: changedUtilizationCandidate.plannedCommercialCapacity,
  allocationChange: {
    outbound: outboundAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.revenueAllocationShare,
    return: returnAfterAllocation.routeEconomicsAudit.candidateRouteEconomics.revenueAllocationShare,
  },
  managerFee: baselineCandidate.managerFee,
  selectedBasis: baseline.totals.selectedCostBasis,
  currentPrice: baseline.routeEconomicsAudit.currentPrice,
  candidatePrice: baseline.routeEconomicsAudit.candidatePrice,
  routeEconomicsV2Price: baseline.routeEconomicsAudit.routeEconomicsV2Price,
  routeEconomicsV2FormulaVersion: baselineV2.formulaVersion,
  activePrice: activeResult.totals.finalPrice,
}, null, 2));
