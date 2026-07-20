const fs = require("fs");
const vm = require("vm");

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);

const assignments = context.window.ItemCatalogSeed.item_variants.map((variant) => ({
  item_id: variant.item_id,
  market_size_label: variant.market_size_label,
}));

// Windows PowerShell 5 decodes native stdout with the active legacy code page.
// Escape non-ASCII characters so broker labels survive the JSON pipeline intact.
process.stdout.write(JSON.stringify({ assignments }).replace(/[^\x20-\x7E]/g, (character) =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
));
