const fs = require("fs");
const vm = require("vm");

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);

const assignments = context.window.ItemCatalogSeed.item_variants
  .filter((item) => item.access_risk && item.access_check_required)
  .map((item) => ({
    item_id: item.item_id,
    access_risk: item.access_risk,
    access_check_required: item.access_check_required,
  }));

process.stdout.write(JSON.stringify({ assignments }, null, 2));
