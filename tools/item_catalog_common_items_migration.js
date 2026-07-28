const fs = require("fs");
const vm = require("vm");

function loadSeed() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("js/itemCatalogSeed.js", "utf8"), context);
  return JSON.parse(JSON.stringify(context.window.ItemCatalogSeed));
}

function loadManifest() {
  return JSON.parse(fs.readFileSync("data/item-catalog-common-items-migration.json", "utf8"));
}

function displayName(type, label) {
  return `${String(label || "").trim()} ${String(type?.name || "Item").trim()}`.trim();
}

function addedVariantDefaults(variant, typesById) {
  const type = typesById.get(variant.item_type_id);
  if (!type) throw new Error(`Added variant references an unknown Item Type: ${variant.item_id}`);
  return {
    ...variant,
    display_name: displayName(type, variant.market_size_label),
    packaging_profile_id: "pack_none",
    packaging_factor_override: 1,
    packaging_weight_lb_override: 0,
    stowability_factor_override: 1,
    stackable: Boolean(variant.stackable),
    irregular_shape: false,
    fragile: Boolean(variant.fragile),
    requires_packaging: false,
    disassembly_recommended: false,
    suggested_team_size: variant.suggested_team_size || 1,
    source_type: "Official Retailer + Internal Reference",
    sample_size: 0,
    calculation_method: "Published Outer Dimensions / Conservative Handling Capacity",
    confidence: "Medium",
    research_notes: "Dimensions use the cited assembled outer specification. Weight is a conservative handling-capacity benchmark because box contents vary; it does not affect pricing.",
    last_reviewed_at: "2026-07-28",
    reviewed_by: "Catalog review 2026-07-28",
    status: "Active",
    access_risk: "",
    access_check_required: "",
  };
}

function buildMigrationPayload(seed = loadSeed(), manifest = loadManifest()) {
  const itemTypes = [...seed.item_types, ...manifest.additions.item_types];
  const typesById = new Map(itemTypes.map((type) => [type.item_type_id, type]));
  const variantUpdates = seed.item_variants.map((variant) => {
    const label = manifest.variant_label_maps[variant.item_type_id]?.[variant.size_variant];
    if (!label) throw new Error(`Missing governed label for ${variant.item_id}`);
    const update = { item_id: variant.item_id, market_size_label: label };
    if (manifest.variant_status_updates[variant.item_id]) update.status = manifest.variant_status_updates[variant.item_id];
    return update;
  });
  return {
    migration_version: manifest.migration_version,
    expected_existing: manifest.expected_existing,
    item_type_updates: manifest.item_type_updates,
    variant_updates: variantUpdates,
    additions: {
      categories: manifest.additions.categories,
      item_types: manifest.additions.item_types,
      item_variants: manifest.additions.item_variants.map((variant) => addedVariantDefaults(variant, typesById)),
    },
  };
}

function applyMigrationToSeed(seed = loadSeed(), payload = buildMigrationPayload(seed)) {
  const next = JSON.parse(JSON.stringify(seed));
  const typeUpdates = new Map(payload.item_type_updates.map((update) => [update.item_type_id, update]));
  next.item_types = next.item_types.map((type) => ({ ...type, ...(typeUpdates.get(type.item_type_id) || {}) }));
  next.categories.push(...payload.additions.categories);
  next.item_types.push(...payload.additions.item_types);
  const typesById = new Map(next.item_types.map((type) => [type.item_type_id, type]));
  const variantUpdates = new Map(payload.variant_updates.map((update) => [update.item_id, update]));
  next.item_variants = next.item_variants.map((variant) => {
    const update = variantUpdates.get(variant.item_id);
    if (!update) return variant;
    return {
      ...variant,
      ...update,
      display_name: displayName(typesById.get(variant.item_type_id), update.market_size_label),
    };
  });
  next.item_variants.push(...payload.additions.item_variants);
  next.catalog_version = payload.migration_version;
  return next;
}

module.exports = { applyMigrationToSeed, buildMigrationPayload, displayName, loadManifest, loadSeed };
