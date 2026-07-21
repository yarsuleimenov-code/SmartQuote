(function () {
  window.VendorsDirectorySeed = {
    success: true,
    schema_version: 1,
    directory_version: "vendors-preview-2026-07-21",
    categories: [
      { category_id:"vcat_insurance", name:"Insurance", kind:"Service", status:"Active" },
      { category_id:"vcat_packaging", name:"Packaging", kind:"Product", status:"Active" },
      { category_id:"vcat_vehicle", name:"Vehicle equipment", kind:"Product", status:"Active" }
    ],
    catalog_items: [
      { item_id:"svc_commercial_auto_insurance", kind:"Service", category_id:"vcat_insurance", name:"Commercial Auto Insurance", aliases:["auto insurance","vehicle insurance"], description:"Commercial vehicle coverage.", status:"Active", review_status:"Needs review" },
      { item_id:"svc_cargo_insurance", kind:"Service", category_id:"vcat_insurance", name:"Cargo Insurance", aliases:["freight insurance"], description:"Cargo coverage for transported goods.", status:"Active", review_status:"Needs review" },
      { item_id:"svc_general_liability", kind:"Service", category_id:"vcat_insurance", name:"General Liability Insurance", aliases:["liability insurance"], description:"General business liability coverage.", status:"Active", review_status:"Needs review" },
      { item_id:"prd_fire_extinguisher_5bc", kind:"Product", category_id:"vcat_vehicle", name:"Fire Extinguisher 5BC", aliases:["extinguisher","Kidde"], description:"Single-use 5BC vehicle extinguisher.", status:"Active", review_status:"Needs review" },
      { item_id:"prd_reflective_triangles", kind:"Product", category_id:"vcat_vehicle", name:"Reflective Triangles", aliases:["emergency triangles"], description:"DOT-approved three-piece roadside set.", status:"Active", review_status:"Needs review" },
      { item_id:"prd_stretch_wrap_18", kind:"Product", category_id:"vcat_packaging", name:"Stretch Wrap 18 in", aliases:["stretch film"], description:"18 inch packaging stretch film.", status:"Active", review_status:"Needs review" }
    ],
    vendors: [
      { vendor_id:"vnd_progressive", name:"Progressive", status:"Preferred", regions:["US"], website:"https://www.progressive.com", notes:"Imported from Services. Terms and contact owner require verification.", archived:false, review_status:"Needs review" },
      { vendor_id:"vnd_incenter", name:"Incenter", status:"Approved", regions:["PA","US"], website:"https://amval.com/", address:"550 Pinetown Rd, Suite 260, Ft. Washington, PA", notes:"Agent entry from source workbook.", archived:false, review_status:"Needs review" },
      { vendor_id:"vnd_amazon", name:"Amazon", status:"Approved", regions:["US"], website:"https://www.amazon.com", notes:"Marketplace seller; exact product URL required per offering.", archived:false, review_status:"Needs review" },
      { vendor_id:"vnd_tt_eld", name:"TT ELD", status:"Approved", regions:["US"], website:"https://tteld.com", notes:"ELD supplier from source workbook.", archived:false, review_status:"Needs review" }
    ],
    contacts: [
      { contact_id:"con_incenter_main", vendor_id:"vnd_incenter", name:"Main office", email:"", phone:"", role:"Insurance agent", status:"Active" }
    ],
    offerings: [
      { offering_id:"off_auto_progressive", item_id:"svc_commercial_auto_insurance", vendor_id:"vnd_progressive", preferred:true, price:null, currency:"USD", unit:"policy", terms:"Quote required", region:"US", url:"https://www.progressive.com", verified_at:"2025-04-28", status:"Active", review_status:"Needs review", source_comment:"Progressive" },
      { offering_id:"off_auto_incenter", item_id:"svc_commercial_auto_insurance", vendor_id:"vnd_incenter", preferred:false, price:null, currency:"USD", unit:"policy", terms:"Agent; quote required", region:"PA", url:"https://amval.com/", verified_at:"2025-04-28", status:"Active", review_status:"Needs review", source_comment:"Incenter (agent)" },
      { offering_id:"off_fire_amazon", item_id:"prd_fire_extinguisher_5bc", vendor_id:"vnd_amazon", preferred:true, price:22.47, currency:"USD", unit:"per item", terms:"Single-use 5BC", region:"US", url:"https://www.amazon.com", verified_at:"2025-11-20", status:"Active", review_status:"Needs review", source_comment:"49 CFR §393.95 – Emergency Equipment" },
      { offering_id:"off_triangles_amazon", item_id:"prd_reflective_triangles", vendor_id:"vnd_amazon", preferred:true, price:24.99, currency:"USD", unit:"per set", terms:"3-pack, sand filled", region:"US", url:"https://www.amazon.com", verified_at:"2025-11-20", status:"Active", review_status:"Needs review", source_comment:"For new vehicle" }
    ],
    lists: [{ list_id:"lst_new_vehicle", name:"For new vehicle", description:"Controlled migration target for the source worksheet.", item_ids:["prd_fire_extinguisher_5bc","prd_reflective_triangles"], status:"Active" }]
  };
})();
