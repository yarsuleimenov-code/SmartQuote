const fs = require("fs");
const vm = require("vm");

function assert(condition, message) { if (!condition) throw new Error(message); }
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/itemCatalogCalculations.js", "utf8"), context);
vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);

const calculations = context.window.ItemCatalogCalculations;
const seed = context.window.ItemCatalogSeed;
const pageScript = fs.readFileSync("js/itemCatalogPage.js", "utf8");
const crosswalk = JSON.parse(fs.readFileSync("data/item-catalog-source-crosswalk.json", "utf8"));
assert(seed.schema_version === 3, "Expected Item Catalog schema version 3.");
assert(seed.item_variants.length >= 100, "Expected at least 100 item variants.");
assert(seed.item_variants.some((item) => item.status === "Draft" && item.confidence === "Low"), "Expected uncertain records to remain Draft/Low.");
const accessRiskAssignments = seed.item_variants.filter((item) => item.access_risk || item.access_check_required);
assert(accessRiskAssignments.length === 15, "Expected only the explicitly reviewed access-risk assignments.");
assert(accessRiskAssignments.every((item) => ["Medium","High"].includes(item.access_risk) && item.access_check_required === "Yes"), "Reviewed access-risk assignments must use governed values.");
assert(seed.item_variants.some((item) => !item.access_risk && !item.access_check_required), "Unreviewed access risk must remain unset rather than being inferred.");
assert(crosswalk.rules.length === 57 && crosswalk.rules.reduce((sum, rule) => sum + rule.shipment_count, 0) === 1066, "Shipment crosswalk must cover every source subcategory and row.");
assert(crosswalk.rules.some((rule) => rule.resolution === "bundle_review") && crosswalk.rules.some((rule) => rule.resolution === "manual_decompose"), "Ambiguous source categories must not be silently normalized.");
assert(pageScript.includes('iconButton("view", "View", "eye"') && pageScript.includes('aria-label="${label}"'), "Catalog actions must use accessible icon buttons.");
assert(!pageScript.includes('iconButton("edit", "Edit"') && !pageScript.includes('iconButton("duplicate", "Duplicate"'), "Catalog Actions must expose only View and the status toggle.");
assert(pageScript.includes('shield-check') && pageScript.includes('shield-alert') && pageScript.includes('shield-x'), "Confidence must use distinct three-color icons.");
assert(pageScript.includes('control.type === "date" ? dateInputValue(value)') && pageScript.includes('date.getTimezoneOffset() * 60000'), "Catalog edit form must normalize ISO timestamps to local dates.");
assert(pageScript.includes('Object.prototype.hasOwnProperty.call(data, field)') && pageScript.includes('"View Item"'), "Public View must preserve disabled-field values for derived metrics and use a read-only title.");
assert(seed.item_variants.some((item) => item.status === "Active"), "Expected supported Active records.");
assert(new Set(seed.item_variants.map((item) => item.item_id)).size === seed.item_variants.length, "Item IDs must be unique.");
assert(new Set(seed.item_variants.map((item) => item.variant_code)).size === seed.item_variants.length, "variant_code must be unique.");
seed.item_variants.filter((item) => item.status === "Active").forEach((item) => {
  assert(["XS","S","M","L","XL"].includes(item.size_variant), `Invalid size for ${item.item_id}.`);
  assert(item.market_size_label, `Active item ${item.item_id} must include a broker-facing market size.`);
  assert(!new RegExp(` ${item.size_variant}$`).test(item.display_name), `Active item ${item.item_id} must not expose XS–XL as its broker-facing name.`);
  assert(item.last_reviewed_at && item.reviewed_by, `Active item ${item.item_id} must include review metadata.`);
});
assert(seed.item_variants.find((item) => item.item_id === "item_mattress_m").market_size_label === "Queen", "Queen mattress must use the governed US market size.");
assert(seed.item_variants.find((item) => item.item_id === "item_sectional_m").market_size_label === "3-Section", "Sectional furniture must use section count.");
assert(seed.item_variants.find((item) => item.item_id === "item_credenza_l").market_size_label === "6 ft", "Credenza must expose physical length.");
assert(seed.item_variants.every((item) => !/[·×�]/.test(item.market_size_label || "")), "Broker-facing labels must remain ASCII-safe through Windows PowerShell transport.");

