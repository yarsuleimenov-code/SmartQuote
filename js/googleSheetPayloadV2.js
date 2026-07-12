(function () {
  const SCHEMA_VERSION = 2;
  const FINANCIAL_CONTRACT_VERSION = "financial-output-v3";
  const EVENT_TYPES = new Set([
    "QUOTE_SAVED",
    "QUOTE_UPDATED",
    "ESTIMATE_GENERATED",
    "ESTIMATE_REOPENED",
    "SYNC_RETRIED",
  ]);

  class PayloadV2Error extends Error {
    constructor(code, message, field) {
      super(message);
      this.name = "PayloadV2Error";
      this.code = code;
      this.field = field || null;
    }
  }

  function fail(code, message, field) {
    throw new PayloadV2Error(code, message, field);
  }

  function clone(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  function canonicalize(value) {
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(",")}}`;
  }

  function sha256(value) {
    const rightRotate = (number, amount) => (number >>> amount) | (number << (32 - amount));
    const maxWord = 2 ** 32;
    const words = [];
    const hash = [];
    const constants = [];
    const isComposite = {};
    let primeCounter = 0;

    for (let candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (let multiple = candidate * candidate; multiple < 313; multiple += candidate) isComposite[multiple] = true;
        if (primeCounter < 8) hash[primeCounter] = (candidate ** 0.5 * maxWord) | 0;
        constants[primeCounter] = (candidate ** (1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }

    const utf8 = unescape(encodeURIComponent(value));
    const bitLength = utf8.length * 8;
    let message = `${utf8}\x80`;
    while (message.length % 64 !== 56) message += "\x00";
    for (let index = 0; index < message.length; index += 1) {
      words[index >> 2] |= message.charCodeAt(index) << ((3 - index) % 4) * 8;
    }
    words.push((bitLength / maxWord) | 0);
    words.push(bitLength | 0);

    for (let offset = 0; offset < words.length; offset += 16) {
      const schedule = words.slice(offset, offset + 16);
      const state = hash.slice(0, 8);
      for (let index = 0; index < 64; index += 1) {
        const w15 = schedule[index - 15];
        const w2 = schedule[index - 2];
        const s0 = index < 16 ? 0 : rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
        const s1 = index < 16 ? 0 : rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
        schedule[index] = index < 16 ? schedule[index] : (schedule[index - 16] + s0 + schedule[index - 7] + s1) | 0;
        const e = state[4];
        const a = state[0];
        const temp1 = (state[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & state[5]) ^ (~e & state[6])) + constants[index] + schedule[index]) | 0;
        const temp2 = ((rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & state[1]) ^ (a & state[2]) ^ (state[1] & state[2]))) | 0;
        state.pop();
        state.unshift((temp1 + temp2) | 0);
        state[4] = (state[4] + temp1) | 0;
      }
      for (let index = 0; index < 8; index += 1) hash[index] = (hash[index] + state[index]) | 0;
    }

    return hash.map((word) => (word >>> 0).toString(16).padStart(8, "0")).join("");
  }

  function requiredString(value, field) {
    if (typeof value !== "string" || !value.trim()) fail("REQUIRED_FIELD", `${field} is required.`, field);
    return value.trim();
  }

  function entityVersion(value) {
    if (!Number.isInteger(value) || value < 1) {
      fail("INVALID_ENTITY_VERSION", "entity_version must be a positive integer.", "entity_version");
    }
    return value;
  }

  function financialOutputFrom(result, field = "result") {
    const financialOutput = result?.calculationContract?.financialOutput;
    if (!financialOutput) {
      fail("FINANCIAL_OUTPUT_REQUIRED", `${field}.calculationContract.financialOutput is required.`, `${field}.calculationContract.financialOutput`);
    }
    if (financialOutput.contractVersion !== FINANCIAL_CONTRACT_VERSION) {
      fail("UNSUPPORTED_FINANCIAL_CONTRACT", `Expected ${FINANCIAL_CONTRACT_VERSION}.`, `${field}.calculationContract.financialOutput.contractVersion`);
    }
    return financialOutput;
  }

  function versionsFrom(financialOutput, variablesSnapshot, fallbackFormulaVersion) {
    const formulaVersion = requiredString(financialOutput.formulaVersion || fallbackFormulaVersion, "formula_version");
    const variablesVersion = requiredString(
      variablesSnapshot?.variablesVersion || financialOutput.configurationVersion,
      "variables_version",
    );
    return {
      formula_version: formulaVersion,
      variables_version: variablesVersion,
      financial_contract_version: FINANCIAL_CONTRACT_VERSION,
    };
  }

  function quoteSnapshot(quote, items) {
    if (!quote || typeof quote !== "object") fail("QUOTE_SNAPSHOT_REQUIRED", "quote snapshot is required.", "quote");
    return {
      status: quote.status || "draft",
      customer: clone(quote.customer || {}),
      route: clone(quote.route || {}),
      access: clone(quote.access || {}),
      options: clone(quote.options || {}),
      items: clone(items || quote.items || []),
    };
  }

  function buildPayload(options) {
    if (!options || typeof options !== "object") fail("OPTIONS_REQUIRED", "Payload options are required.", "options");
    const eventType = requiredString(options.event_type || options.eventType, "event_type");
    if (!EVENT_TYPES.has(eventType)) fail("UNSUPPORTED_EVENT_TYPE", `Unsupported event_type: ${eventType}.`, "event_type");

    const frozenEstimate = options.estimate_snapshot || options.estimateSnapshot;
    const isEstimate = Boolean(frozenEstimate);
    const sourceResult = isEstimate ? frozenEstimate.result : options.result;
    const sourceQuote = isEstimate ? frozenEstimate.quote : options.quote;
    const financialOutput = financialOutputFrom(sourceResult, isEstimate ? "estimate_snapshot.result" : "result");
    const variablesSnapshot = isEstimate
      ? frozenEstimate.variablesSnapshot
      : (options.variables_snapshot || options.variablesSnapshot);
    const versions = versionsFrom(financialOutput, variablesSnapshot, frozenEstimate?.formulaVersion);
    const version = entityVersion(options.entity_version ?? options.entityVersion);
    const quoteId = requiredString(options.quote_id || options.quoteId || sourceQuote?.quoteId, "quote_id");
    const estimateId = isEstimate
      ? requiredString(options.estimate_id || options.estimateId || frozenEstimate.estimateId, "estimate_id")
      : null;
    const entityType = isEstimate ? "ESTIMATE" : "QUOTE";
    const entityId = isEstimate ? estimateId : quoteId;
    const snapshot = {
      quote_snapshot: quoteSnapshot(sourceQuote, sourceResult?.items),
      estimate_snapshot: isEstimate ? {
        snapshot_version: frozenEstimate.snapshotVersion,
        created_at: requiredString(frozenEstimate.createdAt, "estimate_snapshot.created_at"),
        valid_until: requiredString(frozenEstimate.validUntil, "estimate_snapshot.valid_until"),
        status: frozenEstimate.status || "generated",
      } : null,
      calculation_snapshot: {
        financial_output: clone(financialOutput),
        variables_snapshot: clone(variablesSnapshot || null),
      },
    };
    const snapshotHash = sha256(canonicalize(snapshot));
    const calculationId = options.calculation_id || options.calculationId || `calc_${sha256(canonicalize({
      financial_output: financialOutput,
      formula_version: versions.formula_version,
      variables_version: versions.variables_version,
    })).slice(0, 32)}`;
    const idempotencyKey = options.idempotency_key || options.idempotencyKey
      || `${eventType}:${entityType}:${entityId}:v${version}:${calculationId}`;
    const eventId = options.event_id || options.eventId || `evt_${sha256(idempotencyKey).slice(0, 32)}`;

    const payload = {
      schema_version: SCHEMA_VERSION,
      event_type: eventType,
      event_id: requiredString(eventId, "event_id"),
      idempotency_key: requiredString(idempotencyKey, "idempotency_key"),
      entity_type: entityType,
      entity_id: entityId,
      entity_version: version,
      quote_id: quoteId,
      estimate_id: estimateId,
      calculation_id: requiredString(calculationId, "calculation_id"),
      formula_version: versions.formula_version,
      variables_version: versions.variables_version,
      financial_contract_version: versions.financial_contract_version,
      snapshot_hash: `sha256:${snapshotHash}`,
      quote_snapshot: snapshot.quote_snapshot,
      estimate_snapshot: snapshot.estimate_snapshot,
      calculation_snapshot: snapshot.calculation_snapshot,
    };
    validatePayload(payload);
    return payload;
  }

  function validatePayload(payload) {
    if (!payload || typeof payload !== "object") fail("PAYLOAD_REQUIRED", "Payload is required.", "payload");
    if (payload.schema_version !== SCHEMA_VERSION) fail("UNSUPPORTED_SCHEMA_VERSION", "schema_version must be 2.", "schema_version");
    if (!EVENT_TYPES.has(payload.event_type)) fail("UNSUPPORTED_EVENT_TYPE", `Unsupported event_type: ${payload.event_type}.`, "event_type");
    ["event_id", "idempotency_key", "entity_type", "entity_id", "quote_id", "calculation_id", "formula_version", "variables_version", "snapshot_hash"]
      .forEach((field) => requiredString(payload[field], field));
    entityVersion(payload.entity_version);
    if (payload.entity_type === "ESTIMATE" && !payload.estimate_id) fail("ESTIMATE_ID_REQUIRED", "estimate_id is required for Estimate payloads.", "estimate_id");
    if (!payload.calculation_snapshot?.financial_output) fail("FINANCIAL_OUTPUT_REQUIRED", "calculation_snapshot.financial_output is required.", "calculation_snapshot.financial_output");
    if (payload.calculation_snapshot.financial_output.contractVersion !== FINANCIAL_CONTRACT_VERSION) {
      fail("UNSUPPORTED_FINANCIAL_CONTRACT", `Expected ${FINANCIAL_CONTRACT_VERSION}.`, "calculation_snapshot.financial_output.contractVersion");
    }
    const snapshot = {
      quote_snapshot: payload.quote_snapshot,
      estimate_snapshot: payload.estimate_snapshot,
      calculation_snapshot: payload.calculation_snapshot,
    };
    const expectedHash = `sha256:${sha256(canonicalize(snapshot))}`;
    if (payload.snapshot_hash !== expectedHash) fail("SNAPSHOT_HASH_MISMATCH", "snapshot_hash does not match payload snapshots.", "snapshot_hash");
    return { valid: true };
  }

  window.GoogleSheetPayloadV2 = {
    EVENT_TYPES: Array.from(EVENT_TYPES),
    PayloadV2Error,
    buildPayload,
    validatePayload,
    canonicalize,
    sha256,
  };
})();
