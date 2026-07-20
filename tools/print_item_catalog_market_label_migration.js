const fs = require("fs");
const vm = require("vm");

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);

const assignments = context.window.ItemCatalogSeed.item_variants.map((variant) => ({
  item_id: variant.item_id,
  market_size_label: variant.market_size_label,
}));

process.stdout.write(JSON.stringify({ assignments }));