const standard = calculations.calculate({ unpacked_length_in:12, unpacked_width_in:12, unpacked_height_in:12, unpacked_weight_lb:10, defaultPackagingFactor:1.15, defaultStowabilityFactor:1, defaultPackagingWeightLb:5, packagingProfileName:"Standard Furniture" });
assert(standard.physicalVolumeFt3 === 1, "Physical volume formula changed.");
assert(standard.estimatedPackedWeightLb === 15, "Packed weight formula changed.");
assert(Math.abs(standard.estimatedOperationalVolumeFt3 - 1.15) < 1e-12, "Operational volume formula changed.");
assert(calculations.calculate({ unpacked_length_in:12, unpacked_width_in:12, unpacked_height_in:12, packagingProfileName:"No Packaging", packagingFactorOverride:1 }).minimumPackagingFactor === 1, "No Packaging minimum must be 1.00.");
assert(!calculations.validate({ unpacked_length_in:12, unpacked_width_in:12, unpacked_height_in:12, unpacked_weight_lb:10, suggested_team_size:1, packagingProfileName:"Standard Furniture", packagingFactorOverride:1 }).valid, "Standard packaging factor below 1.15 must fail.");
assert(calculations.calculate({ unpacked_length_in:97, unpacked_width_in:12, unpacked_height_in:12, unpacked_weight_lb:10 }).oversize, "Oversize dimension threshold must be centralized.");

const legacy = fs.readFileSync("js/itemCatalog.js", "utf8");
const quickQuote = fs.readFileSync("js/quickQuote.js", "utf8");
const calculator = fs.readFileSync("js/calculator.js", "utf8");
assert(legacy.includes("window.ReferenceItemCatalog"), "Legacy ReferenceItemCatalog contract changed.");
assert(quickQuote.includes("ReferenceItemCatalog"), "Quick Quote legacy integration changed.");
assert(!calculator.includes("ItemCatalogCalculations"), "Catalog calculations must not enter pricing engine.");

