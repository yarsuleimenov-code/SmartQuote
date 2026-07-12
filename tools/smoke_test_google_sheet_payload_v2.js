const fs = require("fs");
const vm = require("vm");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function load(file, window = {}) {
  const context = { window, console };
  context.window.window = context.window;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

function fixture() {
  const financialOutput = {
    contractVersion: "financial-output-v3",
    formulaVersion: "formula-v3-test",
    configurationVersion: "variables-v7-test",
    order: { sellSide: { finalCustomerPrice: 1470 } },
    stages: { PICKUP: { operationalCost: 100 } },
    validationWarnings: [],
  };
  const quote = {
    quoteId: "QUOTE-100",
    status: "draft",
    customer: { name: "Test Customer" },
    route: { pickupZip: "10001", deliveryZip: "90210" },
    access: { pickup: {}, delivery: {} },
    options: { notes: "test" },
    items: [{ id: "item-1", name: "Chair", qty: 1 }],
  };
  const result = {
    items: clone(quote.items),
    totals: { finalPrice: 999999 },
    calculationContract: { financialOutput },
  };
  const variablesSnapshot = { variablesVersion: "variables-v7-test", arbitraryRate: 12 };
  return { quote, result, financialOutput, variablesSnapshot };
}

function expectCode(action, code) {
  try {
    action();
  } catch (error) {
    assert(error.code === code, `Expected ${code}, got ${error.code || error.message}.`);
    return;
  }
  throw new Error(`Expected ${code}.`);
}

const v2Window = load("js/googleSheetPayloadV2.js");
const api = v2Window.GoogleSheetPayloadV2;
assert(
  api.sha256("abc") === "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  "SHA-256 implementation must match the standard test vector.",
);
const base = fixture();
const quoteOptions = {
  event_type: "QUOTE_SAVED",
  entity_version: 1,
  quote: base.quote,
  result: base.result,
  variables_snapshot: base.variablesSnapshot,
};
const quotePayload = api.buildPayload(quoteOptions);
const quoteRepeat = api.buildPayload(clone(quoteOptions));

assert(quotePayload.schema_version === 2, "Expected schema_version 2.");
assert(quotePayload.entity_type === "QUOTE", "Expected Quote entity.");
assert(quotePayload.event_id === quoteRepeat.event_id, "Repeated Quote build must preserve event_id.");
assert(quotePayload.idempotency_key === quoteRepeat.idempotency_key, "Repeated Quote build must preserve idempotency_key.");
assert(quotePayload.calculation_id === quoteRepeat.calculation_id, "Repeated Quote build must preserve calculation_id.");
assert(quotePayload.snapshot_hash === quoteRepeat.snapshot_hash, "Repeated Quote build must preserve snapshot_hash.");
assert(JSON.stringify(quotePayload.calculation_snapshot.financial_output) === JSON.stringify(base.financialOutput), "Financial Output must be copied exactly.");
assert(!JSON.stringify(quotePayload).includes("999999"), "Exporter must not use legacy result.totals financial values.");
assert(api.validatePayload(quotePayload).valid, "Quote payload must validate.");

const updatedPayload = api.buildPayload({ ...quoteOptions, event_type: "QUOTE_UPDATED", entity_version: 2 });
assert(updatedPayload.entity_version === 2, "Quote version must be explicit.");
assert(updatedPayload.event_id !== quotePayload.event_id, "A new Quote version/event must get a different identity.");

const estimateSnapshot = {
  snapshotVersion: 2,
  formulaVersion: "formula-v3-test",
  variablesSnapshot: clone(base.variablesSnapshot),
  createdAt: "2026-07-12T10:00:00.000Z",
  validUntil: "2026-07-26T10:00:00.000Z",
  estimateId: "EST-100-v1",
  status: "generated",
  quote: clone(base.quote),
  result: clone(base.result),
};
const estimateOptions = {
  event_type: "ESTIMATE_GENERATED",
  entity_version: 1,
  quote_id: "QUOTE-100",
  estimate_snapshot: estimateSnapshot,
};
const estimatePayload = api.buildPayload(estimateOptions);
const estimateRepeat = api.buildPayload(clone(estimateOptions));
assert(estimatePayload.entity_type === "ESTIMATE", "Expected Estimate entity.");
assert(estimatePayload.estimate_id === "EST-100-v1", "Expected frozen Estimate ID.");
assert(estimatePayload.snapshot_hash === estimateRepeat.snapshot_hash, "Frozen Estimate hash must be stable.");
assert(estimatePayload.event_id === estimateRepeat.event_id, "Frozen Estimate identity must be stable.");
assert(JSON.stringify(estimatePayload.calculation_snapshot.financial_output) === JSON.stringify(base.financialOutput), "Frozen Financial Output must be copied exactly.");

const itemChanged = clone(quoteOptions);
itemChanged.quote.items[0].qty = 2;
itemChanged.result.items[0].qty = 2;
assert(api.buildPayload(itemChanged).snapshot_hash !== quotePayload.snapshot_hash, "Item change must change snapshot_hash.");

const financialChanged = clone(quoteOptions);
financialChanged.result.calculationContract.financialOutput.order.sellSide.finalCustomerPrice = 1480;
assert(api.buildPayload(financialChanged).snapshot_hash !== quotePayload.snapshot_hash, "Financial Output change must change snapshot_hash.");

["ESTIMATE_REOPENED", "SYNC_RETRIED"].forEach((eventType) => {
  const payload = api.buildPayload({ ...quoteOptions, event_type: eventType });
  assert(payload.event_type === eventType, `${eventType} must be supported.`);
});

expectCode(() => api.buildPayload({ ...quoteOptions, event_type: "UNKNOWN" }), "UNSUPPORTED_EVENT_TYPE");
expectCode(() => api.buildPayload({ ...quoteOptions, entity_version: 0 }), "INVALID_ENTITY_VERSION");
expectCode(() => api.buildPayload({ ...quoteOptions, quote_id: "", quote: { ...base.quote, quoteId: "" } }), "REQUIRED_FIELD");
expectCode(() => api.buildPayload({ ...quoteOptions, result: { ...base.result, calculationContract: null } }), "FINANCIAL_OUTPUT_REQUIRED");
expectCode(() => api.buildPayload({
  ...quoteOptions,
  result: {
    ...base.result,
    calculationContract: { financialOutput: { ...base.financialOutput, contractVersion: "financial-output-v2" } },
  },
}), "UNSUPPORTED_FINANCIAL_CONTRACT");
const tampered = clone(quotePayload);
tampered.quote_snapshot.items[0].qty = 5;
expectCode(() => api.validatePayload(tampered), "SNAPSHOT_HASH_MISMATCH");

const v1Window = load("js/googleSheet.js", {
  ZabermanConfig: { googleSheets: { enabled: false, endpoint: "" } },
  CalculatorVariables: { formulaVersion: "legacy-v1" },
  PricingConfig: { snapshot: () => ({ variablesVersion: "legacy" }) },
});
const legacy = v1Window.GoogleSheetIntegration.buildPayload(base.quote, {
  ...base.result,
  pickupZone: "NY",
  deliveryZone: "CA",
  distance: 100,
  routeSupported: true,
  vehicle: { name: "Truck" },
  requiredCrew: 2,
  warnings: [],
  totals: {
    manualAdjustment: 0,
    extraLaborCost: 0,
    additionalCharges: 0,
    totalVolume: 10,
    effectiveVolume: 10,
    totalWeight: 100,
    operationalCost: 500,
    routeCost: 300,
    laborCost: 200,
    packaging: 0,
    storage: 0,
    insurance: 0,
    accessFees: 0,
    optionFees: 0,
    margin: 100,
    rawPrice: 600,
    roundingDelta: 0,
    finalPrice: 600,
  },
});
assert(legacy.schema_version === 1, "v1 regression: schema_version must remain 1.");
assert(typeof v1Window.GoogleSheetIntegration.sendCalculation === "function", "v1 regression: send API must remain available.");

console.log(JSON.stringify({
  status: "passed",
  quote: {
    event_id: quotePayload.event_id,
    calculation_id: quotePayload.calculation_id,
    snapshot_hash: quotePayload.snapshot_hash,
  },
  estimate: {
    event_id: estimatePayload.event_id,
    calculation_id: estimatePayload.calculation_id,
    snapshot_hash: estimatePayload.snapshot_hash,
  },
  v1_schema_version: legacy.schema_version,
  supported_events: api.EVENT_TYPES,
}, null, 2));
