const { buildMigrationPayload } = require("./item_catalog_common_items_migration");

const payload = buildMigrationPayload();

// Windows PowerShell 5 decodes native stdout with the active legacy code page.
// Escape non-ASCII characters so ½ and Lowe’s survive the JSON pipeline intact.
process.stdout.write(JSON.stringify(payload).replace(/[^\x20-\x7E]/g, (character) =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
));
