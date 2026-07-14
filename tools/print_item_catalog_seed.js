const fs = require("fs");
const vm = require("vm");
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);
process.stdout.write(JSON.stringify(context.window.ItemCatalogSeed, null, 2));
