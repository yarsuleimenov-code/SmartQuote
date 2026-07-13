const fs = require("fs");
const vm = require("vm");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function createLocalStorage(seed = {}) {
  const store = new Map(Object.entries(seed).map(([key, value]) => [key, String(value)]));
  return {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); },
  };
}

function runBrowserFiles(files, windowOverrides = {}, globals = {}) {
  const localStorage = windowOverrides.localStorage || createLocalStorage();
  const window = { localStorage, ...windowOverrides };
  const context = { window, localStorage, console, ...globals };
  window.window = window;
  vm.createContext(context);
  files.forEach((file) => vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file }));
  return context;
}

function testStoredIds() {
  const malicious = `bad\" onmouseover=\"globalThis.xss=1`;
  const draft = {
    localId: "draft-safe",
    items: [
      { id: malicious, name: "Malicious ID" },
      { id: "duplicate", name: "First" },
      { id: "duplicate", name: "Second" },
      { name: "Missing" },
    ],
  };
  const localStorage = createLocalStorage({
    "zaberman-calculator-drafts": JSON.stringify([draft]),
  });
  const context = runBrowserFiles(["js/storage.js", "js/storageBackup.js"], { localStorage });
  const loaded = context.window.CalculatorStorage.listDrafts()[0];
  const ids = loaded.items.map((item) => item.id);
  assert(ids.every(context.window.CalculatorStorage.isSafeId), "Loaded item IDs must be safe.");
  assert(new Set(ids).size === ids.length, "Loaded item IDs must be unique.");
  assert(!JSON.stringify(loaded).includes("onmouseover"), "Malicious item ID must not survive storage normalization.");

  const backup = context.window.StorageBackup.createBackupObject();
  backup.storage["zaberman-calculator-drafts"] = JSON.stringify([{
    localId: "draft-import",
    items: [{ id: `<img src=x onerror=globalThis.xss=1>`, name: "Imported" }],
  }]);
  const imported = context.window.StorageBackup.importBackup(backup);
  assert(imported.success, "Syntactically valid backup should import after ID normalization.");
  const reloaded = context.window.CalculatorStorage.listDrafts()[0];
  assert(context.window.CalculatorStorage.isSafeId(reloaded.items[0].id), "Imported item ID must be normalized before reload.");
  assert(!localStorage.getItem("zaberman-calculator-drafts").includes("onerror"), "Imported storage must not retain executable ID text.");

  const ui = fs.readFileSync("js/ui.js", "utf8");
  const quick = fs.readFileSync("js/quickQuote.js", "utf8");
  assert(!ui.includes('data-item-id="${item.id}"'), "Full Quote must not interpolate item.id into HTML.");
  assert(ui.includes('data-item-index="${index}"'), "Full Quote actions must use a numeric render index.");
  assert(!quick.includes('data-quick-item-id="${item.id}"'), "Quick Quote must not interpolate item.id into HTML.");
  assert(quick.includes('data-quick-item-index="${index}"'), "Quick Quote actions must use a numeric render index.");
  return { normalizedIds: ids.length, importSafe: true, actionsUseRenderIndex: true };
}

async function testBrowserIntegrationDefaults() {
  let fetchCalls = 0;
  const context = runBrowserFiles(
    ["js/config.js", "js/googleSheet.js"],
    {},
    { fetch: async () => { fetchCalls += 1; throw new Error("fetch must not run"); } },
  );
  assert(context.window.ZabermanConfig.environment === "prototype", "Default environment must be prototype.");
  assert(context.window.ZabermanConfig.googleSheets.enabled === false, "Sheets writes must be disabled by default.");
  assert(context.window.ZabermanConfig.pricingAdmin.enabled === false, "Pricing Admin writes must be disabled by default.");
  assert(!fs.readFileSync("js/config.js", "utf8").includes("script.google.com"), "Frontend config must not contain Apps Script URL.");
  const result = await context.window.GoogleSheetIntegration.sendCalculation({});
  assert(result.skipped && /disabled in prototype mode/i.test(result.message), "Disabled Sheets status must be explicit.");
  assert(fetchCalls === 0, "Disabled browser integration must not fetch.");
  return { sheetsDisabled: true, pricingAdminDisabled: true, fetchCalls };
}