const html = fs.readFileSync("item-catalog.html", "utf8");
const repository = fs.readFileSync("js/itemCatalogRepository.js", "utf8");
const proxy = fs.readFileSync("functions/api/item-catalog.js", "utf8");
const appsScript = fs.readFileSync("google-pricing-admin-script.gs", "utf8");
const migrationScript = fs.readFileSync("tools/print_item_catalog_market_label_migration.js", "utf8");
assert(html.includes("js/itemCatalogRepository.js") && html.includes("js/itemCatalogCalculations.js"), "Catalog page must use repository and pure calculations.");
assert(html.includes('id="riskFilter"') && html.includes('name="access_risk"') && html.includes('name="access_check_required"'), "Catalog UI must expose the risk filter and access-risk card fields.");
assert(html.includes('name="market_size_label"') && html.includes("Internal Size Class") && html.includes("Display name preview"), "Catalog UI must separate broker-facing Market Size from the internal class.");
assert(pageScript.includes("accessRiskBadge(variant.access_risk)") && pageScript.includes("variant.access_risk === risk"), "Catalog table and filter must read the stored access-risk field.");
assert(pageScript.includes("variant.market_size_label") && pageScript.includes("displayNameFor(type") && pageScript.includes("controlledMarketSizes"), "Catalog search, rows and form must use governed broker-facing labels.");
assert(html.includes("Item Catalog is loading. Please wait.") && html.includes("Loading catalog…") && pageScript.includes('notice("Item Catalog is loading. Please wait.")'), "Catalog loading state must not appear unavailable before the API responds.");
assert(html.includes('id="retryCatalog"') && pageScript.includes('byId("retryCatalog").addEventListener("click", loadCatalog)'), "Unavailable catalog state must expose a working Retry action.");
assert(repository.includes("/api/item-catalog") && !repository.includes("script.google.com"), "Frontend must not access Google Spreadsheet/Apps Script directly.");
assert(repository.includes("maxSupportedSchemaVersion = 3") && repository.includes("isSupportedCatalog(value.catalog)"), "Confirmed cache fallback must accept validated Item Catalog schema v3 data.");
assert(proxy.includes("verifyAdminSession") && proxy.includes("ITEM_CATALOG_GATEWAY_TOKEN"), "Write proxy must validate admin session and keep gateway token server-side.");
const catalogGetHandler = appsScript.slice(appsScript.indexOf("function doGet"), appsScript.indexOf("function doPost"));
assert(!catalogGetHandler.includes("ensurePricingAdminWorkbook_"), "Item Catalog GET must remain read-only and skip workbook migration checks.");
assert(appsScript.includes("LockService.getScriptLock") && appsScript.includes("VERSION_CONFLICT"), "Apps Script must enforce optimistic concurrency.");
assert(appsScript.includes("item_catalog_audit") && appsScript.includes("verifyItemCatalogGateway_"), "Apps Script must audit and authorize catalog writes.");
assert(appsScript.includes("prepareItemCatalogSeed_(payload)") && appsScript.includes("validatePreparedItemCatalogSeed_(prepared)"), "Seed must be fully prepared and validated before writes.");
assert(appsScript.includes("replaceSheetObjects_") && appsScript.includes("setValues(rows)"), "Seed must use batch sheet writes.");
assert(appsScript.includes("restoreSheetValues_") && appsScript.indexOf('setProperty("ITEM_CATALOG_VERSION", nextVersion)') > appsScript.indexOf("replaceSheetObjects_"), "Seed must restore sheets on failure and switch version after batch writes.");
assert(appsScript.includes('action === "extend_item_catalog"') && appsScript.includes("prepareItemCatalogExtension_(payload, existing)"), "Existing catalogs must use a governed taxonomy extension action.");
assert(appsScript.includes('appendItemCatalogAudit_("catalog_taxonomy_extended"') && appsScript.includes('const sheetNames = ["item_types", "item_variants"]'), "Taxonomy extension must be batch-written, auditable and rollback-capable.");
assert(appsScript.includes('"access_risk", "access_check_required"') && appsScript.includes("itemCatalogSchemaVersion_()"), "Apps Script must persist access-risk fields under the versioned schema.");
assert(appsScript.includes('action === "migrate_item_catalog_access_risk"') && appsScript.includes('appendItemCatalogAudit_("catalog_schema_migrated"'), "Access-risk schema migration must be authorized and audited.");
assert(appsScript.includes('restoreSheetValues_("item_variants", snapshot)') && appsScript.includes('setProperty("ITEM_CATALOG_SCHEMA_VERSION", "2")'), "Access-risk migration must rollback the sheet and publish schema v2 only after a successful write.");
assert(appsScript.includes('action === "migrate_item_catalog_market_labels"') && appsScript.includes('migration:"market_size_label_v3"'), "Market-label schema migration must be authorized and audited.");
assert(appsScript.includes('action === "repair_item_catalog_market_label_header"') && appsScript.includes('"catalog_schema_repaired"'), "Known schema-v3 header-order defect must have an authorized and audited repair action.");
assert(appsScript.includes("knownV3AppendLayout") && appsScript.includes("previousHeaders") && appsScript.includes("setValues([previousHeaders])"), "Header repair must be restricted to the known defect and restore the header on validation failure.");
assert(appsScript.includes('action === "repair_item_catalog_market_label_values"') && appsScript.includes('repair:"market_label_encoding_v3"'), "Schema-v3 market-label encoding repair must be authorized and audited.");
assert(migrationScript.includes("Escape non-ASCII characters") && migrationScript.includes("charCodeAt"), "Migration output must remain safe through Windows PowerShell 5 native-output decoding.");
assert(appsScript.includes("assertCanonicalSheetHeaders_(sheetName") && appsScript.includes("setValues([headers])"), "Catalog writes must guard and preserve canonical sheet header order.");
assert(appsScript.includes('setProperty("ITEM_CATALOG_SCHEMA_VERSION", "3")') && appsScript.includes("Market label migration must explicitly classify every Active variant:"), "Market-label migration must publish schema v3 only after every Active record is classified.");
assert(appsScript.includes("if (!assignment) return record;") && appsScript.includes("unclassified_inactive"), "Market-label migration must preserve unknown Inactive QA records without fabricating labels.");
assert(appsScript.includes("Active Item Type + Market Size must be unique."), "Server validation must reject duplicate active broker-facing variants.");
assert(appsScript.includes("controlledMarketSizesForType_") && appsScript.includes("market_size_label is not allowed for this Item Type."), "Server validation must enforce controlled bed-market labels.");
const appsContext = {};
vm.createContext(appsContext);
vm.runInContext(`${appsScript}\nthis.prepareItemCatalogSeed = prepareItemCatalogSeed_; this.prepareItemCatalogExtension = prepareItemCatalogExtension_;`, appsContext);
const preparedSeed = appsContext.prepareItemCatalogSeed(seed);
assert(preparedSeed.item_types.length === 46 && preparedSeed.item_variants.length === 141 && preparedSeed.packaging_profiles.length === 7, "Apps Script must prepare the complete seed before writes.");
const extensionTypeIds = new Set(["type_sleeper_sofa","type_media_console","type_wardrobe","type_bunk_bed","type_ceiling_light","type_bar_cart","type_recliner","type_daybed","type_chaise_lounge","type_storage_trunk"]);
const basePayload = JSON.parse(JSON.stringify(seed));
basePayload.item_types = basePayload.item_types.filter((entry) => !extensionTypeIds.has(entry.item_type_id));
basePayload.item_variants = basePayload.item_variants.filter((entry) => !extensionTypeIds.has(entry.item_type_id));
const preparedBase = appsContext.prepareItemCatalogSeed(basePayload);
const extensionPayload = {
  item_types: seed.item_types.filter((entry) => extensionTypeIds.has(entry.item_type_id)),
  item_variants: seed.item_variants.filter((entry) => extensionTypeIds.has(entry.item_type_id)),
};
const preparedExtension = appsContext.prepareItemCatalogExtension(extensionPayload, preparedBase);
assert(preparedExtension.item_types.length === 10 && preparedExtension.item_variants.length === 27, "Taxonomy extension must contain the governed Draft additions.");
assert(preparedExtension.item_variants.every((entry) => entry.status === "Draft" && entry.confidence === "Low"), "Taxonomy extension variants must remain Draft/Low until evidence review.");
let existingExtensionRejected = false;
try { appsContext.prepareItemCatalogExtension(extensionPayload, preparedSeed); } catch (error) { existingExtensionRejected = /already exists/.test(error.message); }
assert(existingExtensionRejected, "Taxonomy extension must reject existing stable IDs.");
const invalidSeed = JSON.parse(JSON.stringify(seed));
invalidSeed.item_variants[1].item_id = invalidSeed.item_variants[0].item_id;
let duplicateRejected = false;
try { appsContext.prepareItemCatalogSeed(invalidSeed); } catch (error) { duplicateRejected = /unique/.test(error.message); }
assert(duplicateRejected, "Apps Script seed validation must reject duplicate stable IDs before writes.");

