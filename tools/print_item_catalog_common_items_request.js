const { buildMigrationPayload } = require("./item_catalog_common_items_migration");

function asciiJson(value) {
  return JSON.stringify(value).replace(/[^\x00-\x7F]/g, (character) =>
    `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
  );
}

function buildRequest(catalogVersion, requestId) {
  if (!catalogVersion || !requestId) throw new Error("catalog_version and request_id are required.");
  return asciiJson({
    action: "migrate_item_catalog_common_items",
    expected_catalog_version: catalogVersion,
    request_id: requestId,
    payload: buildMigrationPayload(),
  });
}

if (require.main === module) {
  process.stdout.write(buildRequest(process.argv[2], process.argv[3]));
}

module.exports = { asciiJson, buildRequest };
