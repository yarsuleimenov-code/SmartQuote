(function () {
  const BED_SIZE_LABELS = [
    "Twin", "Twin XL", "Full", "Queen", "King", "California King",
    "Oversized King", "Oversized Twin XL",
  ];
  const NAMED_SIZE_LABELS = ["Compact", "Small", "Medium", "Large", "Extra Large", "Oversized", "Standard"];
  const TV_SIZE_TYPE_IDS = new Set(["type_tv", "type_uhaul_tv_box", "type_home_depot_tv_box", "type_lowes_tv_box"]);

  function clean(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }

  function displayName(type, marketSizeLabel) {
    const label = clean(marketSizeLabel);
    const typeName = clean(type?.name) || "Item";
    return label ? `${label} ${typeName}` : typeName;
  }

  function validateMarketSizeLabel(itemTypeId, marketSizeLabel, status) {
    const label = clean(marketSizeLabel);
    if (!label) return status === "Active" ? "Required for Active items." : "";
    if (/\b(?:feet|foot)\b/i.test(label) || /(?:\d)\s*(?:'|")/.test(label) || /\d+\.\d+/.test(label) || /\d+\s+1\/2/.test(label)) {
      return "Use whole or half-foot labels such as 5 ft or 5\u00BD ft.";
    }
    if (/\bin\b/i.test(label) && !TV_SIZE_TYPE_IDS.has(String(itemTypeId))) {
      return "Inch labels are reserved for TV and TV Box variants.";
    }
    if (/^[1-9]\d*(?:\u00BD)? ft$/.test(label)) return "";
    if (/^[1-9]\d* gal$/.test(label)) return "";
    if (/^[1-9]\d* in$/.test(label) && TV_SIZE_TYPE_IDS.has(String(itemTypeId))) return "";
    if (BED_SIZE_LABELS.includes(label) || NAMED_SIZE_LABELS.includes(label)) return "";
    if (/^(?:(?:Compact|Small|Medium|Large|Oversized) )?[1-9]\d*-(?:Seat|Section)$/.test(label)) return "";
    return "Use an approved market size, capacity, seat/section count, or a whole/half-foot label.";
  }

  window.ItemCatalogNaming = {
    BED_SIZE_LABELS,
    NAMED_SIZE_LABELS,
    displayName,
    validateMarketSizeLabel,
  };
})();
