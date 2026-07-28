const fs = require("fs");
const vm = require("vm");
const { applyMigrationToSeed, buildMigrationPayload, loadManifest, loadSeed } = require("./item_catalog_common_items_migration");
const { buildRequest } = require("./print_item_catalog_common_items_request");

function assert(condition, message) { if (!condition) throw new Error(message); }

const namingContext = { window: {} };
vm.createContext(namingContext);
vm.runInContext(fs.readFileSync("js/itemCatalogNaming.js", "utf8"), namingContext);
const naming = namingContext.window.ItemCatalogNaming;
const seed = loadSeed();
const manifest = loadManifest();
const payload = buildMigrationPayload(seed, manifest);
const catalog = applyMigrationToSeed(seed, payload);
const typesById = new Map(catalog.item_types.map((type) => [type.item_type_id, type]));
const requestText = buildRequest("catalog-test-version", "common-items-test-request");
const requestPayload = JSON.parse(requestText);

assert(payload.variant_updates.length === 141, "Migration must explicitly normalize all governed variants.");
assert(payload.additions.categories.length === 1, "Migration must add one Moving Supplies category.");
assert(payload.additions.item_types.length === 9, "Migration must add nine sourced Item Types.");
assert(payload.additions.item_variants.length === 27, "Migration must add 27 sourced box/tote variants.");
assert(catalog.categories.length === 13 && catalog.item_types.length === 55 && catalog.item_variants.length === 168, "Migrated catalog counts are unexpected.");
assert(!/[^\x00-\x7F]/.test(requestText), "PowerShell request body must contain ASCII only.");
assert(requestPayload.payload.variant_updates.find((item) => item.item_id === "item_dining_table_s").market_size_label === "3½ ft", "ASCII request must preserve half-foot Unicode after JSON parsing.");

const sideboard = typesById.get("type_sideboard");
const credenza = typesById.get("type_credenza");
assert(sideboard.name === "Sideboard / Credenza" && sideboard.aliases.includes("credenza"), "Sideboard/Credenza must use one active broker taxonomy.");
assert(credenza.status === "Inactive", "Legacy Credenza Item Type must be soft-deactivated.");
assert(catalog.item_variants.filter((item) => item.item_type_id === "type_credenza").every((item) => item.status === "Inactive"), "Legacy Credenza variants must be soft-deactivated.");

catalog.item_variants.filter((item) => item.status === "Active").forEach((item) => {
  const type = typesById.get(item.item_type_id);
  const error = naming.validateMarketSizeLabel(item.item_type_id, item.market_size_label, item.status);
  assert(!error, `${item.item_id} violates broker naming: ${error}`);
  assert(item.display_name === naming.displayName(type, item.market_size_label), `${item.item_id} must place size before Item Type.`);
  if (!/tv box/i.test(type.name)) assert(!/\bin\b/i.test(item.market_size_label), `${item.item_id} must not expose inches.`);
  assert(!/\b(?:feet|foot)\b|(?:\d)\s*(?:'|")|\d+\.\d+|\d+\s+1\/2/i.test(item.market_size_label), `${item.item_id} uses a prohibited size format.`);
});

assert(naming.validateMarketSizeLabel("type_sideboard", "5½ ft", "Active") === "", "Half-foot labels must be accepted.");
assert(naming.validateMarketSizeLabel("type_sideboard", "5.5 ft", "Active"), "Decimal-foot labels must be rejected.");
assert(naming.validateMarketSizeLabel("type_sideboard", "66 in", "Active"), "Non-TV inch labels must be rejected.");
assert(naming.validateMarketSizeLabel("type_uhaul_tv_box", "70 in", "Active") === "", "TV Box inch labels must be accepted.");

const byId = new Map(catalog.item_variants.map((item) => [item.item_id, item]));
assert(byId.get("item_home_depot_moving_box_s").display_name === "Small Home Depot Moving Box", "Home Depot naming must be corrected.");
assert(byId.get("item_lowes_moving_box_l").display_name === "Large Lowe’s Moving Box", "Lowe’s naming must be corrected.");
assert(byId.get("item_moving_box_xl").display_name === "Extra Large Moving Box", "Generic common-item boxes must remain available.");
assert(byId.get("item_uhaul_tv_box_l").display_name === "70 in U-Haul TV Box", "TV Box must use diagonal capacity before the Item Type.");
assert(byId.get("item_storage_tote_s").display_name === "18 gal Storage Tote / Bin", "Tote/Bin naming must be unified.");
assert(payload.additions.item_variants.every((item) => item.unpacked_length_in > 0 && item.unpacked_width_in > 0 && item.unpacked_height_in > 0), "No added variant may have missing dimensions.");
assert(manifest.excluded.some((item) => /sofa 2 seats/i.test(item.source_item) && /missing/i.test(item.reason)), "Missing-dimension workbook rows must remain explicitly excluded.");

const pageScript = fs.readFileSync("js/itemCatalogPage.js", "utf8");
const html = fs.readFileSync("item-catalog.html", "utf8");
const appsScript = fs.readFileSync("google-pricing-admin-script.gs", "utf8");
assert(html.includes("js/itemCatalogNaming.js") && html.includes("whole or half feet"), "Catalog form must load and explain naming validation.");
assert(pageScript.includes("ItemCatalogNaming.validateMarketSizeLabel") && pageScript.includes("variant.display_name || displayNameFor"), "Catalog UI must validate and render canonical broker names.");
assert(appsScript.includes('action === "migrate_item_catalog_common_items"') && appsScript.includes('"catalog_common_items_migrated"'), "Apps Script must authorize and audit the migration.");
assert(appsScript.includes('const sheetNames = ["item_categories", "item_types", "item_variants"]') && appsScript.includes("validateBrokerMarketSizeLabel_"), "Migration must snapshot all changed sheets and repeat naming validation server-side.");
assert(appsScript.includes("(?:\\u00BD)? ft") && appsScript.includes("Common-items variant \" + record.item_id"), "Server validation must be encoding-safe and identify invalid records.");

const appsContext = {};
vm.createContext(appsContext);
vm.runInContext(`${appsScript}
this.prepareItemCatalogSeed = prepareItemCatalogSeed_;
this.validatePreparedItemCatalogSeed = validatePreparedItemCatalogSeed_;`, appsContext);
const preparedCatalog = appsContext.prepareItemCatalogSeed(catalog);
appsContext.validatePreparedItemCatalogSeed(preparedCatalog, true);

console.log(JSON.stringify({
  status: "passed",
  normalizedVariants: payload.variant_updates.length,
  addedTypes: payload.additions.item_types.length,
  addedVariants: payload.additions.item_variants.length,
  targetVariants: catalog.item_variants.length,
  targetActiveFromSeed: catalog.item_variants.filter((item) => item.status === "Active").length,
  softDeactivatedCredenzaVariants: 3,
}, null, 2));