function loadAppsScript(file, properties = {}) {
  const context = {
    console,
    PropertiesService: {
      getScriptProperties() {
        return { getProperty(name) { return properties[name] || null; } };
      },
    },
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context;
}

function testAppsScriptWriteDefaults() {
  const quoteDefault = loadAppsScript("google-apps-script.gs");
  let quoteDenied = false;
  try {
    quoteDefault.verifyTestWritesEnabled_();
  } catch {
    quoteDenied = true;
  }
  assert(quoteDenied, "Quote Apps Script writes must be denied without Script Properties opt-in.");
  const quoteTest = loadAppsScript("google-apps-script.gs", {
    SMARTQUOTE_ENVIRONMENT: "test",
    ENABLE_TEST_SHEETS_WRITES: "true",
  });
  quoteTest.verifyTestWritesEnabled_();

  const adminDefault = loadAppsScript("google-pricing-admin-script.gs");
  assert(!adminDefault.pricingAdminTestWritesEnabled_(), "Pricing Admin Apps Script writes must default to denied.");
  const adminTest = loadAppsScript("google-pricing-admin-script.gs", {
    SMARTQUOTE_ENVIRONMENT: "test",
    ENABLE_TEST_PRICING_ADMIN_WRITES: "true",
  });
  assert(adminTest.pricingAdminTestWritesEnabled_(), "Pricing Admin Apps Script test opt-in must work.");
  return { quoteDefaultDenied: true, pricingAdminDefaultDenied: true, explicitTestOptIn: true };
}

function testFormulaNeutralization() {
  const quoteScript = loadAppsScript("google-apps-script.gs");
  const adminScript = loadAppsScript("google-pricing-admin-script.gs");
  const corpus = ["=SUM(1,1)", "+cmd", "-10+20", "@IMPORTDATA(x)", "  =hidden", "\u0009@hidden"];
  corpus.forEach((value) => {
    assert(quoteScript.sheetSafeValue_(value).startsWith("'"), `Quote Sheets value must be text: ${JSON.stringify(value)}`);
    assert(adminScript.pricingAdminSheetSafeValue_(value).startsWith("'"), `Admin Sheets value must be text: ${JSON.stringify(value)}`);
  });
  [0, -12.5, true, false].forEach((value) => {
    assert(quoteScript.sheetSafeValue_(value) === value, "Numeric/boolean values must be unchanged.");
    assert(adminScript.pricingAdminSheetSafeValue_(value) === value, "Admin numeric/boolean values must be unchanged.");
  });
  assert(quoteScript.sheetSafeValue_("normal text") === "normal text", "Normal text must be unchanged.");
  return { formulaCorpus: corpus.length, numericValuesUnchanged: true };
}

function loadProxy(fetchImpl) {
  const source = fs.readFileSync("functions/api/sheets/save.js", "utf8").replace(/export\s+/g, "");
  const context = {
    console,
    fetch: fetchImpl,
    Response,
    TextEncoder,
    AbortSignal,
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: "functions/api/sheets/save.js" });
  return context;
}

function request(body, contentLength) {
  return {
    headers: { get(name) { return name === "Content-Length" && contentLength !== undefined ? String(contentLength) : null; } },
    async text() { return body; },
  };
}

async function responseJson(response) {
  return JSON.parse(await response.text());
}

async function testProxy() {
  let fetchCalls = 0;
  let proxy = loadProxy(async () => {
    fetchCalls += 1;
    return new Response(JSON.stringify({ success: true, remote_id: "test-only" }), { status: 200 });
  });
  const baseEnv = { APPS_SCRIPT_ENDPOINT: "https://example.test/exec", SHEETS_AUTH_TOKEN: "test-token" };
  const disabled = await proxy.onRequestPost({ env: baseEnv, request: request("{}") });
  assert(disabled.status === 503, "Default proxy must fail closed.");
  assert((await responseJson(disabled)).code === "INTEGRATION_DISABLED", "Default proxy error code must be safe.");
  assert(fetchCalls === 0, "Default proxy must not call downstream.");

  const testEnv = { ...baseEnv, SMARTQUOTE_ENVIRONMENT: "test", ENABLE_TEST_SHEETS_WRITES: "true" };
  const enabled = await proxy.onRequestPost({ env: testEnv, request: request(JSON.stringify({ items: [], notes: "test" })) });
  assert(enabled.status === 200 && fetchCalls === 1, "Explicit server-side test opt-in must allow a valid request.");

  const tooLarge = await proxy.onRequestPost({ env: testEnv, request: request("{}", 300000) });
  assert(tooLarge.status === 413, "Oversized body must be rejected.");
  const excessItems = await proxy.onRequestPost({ env: testEnv, request: request(JSON.stringify({ items: Array.from({ length: 101 }, () => ({})) })) });
  assert(excessItems.status === 400, "Excess items must be rejected.");
  const longText = await proxy.onRequestPost({ env: testEnv, request: request(JSON.stringify({ items: [], notes: "x".repeat(4001) })) });
  assert(longText.status === 400, "Oversized text must be rejected.");

  proxy = loadProxy(async () => {
    const error = new Error("internal downstream detail");
    error.name = "TimeoutError";
    throw error;
  });
  const timeout = await proxy.onRequestPost({ env: testEnv, request: request(JSON.stringify({ items: [] })) });
  const timeoutBody = await responseJson(timeout);
  assert(timeout.status === 504 && timeoutBody.code === "DOWNSTREAM_TIMEOUT", "Timeout must return controlled 504 code.");
  assert(!JSON.stringify(timeoutBody).includes("internal downstream detail"), "Timeout response must not leak internal errors.");
  return { defaultDenied: true, testOptIn: true, payloadLimits: true, timeoutControlled: true };
}

(async () => {
  const result = {
    storedIds: testStoredIds(),
    browserDefaults: await testBrowserIntegrationDefaults(),
    appsScriptDefaults: testAppsScriptWriteDefaults(),
    sheetsText: testFormulaNeutralization(),
    proxy: await testProxy(),
  };
  console.log(JSON.stringify({ status: "passed", ...result }, null, 2));
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