console.log(JSON.stringify({ status:"passed", types:seed.item_types.length, variants:seed.item_variants.length, active:seed.item_variants.filter((item)=>item.status==="Active").length, draft:seed.item_variants.filter((item)=>item.status==="Draft").length, extensionVariants:preparedExtension.item_variants.length, physicalVolume:standard.physicalVolumeFt3, operationalVolume:standard.estimatedOperationalVolumeFt3 }, null, 2));

const confirmedCache = JSON.stringify({ cached_at:"2026-07-20T00:00:00.000Z", catalog:seed });
const repositoryContext = {
  window:{ localStorage:{ getItem:() => confirmedCache, setItem:() => {} } },
  fetch:async () => ({ ok:false, status:504, text:async () => JSON.stringify({ success:false, code:"DOWNSTREAM_TIMEOUT", error:"Item Catalog API timed out." }) }),
};
vm.createContext(repositoryContext);
vm.runInContext(repository, repositoryContext);
repositoryContext.window.ItemCatalogRepository.load().then((loaded) => {
  assert(loaded.source === "cache" && loaded.readOnly === true, "Schema v3 cache must provide read-only fallback after an API timeout.");
  assert(loaded.catalog.catalog_version === seed.catalog_version, "Cache fallback must preserve the confirmed catalog version.");
  console.log("Item Catalog schema v3 timeout fallback passed.");
}).catch((error) => { throw error; });
