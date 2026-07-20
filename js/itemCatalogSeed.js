(function () {
  const categories = [
    ["cat_seating", "Seating"], ["cat_tables", "Tables"], ["cat_storage", "Storage"],
    ["cat_beds", "Beds"], ["cat_office", "Office Furniture"], ["cat_lighting", "Lighting"],
    ["cat_mirrors", "Mirrors"], ["cat_artwork", "Artwork"], ["cat_rugs", "Rugs"],
    ["cat_appliances", "Appliances"], ["cat_fitness", "Fitness Equipment"], ["cat_other", "Other"],
  ].map(([category_id, name], index) => ({ category_id, name, description: "", sort_order: (index + 1) * 10, status: "Active", record_version: 1 }));

  const profiles = [
    ["pack_standard", "Standard Furniture", 1.15, 1, 5],
    ["pack_fragile", "Fragile Furniture", 1.2, 1.1, 8],
    ["pack_mirror_glass", "Mirror / Glass", 1.25, 1.2, 10],
    ["pack_artwork", "Artwork", 1.2, 1.1, 5],
    ["pack_upholstered", "Upholstered Furniture", 1.15, 1.05, 6],
    ["pack_irregular", "Irregular / Non-stackable", 1.2, 1.25, 8],
    ["pack_none", "No Packaging", 1, 1, 0],
  ].map(([packaging_profile_id, name, default_packaging_factor, default_stowability_factor, default_packaging_weight_lb]) => ({
    packaging_profile_id, name, description: "", default_packaging_factor,
    minimum_packaging_factor: name === "No Packaging" ? 1 : 1.15,
    default_stowability_factor, default_packaging_weight_lb, status: "Active", record_version: 1,
  }));

  const typeDefs = [
    ["sofa", "cat_seating", "Sofa", ["couch", "standard sofa", "3 seater sofa"]],
    ["loveseat", "cat_seating", "Loveseat", ["2 seater sofa"]], ["sectional", "cat_seating", "Sectional", ["sectional sofa"]],
    ["armchair", "cat_seating", "Armchair", ["accent chair"]], ["dining_chair", "cat_seating", "Dining Chair", ["side chair"]],
    ["office_chair", "cat_office", "Office Chair", ["desk chair"]], ["stool", "cat_seating", "Stool", ["bar stool"]],
    ["dining_table", "cat_tables", "Dining Table", []], ["coffee_table", "cat_tables", "Coffee Table", []],
    ["side_table", "cat_tables", "Side Table", ["end table"]], ["console_table", "cat_tables", "Console Table", []],
    ["desk", "cat_office", "Desk", ["office desk"]], ["dresser", "cat_storage", "Dresser", ["chest of drawers"]],
    ["nightstand", "cat_storage", "Nightstand", ["night stand", "bedside table"]], ["cabinet", "cat_storage", "Cabinet", []],
    ["credenza", "cat_storage", "Credenza", []], ["sideboard", "cat_storage", "Sideboard", ["buffet"]],
    ["bookcase", "cat_storage", "Bookcase", ["bookshelf"]], ["bench", "cat_seating", "Bench", []], ["ottoman", "cat_seating", "Ottoman", ["footstool"]],
    ["bed_frame", "cat_beds", "Bed Frame", ["bed"]], ["mattress", "cat_beds", "Mattress", []], ["headboard", "cat_beds", "Headboard", []],
    ["mirror", "cat_mirrors", "Mirror", ["wall mirror"]], ["rug", "cat_rugs", "Rug", ["area rug"]],
    ["floor_lamp", "cat_lighting", "Floor Lamp", []], ["table_lamp", "cat_lighting", "Table Lamp", []], ["artwork", "cat_artwork", "Artwork", ["wall art", "painting"]],
    ["refrigerator", "cat_appliances", "Refrigerator", ["fridge"]], ["washer", "cat_appliances", "Washer", ["washing machine"]],
    ["dryer", "cat_appliances", "Dryer", []], ["range", "cat_appliances", "Range", ["stove"]], ["dishwasher", "cat_appliances", "Dishwasher", []],
    ["treadmill", "cat_fitness", "Treadmill", []], ["exercise_bike", "cat_fitness", "Exercise Bike", ["stationary bike"]], ["elliptical", "cat_fitness", "Elliptical", []],
    ["sleeper_sofa", "cat_seating", "Sleeper Sofa", ["sofa bed"]], ["media_console", "cat_storage", "Media Console", ["tv stand", "media storage"]],
    ["wardrobe", "cat_storage", "Wardrobe / Armoire", ["wardrobe", "armoire"]], ["bunk_bed", "cat_beds", "Bunk / Loft Bed", ["bunk bed", "loft bed"]],
    ["ceiling_light", "cat_lighting", "Ceiling Light", ["ceiling lamp", "chandelier", "pendant light"]], ["bar_cart", "cat_storage", "Bar Cart", ["tea trolley"]],
    ["recliner", "cat_seating", "Recliner", ["reclining chair"]], ["daybed", "cat_beds", "Daybed", ["day bed"]],
    ["chaise_lounge", "cat_seating", "Chaise Lounge", ["chaise"]], ["storage_trunk", "cat_storage", "Storage Chest / Trunk", ["storage chest", "trunk"]],
  ];
  const item_types = typeDefs.map(([slug, category_id, name, aliases]) => ({ item_type_id: `type_${slug}`, category_id, name, description: "", aliases, status: "Active", record_version: 1 }));

  const specs = {
    sofa:[["S",72,34,32,110],["M",82,36,33,140],["L",90,38,34,180],["XL",96,40,36,220]], loveseat:[["S",52,33,32,85],["M",60,35,34,110],["L",68,37,35,135]],
    sectional:[["S",84,60,34,180],["M",100,72,35,240],["L",120,84,36,320],["XL",144,96,38,420]], armchair:[["S",28,30,32,45],["M",34,35,36,70],["L",40,40,40,100]],
    dining_chair:[["S",17,19,32,12],["M",19,22,37,18]], office_chair:[["S",24,24,36,25],["M",27,27,44,40],["L",30,30,48,55]], stool:[["S",14,14,18,10],["M",18,18,26,16],["L",20,20,32,22]],
    dining_table:[["S",42,30,30,65],["M",60,36,30,100],["L",72,40,30,140],["XL",92,42,30,200]], coffee_table:[["S",36,20,17,35],["M",48,24,18,55],["L",60,30,18,85]],
    side_table:[["S",16,16,20,20],["M",22,22,24,35],["L",28,24,26,50]], console_table:[["S",36,14,30,35],["M",48,16,30,55],["L",60,18,32,80]], desk:[["S",40,20,30,45],["M",48,24,30,70],["L",60,30,30,100],["XL",72,36,30,140]],
    dresser:[["S",32,18,34,75],["M",48,19,36,120],["L",60,20,38,160],["XL",72,22,40,220]], nightstand:[["S",16,16,20,25],["M",20,18,24,40],["L",24,20,28,55]],
    cabinet:[["S",24,16,30,50],["M",36,18,48,90],["L",48,20,72,150],["XL",60,24,84,220]], credenza:[["S",48,18,30,100],["M",60,20,32,140],["L",72,22,34,190]], sideboard:[["S",48,18,32,100],["M",60,20,34,145],["L",72,22,36,195]], bookcase:[["S",24,12,48,45],["M",32,12,72,75],["L",36,15,80,110],["XL",48,16,84,160]],
    bench:[["S",36,16,18,30],["M",48,18,20,50],["L",60,20,22,75]], ottoman:[["S",18,18,16,15],["M",28,22,17,28],["L",40,28,18,45]],
    bed_frame:[["XS",75,39,40,65],["S",75,54,42,85],["M",80,60,44,105],["L",80,76,44,125],["XL",84,80,48,160]], mattress:[["XS",75,38,10,45],["S",75,54,11,65],["M",80,60,12,85],["L",80,76,12,110],["XL",84,72,14,130]], headboard:[["S",56,4,40,35],["M",62,5,48,50],["L",78,5,48,65],["XL",82,6,54,85]],
    mirror:[["S",24,2,30,15],["M",36,2,48,30],["L",48,3,72,55],["XL",72,3,84,85]], rug:[["XS",36,5,5,8],["S",60,6,6,18],["M",96,8,8,35],["L",120,9,9,55],["XL",144,10,10,80]],
    floor_lamp:[["S",12,12,56,12],["M",18,18,66,22]], table_lamp:[["S",10,10,18,7],["M",16,16,28,15]], artwork:[["XS",16,2,20,5],["S",24,2,30,8],["M",36,2,48,15],["L",48,3,60,28],["XL",60,4,72,45]],
    refrigerator:[["S",30,30,66,200],["M",36,34,70,280],["L",42,36,72,360]], washer:[["S",24,25,34,145],["M",28,32,39,200]], dryer:[["S",24,26,34,120],["M",28,32,39,150]], range:[["S",24,28,36,120],["M",30,30,47,180]], dishwasher:[["M",24,25,35,95]],
    treadmill:[["M",72,34,56,220],["L",84,38,60,320]], exercise_bike:[["S",42,22,48,75],["M",52,24,52,110]], elliptical:[["M",70,28,64,180],["L",82,32,70,250]],
    sleeper_sofa:[["M",80,38,36,190],["L",90,40,38,240]], media_console:[["S",48,18,24,80],["M",60,20,28,120],["L",72,22,30,160]],
    wardrobe:[["M",40,22,72,150],["L",60,24,76,240],["XL",80,25,80,320]], bunk_bed:[["M",80,42,68,180],["L",82,60,70,260]],
    ceiling_light:[["XS",18,18,18,12],["S",30,30,24,28],["M",48,48,30,55]], bar_cart:[["S",30,18,32,45],["M",40,20,36,70]],
    recliner:[["S",32,36,40,75],["M",38,40,42,110],["L",44,42,44,150]], daybed:[["S",75,40,36,110],["M",80,42,38,150],["L",84,46,40,190]],
    chaise_lounge:[["S",60,28,32,70],["M",68,32,34,100],["L",76,36,36,140]], storage_trunk:[["S",30,18,18,45],["M",42,22,22,75],["L",54,26,26,110]],
  };

  const sourceByCategory = { cat_seating:["SRC_KOMMO","SRC_IKEA_SEATING"],cat_tables:["SRC_KOMMO","SRC_IKEA_TABLES"],cat_storage:["SRC_KOMMO","SRC_IKEA_STORAGE"],cat_beds:["SRC_KOMMO","SRC_IKEA_BEDS"],cat_office:["SRC_KOMMO","SRC_IKEA_OFFICE"],cat_lighting:["SRC_KOMMO","SRC_IKEA_LIGHTING"],cat_mirrors:["SRC_KOMMO","SRC_IKEA_DECOR"],cat_artwork:["SRC_KOMMO","SRC_IKEA_DECOR"],cat_rugs:["SRC_KOMMO","SRC_IKEA_RUGS"],cat_appliances:["SRC_KOMMO","SRC_GE_APPLIANCES"],cat_fitness:["SRC_KOMMO","SRC_MANUFACTURER_FITNESS"] };
  const taxonomyExtensionSlugs = ["sleeper_sofa","media_console","wardrobe","bunk_bed","ceiling_light","bar_cart","recliner","daybed","chaise_lounge","storage_trunk"];
  const accessRiskByVariant = {
    sofa_l:["Medium","Yes"], sofa_xl:["High","Yes"],
    sectional_s:["Medium","Yes"], sectional_m:["High","Yes"], sectional_l:["High","Yes"], sectional_xl:["High","Yes"],
    sleeper_sofa_m:["Medium","Yes"], sleeper_sofa_l:["High","Yes"],
    bed_frame_l:["Medium","Yes"], bed_frame_xl:["High","Yes"],
    bunk_bed_m:["Medium","Yes"], bunk_bed_l:["High","Yes"],
    wardrobe_m:["Medium","Yes"], wardrobe_l:["High","Yes"], wardrobe_xl:["High","Yes"],
  };
  const typeBySlug = new Map(item_types.map((type) => [type.item_type_id.replace("type_", ""), type]));
  const marketLabelsBySlug = {
    sofa:{ S:"3-Seat · 72 in", M:"3-Seat · 82 in", L:"4-Seat · 90 in", XL:"4-Seat · 96 in" },
    loveseat:{ S:"2-Seat · 52 in", M:"2-Seat · 60 in", L:"2-Seat · 68 in" },
    sectional:{ S:"2-Section", M:"3-Section", L:"4-Section", XL:"5-Section" },
    bed_frame:{ XS:"Twin", S:"Full", M:"Queen", L:"King", XL:"Oversized King · 84 × 80 in" },
    mattress:{ XS:"Twin", S:"Full", M:"Queen", L:"King", XL:"California King" },
    headboard:{ S:"Full", M:"Queen", L:"King", XL:"Oversized King" },
    sleeper_sofa:{ M:"Queen Sleeper · 80 in", L:"King Sleeper · 90 in" },
    bunk_bed:{ M:"Twin", L:"Queen" },
    daybed:{ S:"Twin", M:"Twin XL", L:"Oversized Twin XL" },
    rug:{ XS:"3 ft Rolled", S:"5 ft Rolled", M:"8 ft Rolled", L:"10 ft Rolled", XL:"12 ft Rolled" },
  };

  function physicalMarketLabel(slug, length, width, height) {
    if (["armchair","dining_chair","office_chair","stool","recliner"].includes(slug)) return `${length} in Wide`;
    if (["dining_table","coffee_table","side_table","console_table","desk","dresser","nightstand","cabinet","credenza","sideboard","bookcase","bench","ottoman","media_console","wardrobe","bar_cart","chaise_lounge","storage_trunk"].includes(slug)) return length % 12 === 0 ? `${length / 12} ft` : `${length} in`;
    if (["mirror","artwork"].includes(slug)) return `${length} × ${height} in`;
    if (["floor_lamp","table_lamp","ceiling_light"].includes(slug)) return `${height} in`;
    if (["refrigerator","washer","dryer","range","dishwasher"].includes(slug)) return `${length} in Wide`;
    if (["treadmill","exercise_bike","elliptical"].includes(slug)) return `${length} in Long`;
    return `${length} × ${width} × ${height} in`;
  }

  function brokerDisplayName(typeName, slug, marketSizeLabel) {
    if (["bed_frame","mattress","headboard"].includes(slug) && !marketSizeLabel.includes("·")) return `${marketSizeLabel} ${typeName}`;
    return `${typeName} — ${marketSizeLabel}`;
  }

  const item_variants = [];
  Object.entries(specs).forEach(([slug, variants]) => variants.forEach(([size, length, width, height, weight]) => {
    const type = typeBySlug.get(slug);
    const fragile = ["mirror","artwork","table_lamp","floor_lamp"].includes(slug);
    const irregular = ["sectional","rug","floor_lamp","treadmill","exercise_bike","elliptical"].includes(slug);
    const heavy = weight >= 150;
    const taxonomyExtension = taxonomyExtensionSlugs.includes(slug);
    const lowConfidence = taxonomyExtension || ["refrigerator","washer","dryer","range","dishwasher","treadmill","exercise_bike","elliptical"].includes(slug);
    const packaging_profile_id = fragile ? (slug === "artwork" ? "pack_artwork" : "pack_mirror_glass") : irregular ? "pack_irregular" : ["sofa","loveseat","sectional","armchair","ottoman"].includes(slug) ? "pack_upholstered" : "pack_standard";
    const accessRisk = accessRiskByVariant[`${slug}_${size.toLowerCase()}`] || ["",""];
    const market_size_label = marketLabelsBySlug[slug]?.[size] || physicalMarketLabel(slug, length, width, height);
    const source_refs = taxonomyExtension ? ["SRC_DELISAUR_SHIPMENTS_20260714"] : [...(sourceByCategory[type.category_id] || ["SRC_KOMMO"])];
    if (["bed_frame","mattress","headboard"].includes(slug)) source_refs.push("SRC_CASPER_US_BED_SIZES");
    item_variants.push({
      item_id:`item_${slug}_${size.toLowerCase()}`, item_type_id:type.item_type_id, variant_code:`${slug}_${size.toLowerCase()}`,
      size_variant:size, market_size_label, display_name:brokerDisplayName(type.name, slug, market_size_label), unpacked_length_in:length, unpacked_width_in:width,
      unpacked_height_in:height, unpacked_weight_lb:weight, packaging_profile_id,
      packaging_factor_override:null, packaging_weight_lb_override:null, stowability_factor_override:null,
      stackable:["dining_chair","stool","rug"].includes(slug), irregular_shape:irregular, fragile,
      requires_packaging:packaging_profile_id !== "pack_none", disassembly_recommended:["dining_table","desk","bed_frame","bookcase","treadmill"].includes(slug),
      suggested_team_size:heavy ? 2 : 1, source_type:taxonomyExtension ? "Expert Estimate" : lowConfidence ? "Web Research" : "Kommo + Web Research",
      source_refs, sample_size:0,
      calculation_method:taxonomyExtension ? "Expert Estimate" : lowConfidence ? "Web Benchmark" : "Combined Benchmark", confidence:lowConfidence ? "Low" : "Medium",
      research_notes:taxonomyExtension ? "Shipment taxonomy is supported; physical benchmark is provisional and requires manufacturer/model evidence before activation." : lowConfidence ? "Manufacturer family benchmark; confirm model mix before activation." : "Normalized benchmark; review source register and Kommo cleaning rules.",
      last_reviewed_at:"2026-07-14", reviewed_by:"Initial research", status:lowConfidence ? "Draft" : "Active", record_version:1,
      access_risk:accessRisk[0], access_check_required:accessRisk[1],
    });
  }));

  window.ItemCatalogSeed = {
    schema_version: 3, catalog_version: "catalog-seed-2026-07-20-v3", categories,
    item_types, item_variants, packaging_profiles: profiles,
  };
})();
