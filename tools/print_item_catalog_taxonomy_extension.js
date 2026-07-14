const fs = require("fs");
const vm = require("vm");

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);

const seed = context.window.ItemCatalogSeed;
const typeIds = new Set([
  "type_sleeper_sofa", "type_media_console", "type_wardrobe", "type_bunk_bed", "type_ceiling_light",
  "type_bar_cart", "type_recliner", "type_daybed", "type_chaise_lounge", "type_storage_trunk",
]);
const itemTypes = seed.item_types.filter((entry) => typeIds.has(entry.item_type_id));
const itemVariants = seed.item_variants.filter((entry) => typeIds.has(entry.item_type_id));

process.stdout.write(JSON.stringify({
  source: "National_Delivery_Lanes_Delisaur_Shipments_2026-07-14T0601.csv",
  item_types: itemTypes,
  item_variants: itemVariants,
}, null, 2));
