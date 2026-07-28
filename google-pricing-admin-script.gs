const PRICING_ADMIN_SHEETS = {
  variablesVersions: "variables_versions",
  fuelPrices: "fuel_prices",
  vehicles: "vehicles",
  audit: "pricing_admin_audit",
  configExports: "config_exports",
  itemCategories: "item_categories",
  itemTypes: "item_types",
  itemVariants: "item_variants",
  packagingProfiles: "packaging_profiles",
  itemCatalogAudit: "item_catalog_audit",
  vendorCategories: "vendor_categories",
  vendorCatalogItems: "vendor_catalog_items",
  vendors: "vendors",
  vendorOfferings: "vendor_offerings",
  vendorContacts: "vendor_contacts",
  purchasingLists: "purchasing_lists",
  vendorDirectoryAudit: "vendor_directory_audit",
  vendorMigrationLineage: "vendor_migration_lineage",
  vendorDirectorySnapshots: "vendor_directory_snapshots",
};

const PRICING_ADMIN_HEADERS = {
  variables_versions: [
    "variablesVersion",
    "formulaVersion",
    "status",
    "updatedAt",
    "updatedBy",
    "changeNotes",
    "variablesSnapshotJson",
  ],
  fuel_prices: [
    "variablesVersion",
    "fuelType",
    "currentAvg",
    "fuelSurchargePct",
    "internalFuelPrice",
    "updatedAt",
    "updatedBy",
  ],
  vehicles: [
    "vehicleId",
    "vehicleName",
    "category",
    "capacityCuFt",
    "maxWeightLb",
    "fuelType",
    "mpg",
    "passengerCapacity",
    "costPerMile",
    "active",
    "variablesVersion",
    "updatedAt",
    "updatedBy",
  ],
  pricing_admin_audit: [
    "auditId",
    "timestamp",
    "action",
    "entityType",
    "entityId",
    "previousSnapshotJson",
    "newSnapshotJson",
    "updatedBy",
    "source",
  ],
  config_exports: [
    "exportId",
    "timestamp",
    "formulaVersion",
    "variablesVersion",
    "exportJson",
  ],
  item_categories: ["category_id", "name", "description", "sort_order", "status", "record_version", "created_at", "updated_at", "updated_by"],
  item_types: ["item_type_id", "category_id", "name", "description", "aliases_json", "status", "record_version", "created_at", "updated_at", "updated_by"],
  item_variants: [
    "item_id", "item_type_id", "variant_code", "size_variant", "market_size_label", "display_name",
    "unpacked_length_in", "unpacked_width_in", "unpacked_height_in", "unpacked_weight_lb",
    "packaging_profile_id", "packaging_factor_override", "packaging_weight_lb_override", "stowability_factor_override",
    "stackable", "irregular_shape", "fragile", "requires_packaging", "disassembly_recommended", "suggested_team_size",
    "source_type", "source_refs_json", "sample_size", "calculation_method", "confidence", "research_notes",
    "last_reviewed_at", "reviewed_by", "status", "record_version", "created_at", "updated_at", "updated_by",
    "access_risk", "access_check_required",
  ],
  packaging_profiles: [
    "packaging_profile_id", "name", "description", "default_packaging_factor", "minimum_packaging_factor",
    "default_stowability_factor", "default_packaging_weight_lb", "status", "record_version", "created_at", "updated_at", "updated_by",
  ],
  item_catalog_audit: [
    "audit_id", "timestamp", "action", "entity_type", "entity_id", "expected_version", "resulting_version",
    "previous_snapshot_json", "new_snapshot_json", "updated_by", "source", "request_id",
  ],
  vendor_categories: ["category_id","name","kind","description","status","record_version","created_at","updated_at","updated_by"],
  vendor_catalog_items: ["item_id","kind","category_id","name","aliases_json","description","status","review_status","record_version","created_at","updated_at","updated_by","archived_at"],
  vendors: ["vendor_id","name","status","regions_json","website","email","phone","address","notes","review_status","record_version","created_at","updated_at","updated_by","archived_at"],
  vendor_offerings: ["offering_id","item_id","vendor_id","preferred","price","currency","unit","terms","region","url","verified_at","status","review_status","source_comment","record_version","created_at","updated_at","updated_by","archived_at"],
  vendor_contacts: ["contact_id","vendor_id","name","role","email","phone","status","record_version","created_at","updated_at","updated_by","archived_at"],
  purchasing_lists: ["list_id","name","description","item_ids_json","status","record_version","created_at","updated_at","updated_by","archived_at"],
  vendor_directory_audit: ["audit_id","timestamp","action","entity_type","entity_id","previous_snapshot_json","new_snapshot_json","updated_by","source","request_id"],
  vendor_migration_lineage: ["source_ref","row_kind","raw_text","item_id","offering_ids_json","decision","preserved","import_version","imported_at"],
  vendor_directory_snapshots: ["snapshot_id","created_at","directory_version","sheet_names_json","counts_json","status","created_by"],
};

function doGet(e) {
  if (e && e.parameter && e.parameter.action === "get_vendors_directory") {
    try {
      verifyItemCatalogGateway_(e.parameter.gateway_token);
      return pricingAdminJson_(readVendorsDirectory_(e.parameter.include_archived === "true" && e.parameter.admin_mode === "true"));
    } catch (error) {
      return pricingAdminJson_({ success:false, code:"VENDORS_DIRECTORY_READ_FAILED", error:error.message || String(error) });
    }
  }
  if (e && e.parameter && e.parameter.action === "get_item_catalog") {
    try {
      verifyItemCatalogGateway_(e.parameter.gateway_token);
      return pricingAdminJson_(readItemCatalog_(e.parameter.include_inactive === "true" && e.parameter.admin_mode === "true"));
    } catch (error) {
      return pricingAdminJson_({ success: false, code: "ITEM_CATALOG_READ_FAILED", error: error.message || String(error) });
    }
  }
  return pricingAdminJson_({
    success: true,
    app: "SmartQuote Pricing Admin Storage",
    writesEnabled: pricingAdminTestWritesEnabled_(),
    sheets: Object.values(PRICING_ADMIN_SHEETS),
  });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const action = data.action;
    const payload = data.payload;

    if (isVendorsDirectoryAction_(action)) {
      verifyItemCatalogGateway_(data.gateway_token);
      if (data.admin_mode !== true) throw new Error("Administration mode is required.");
      ensurePricingAdminWorkbook_();
      return pricingAdminJson_(mutateVendorsDirectory_(action, data.entity, payload || {}, data));
    }

    if (isItemCatalogAction_(action)) {
      verifyItemCatalogGateway_(data.gateway_token);
      if (data.admin_mode !== true) throw new Error("Administration mode is required.");
      ensurePricingAdminWorkbook_();
      return pricingAdminJson_(mutateItemCatalog_(action, payload || {}, data));
    }

    if (!pricingAdminTestWritesEnabled_()) throw new Error("Test integration writes are disabled.");

    ensurePricingAdminWorkbook_();

    if (action === "save_variables_version") {
      appendVariablesVersion_(payload);
    } else if (action === "save_fuel_prices") {
      appendFuelPrices_(payload);
    } else if (action === "save_vehicles") {
      appendVehicles_(payload);
    } else if (action === "append_audit") {
      appendAudit_(payload);
    } else if (action === "save_config_export") {
      appendConfigExport_(payload);
    } else {
      throw new Error("Unsupported pricing admin action: " + action);
    }

    return pricingAdminJson_({ success: true, action });
  } catch (error) {
    return pricingAdminJson_({
      success: false,
      error: error.message || String(error),
    });
  }
}

function isVendorsDirectoryAction_(action) { return ["save_record","archive_record","restore_record","set_preferred_offering","import_vendors_directory","rollback_vendors_directory_import"].indexOf(action) >= 0; }

function vendorsDirectoryVersion_() { return PropertiesService.getScriptProperties().getProperty("VENDORS_DIRECTORY_VERSION") || "vendors-empty-v1"; }

function parseDirectoryRecord_(record) {
  const next=Object.assign({},record);
  [["aliases_json","aliases"],["regions_json","regions"],["item_ids_json","item_ids"]].forEach(function(pair){if(next[pair[0]]===undefined)return;try{next[pair[1]]=JSON.parse(next[pair[0]]||"[]");}catch(error){next[pair[1]]=[];}});
  if(next.preferred!==undefined) next.preferred=next.preferred===true||String(next.preferred).toLowerCase()==="true";
  return next;
}

function readVendorsDirectory_(includeArchived) {
  const read=function(name){return readSheetObjects_(name).map(parseDirectoryRecord_).filter(function(record){return includeArchived || !record.archived_at;});};
  return {success:true,schema_version:1,directory_version:vendorsDirectoryVersion_(),categories:read("vendor_categories"),catalog_items:read("vendor_catalog_items"),vendors:read("vendors"),offerings:read("vendor_offerings"),contacts:read("vendor_contacts"),lists:read("purchasing_lists")};
}

function vendorEntityConfig_(entity) {
  return {categories:["vendor_categories","category_id","vcat"],products:["vendor_catalog_items","item_id","prd"],services:["vendor_catalog_items","item_id","svc"],catalog_items:["vendor_catalog_items","item_id","item"],vendors:["vendors","vendor_id","vnd"],offerings:["vendor_offerings","offering_id","off"],contacts:["vendor_contacts","contact_id","con"],lists:["purchasing_lists","list_id","lst"]}[entity];
}

function mutateVendorsDirectory_(action,entity,payload,request) {
  if(action==="import_vendors_directory") return importVendorsDirectory_(payload,request);
  if(action==="rollback_vendors_directory_import") return rollbackVendorsDirectoryImport_(payload,request);
  const config=vendorEntityConfig_(entity);if(!config)throw new Error("Unsupported directory entity: "+entity);
  const currentVersion=vendorsDirectoryVersion_();if(request.expected_directory_version!==currentVersion) return {success:false,conflict:true,code:"VERSION_CONFLICT",current_directory_version:currentVersion};
  const sheetName=config[0],idField=config[1],prefix=config[2],records=readSheetObjects_(sheetName),now=new Date().toISOString();
  let index=records.findIndex(function(record){return String(record[idField])===String(payload[idField]||request.entity_id||"");});
  const previous=index>=0?records[index]:null;let next=Object.assign({},previous||{},payload);
  if(action==="archive_record") next.archived_at=now;
  if(action==="restore_record") next.archived_at="";
  if(action==="save_record"&&!next[idField]) next[idField]=prefix+"_"+Utilities.getUuid().replace(/-/g,"").slice(0,16);
  if(!next.name&&entity!=="offerings") throw new Error("name is required.");
  if(entity==="products") next.kind="Product";if(entity==="services") next.kind="Service";
  next.record_version=Number(previous&&previous.record_version||0)+1;next.created_at=previous&&previous.created_at||now;next.updated_at=now;next.updated_by="Administration";
  ["aliases","regions","item_ids"].forEach(function(field){if(next[field]!==undefined)next[field+"_json"]=JSON.stringify(Array.isArray(next[field])?next[field]:String(next[field]).split(",").map(function(x){return x.trim();}).filter(Boolean));});
  writeDirectoryRecord_(sheetName,idField,next);
  if(action==="set_preferred_offering") setPreferredOffering_(next);
  const version="vendors-"+Utilities.formatDate(new Date(),"UTC","yyyyMMddHHmmssSSS")+"-"+Utilities.getUuid().slice(0,8);PropertiesService.getScriptProperties().setProperty("VENDORS_DIRECTORY_VERSION",version);
  appendRow_("vendor_directory_audit",[Utilities.getUuid(),now,action,entity,next[idField],JSON.stringify(previous||{}),JSON.stringify(next),"Administration","vendors-directory-api",request.request_id||""]);
  return {success:true,action:action,entity_id:next[idField],directory_version:version};
}

function writeDirectoryRecord_(sheetName,idField,record){const sheet=getOrCreateSheet_(sheetName),headers=PRICING_ADMIN_HEADERS[sheetName],values=sheet.getDataRange().getValues(),row=values.slice(1).findIndex(function(item){return String(item[headers.indexOf(idField)])===String(record[idField]);});const output=headers.map(function(header){return pricingAdminSheetSafeValue_(record[header]===undefined||record[header]===null?"":record[header]);});if(row<0)sheet.appendRow(output);else sheet.getRange(row+2,1,1,headers.length).setValues([output]);}

function setPreferredOffering_(offering){if(!offering.preferred)return;readSheetObjects_("vendor_offerings").filter(function(item){return item.item_id===offering.item_id&&item.offering_id!==offering.offering_id&&String(item.preferred).toLowerCase()==="true";}).forEach(function(item){item.preferred=false;item.record_version=Number(item.record_version||0)+1;item.updated_at=new Date().toISOString();writeDirectoryRecord_("vendor_offerings","offering_id",item);});}

function vendorDirectoryDataSheets_(){return ["vendor_categories","vendor_catalog_items","vendors","vendor_offerings","vendor_contacts","purchasing_lists","vendor_migration_lineage"];}

function validateVendorImportPayload_(payload){
  const collections={categories:payload.categories,catalog_items:payload.catalog_items,vendors:payload.vendors,offerings:payload.offerings,contacts:payload.contacts,lists:payload.lists,lineage:payload.lineage};
  Object.keys(collections).forEach(function(key){if(!Array.isArray(collections[key]))throw new Error(key+" must be an array.");});
  const expected=payload.expected_counts||{};
  Object.keys(collections).forEach(function(key){if(expected[key]!==undefined&&Number(expected[key])!==collections[key].length)throw new Error(key+" count mismatch.");});
  const ids={};
  [["categories","category_id"],["catalog_items","item_id"],["vendors","vendor_id"],["offerings","offering_id"],["contacts","contact_id"],["lists","list_id"]].forEach(function(pair){
    const seen={};collections[pair[0]].forEach(function(record){const id=String(record[pair[1]]||"");if(!id)throw new Error(pair[1]+" is required.");if(seen[id]||ids[id])throw new Error("Duplicate stable ID: "+id);seen[id]=true;ids[id]=true;});
  });
  const categoryIds={};collections.categories.forEach(function(record){categoryIds[record.category_id]=true;});
  const itemIds={};collections.catalog_items.forEach(function(record){if(!categoryIds[record.category_id])throw new Error("Orphan item category: "+record.item_id);itemIds[record.item_id]=true;});
  const vendorIds={};collections.vendors.forEach(function(record){vendorIds[record.vendor_id]=true;});
  collections.offerings.forEach(function(record){if(!itemIds[record.item_id]||!vendorIds[record.vendor_id])throw new Error("Orphan offering: "+record.offering_id);if(record.preferred===true||String(record.preferred).toLowerCase()==="true")throw new Error("Preferred offerings must not be assigned by migration.");});
  collections.contacts.forEach(function(record){if(!vendorIds[record.vendor_id])throw new Error("Orphan contact: "+record.contact_id);});
  collections.lists.forEach(function(record){JSON.parse(record.item_ids_json||"[]").forEach(function(id){if(!itemIds[id])throw new Error("Orphan list item: "+id);});});
  if(collections.lineage.length!==275||collections.lineage.some(function(record){return !(record.source_ref&&String(record.preserved).toLowerCase()!=="false");}))throw new Error("Complete 275-row lineage is required.");
  const publicText=JSON.stringify([collections.categories,collections.catalog_items,collections.vendors,collections.offerings,collections.contacts,collections.lists]).toLowerCase();
  if(publicText.indexOf("venmo")>=0||publicText.indexOf("paypal")>=0)throw new Error("Payment references are prohibited in public directory fields.");
  const newVehicle=collections.lists.filter(function(record){return record.list_id==="lst_new_vehicle";});
  if(newVehicle.length!==1||JSON.parse(newVehicle[0].item_ids_json||"[]").length!==10)throw new Error("For new vehicle must contain exactly 10 items.");
  const eld=collections.catalog_items.filter(function(record){return String(record.name).trim().toLowerCase()==="eld";});
  if(eld.length!==1||JSON.parse(newVehicle[0].item_ids_json||"[]").indexOf(eld[0].item_id)<0)throw new Error("One ELD item linked to For new vehicle is required.");
}

function createVendorDirectorySnapshot_(snapshotId){
  const workbook=SpreadsheetApp.getActiveSpreadsheet(),names=[];
  vendorDirectoryDataSheets_().forEach(function(sheetName){
    const source=getOrCreateSheet_(sheetName),copyName=("vds_"+snapshotId+"_"+sheetName).slice(0,99);
    const existing=workbook.getSheetByName(copyName);if(existing)workbook.deleteSheet(existing);
    source.copyTo(workbook).setName(copyName).hideSheet();names.push(copyName);
  });
  return names;
}

function importVendorsDirectory_(payload,request){
  validateVendorImportPayload_(payload);
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    const currentVersion=vendorsDirectoryVersion_();
    if(request.expected_directory_version!==currentVersion)return {success:false,conflict:true,code:"VERSION_CONFLICT",current_directory_version:currentVersion};
    const snapshotId="vendors-preimport-"+Utilities.formatDate(new Date(),"UTC","yyyyMMddHHmmss")+"-"+Utilities.getUuid().slice(0,8);
    const snapshots={};vendorDirectoryDataSheets_().forEach(function(name){snapshots[name]=getOrCreateSheet_(name).getDataRange().getValues();});
    const copyNames=createVendorDirectorySnapshot_(snapshotId),now=new Date().toISOString();
    try{
      replaceSheetObjects_("vendor_categories",payload.categories);
      replaceSheetObjects_("vendor_catalog_items",payload.catalog_items);
      replaceSheetObjects_("vendors",payload.vendors);
      replaceSheetObjects_("vendor_offerings",payload.offerings);
      replaceSheetObjects_("vendor_contacts",payload.contacts);
      replaceSheetObjects_("purchasing_lists",payload.lists);
      replaceSheetObjects_("vendor_migration_lineage",payload.lineage);
      validateVendorImportPayload_({categories:readSheetObjects_("vendor_categories"),catalog_items:readSheetObjects_("vendor_catalog_items"),vendors:readSheetObjects_("vendors"),offerings:readSheetObjects_("vendor_offerings"),contacts:readSheetObjects_("vendor_contacts"),lists:readSheetObjects_("purchasing_lists"),lineage:readSheetObjects_("vendor_migration_lineage"),expected_counts:payload.expected_counts});
      const version="vendors-import-"+Utilities.formatDate(new Date(),"UTC","yyyyMMddHHmmssSSS")+"-"+Utilities.getUuid().slice(0,8);
      PropertiesService.getScriptProperties().setProperty("VENDORS_DIRECTORY_VERSION",version);
      appendRow_("vendor_directory_snapshots",[snapshotId,now,currentVersion,JSON.stringify(copyNames),JSON.stringify(payload.expected_counts||{}),"READY","Administration"]);
      appendRow_("vendor_directory_audit",[Utilities.getUuid(),now,"controlled_import","directory","vendors",JSON.stringify({snapshot_id:snapshotId,directory_version:currentVersion}),JSON.stringify({directory_version:version,counts:payload.expected_counts,mapping_digest:payload.mapping_digest}),"Administration","vendors-directory-migration",request.request_id||""]);
      return {success:true,action:"import_vendors_directory",directory_version:version,snapshot_id:snapshotId,counts:payload.expected_counts,mapping_digest:payload.mapping_digest};
    }catch(error){
      vendorDirectoryDataSheets_().forEach(function(name){restoreSheetValues_(name,snapshots[name]);});
      PropertiesService.getScriptProperties().setProperty("VENDORS_DIRECTORY_VERSION",currentVersion);
      appendRow_("vendor_directory_audit",[Utilities.getUuid(),now,"controlled_import_rolled_back","directory","vendors",JSON.stringify({snapshot_id:snapshotId}),JSON.stringify({error:error.message||String(error)}),"Administration","vendors-directory-migration",request.request_id||""]);
      throw error;
    }
  }finally{lock.releaseLock();}
}

function rollbackVendorsDirectoryImport_(payload,request){
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    if(request.expected_directory_version!==vendorsDirectoryVersion_())return {success:false,conflict:true,code:"VERSION_CONFLICT",current_directory_version:vendorsDirectoryVersion_()};
    const snapshotId=String(payload.snapshot_id||""),metadata=readSheetObjects_("vendor_directory_snapshots").filter(function(row){return row.snapshot_id===snapshotId&&row.status==="READY";})[0];
    if(!metadata)throw new Error("Rollback snapshot is not available.");
    const workbook=SpreadsheetApp.getActiveSpreadsheet(),copyNames=JSON.parse(metadata.sheet_names_json||"[]");
    vendorDirectoryDataSheets_().forEach(function(sheetName,index){const copy=workbook.getSheetByName(copyNames[index]);if(!copy)throw new Error("Snapshot sheet is missing: "+sheetName);restoreSheetValues_(sheetName,copy.getDataRange().getValues());});
    const version="vendors-rollback-"+Utilities.formatDate(new Date(),"UTC","yyyyMMddHHmmssSSS")+"-"+Utilities.getUuid().slice(0,8);PropertiesService.getScriptProperties().setProperty("VENDORS_DIRECTORY_VERSION",version);
    const now=new Date().toISOString();appendRow_("vendor_directory_audit",[Utilities.getUuid(),now,"controlled_import_rollback","directory","vendors",JSON.stringify({snapshot_id:snapshotId}),JSON.stringify({directory_version:version}),"Administration","vendors-directory-migration",request.request_id||""]);
    return {success:true,action:"rollback_vendors_directory_import",directory_version:version,snapshot_id:snapshotId};
  }finally{lock.releaseLock();}
}

function isItemCatalogAction_(action) {
  return ["save_item_category", "save_item_type", "save_item_variant", "duplicate_item_variant", "set_item_catalog_status", "save_packaging_profile", "seed_item_catalog", "extend_item_catalog", "migrate_item_catalog_access_risk", "migrate_item_catalog_market_labels", "migrate_item_catalog_common_items", "repair_item_catalog_market_label_header", "repair_item_catalog_market_label_values"].indexOf(action) >= 0;
}

function verifyItemCatalogGateway_(provided) {
  const expected = PropertiesService.getScriptProperties().getProperty("ITEM_CATALOG_GATEWAY_TOKEN");
  if (!expected || !provided || String(provided) !== String(expected)) throw new Error("Unauthorized Item Catalog request.");
}

function itemCatalogVersion_() {
  return PropertiesService.getScriptProperties().getProperty("ITEM_CATALOG_VERSION") || "catalog-empty-v1";
}

function itemCatalogSchemaVersion_() {
  return Number(PropertiesService.getScriptProperties().getProperty("ITEM_CATALOG_SCHEMA_VERSION") || 1);
}

function readItemCatalog_(includeInactive) {
  const filter = function (records) { return includeInactive ? records : records.filter(function (record) { return record.status === "Active"; }); };
  return {
    success: true,
    schema_version: itemCatalogSchemaVersion_(),
    catalog_version: itemCatalogVersion_(),
    categories: filter(readSheetObjects_("item_categories")),
    item_types: filter(readSheetObjects_("item_types")).map(parseCatalogJsonFields_),
    item_variants: filter(readSheetObjects_("item_variants")).map(parseCatalogJsonFields_),
    packaging_profiles: filter(readSheetObjects_("packaging_profiles")),
  };
}

function readSheetObjects_(sheetName) {
  const sheet = getOrCreateSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  return values.slice(1).filter(function (row) { return row.some(function (cell) { return cell !== ""; }); }).map(function (row) {
    const record = {};
    headers.forEach(function (header, index) { record[header] = row[index]; });
    return record;
  });
}

function parseCatalogJsonFields_(record) {
  const next = Object.assign({}, record);
  [["aliases_json", "aliases"], ["source_refs_json", "source_refs"]].forEach(function (pair) {
    if (next[pair[0]] === undefined) return;
    try { next[pair[1]] = JSON.parse(next[pair[0]] || "[]"); } catch (error) { next[pair[1]] = []; }
    delete next[pair[0]];
  });
  return next;
}

function mutateItemCatalog_(action, payload, request) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const currentCatalogVersion = itemCatalogVersion_();
    if (request.expected_catalog_version !== currentCatalogVersion) {
      appendItemCatalogAudit_("version_conflict_rejected", payload.entity_type || "catalog", payload.item_id || payload.entity_id || "catalog", request.expected_catalog_version, currentCatalogVersion, {}, payload, request.request_id);
      return { success: false, conflict: true, code: "VERSION_CONFLICT", current_catalog_version: currentCatalogVersion };
    }
    if (action === "seed_item_catalog") return seedItemCatalogPayload_(payload, request);
    if (action === "extend_item_catalog") return extendItemCatalogPayload_(payload, request);
    if (action === "migrate_item_catalog_access_risk") return migrateItemCatalogAccessRisk_(payload, request);
    if (action === "migrate_item_catalog_market_labels") return migrateItemCatalogMarketLabels_(payload, request);
    if (action === "migrate_item_catalog_common_items") return migrateItemCatalogCommonItems_(payload, request);
    if (action === "repair_item_catalog_market_label_header") return repairItemCatalogMarketLabelHeader_(payload, request);
    if (action === "repair_item_catalog_market_label_values") return repairItemCatalogMarketLabelValues_(payload, request);
    const config = catalogActionConfig_(action, payload);
    const records = readSheetObjects_(config.sheetName);
    const index = records.findIndex(function (record) { return String(record[config.idField]) === String(config.entityId); });
    const previous = index >= 0 ? records[index] : null;
    const expectedRecordVersion = Number(payload.expected_record_version || 0);
    if (previous && expectedRecordVersion !== Number(previous.record_version || 1)) {
      appendItemCatalogAudit_("version_conflict_rejected", config.entityType, config.entityId, expectedRecordVersion, previous.record_version, previous, payload, request.request_id);
      return { success: false, conflict: true, code: "VERSION_CONFLICT", current_catalog_version: currentCatalogVersion, current_record: parseCatalogJsonFields_(previous) };
    }
    let next = buildCatalogRecord_(config, payload, previous);
    validateCatalogRecord_(config.entityType, next, records, config.entityId);
    upsertSheetObject_(config.sheetName, config.idField, next);
    const nextCatalogVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextCatalogVersion);
    appendItemCatalogAudit_(config.auditAction, config.entityType, config.entityId, previous ? previous.record_version : 0, next.record_version, previous || {}, next, request.request_id);
    return { success: true, action: action, entity_id: config.entityId, record_version: next.record_version, catalog_version: nextCatalogVersion };
  } catch (error) {
    appendItemCatalogAudit_("validation_rejected", payload.entity_type || "unknown", payload.item_id || payload.entity_id || "", payload.expected_record_version || "", "", {}, { error: error.message }, request.request_id);
    return { success: false, code: "VALIDATION_FAILED", error: error.message || String(error) };
  } finally {
    lock.releaseLock();
  }
}

function catalogActionConfig_(action, payload) {
  if (action === "save_item_category") return { sheetName:"item_categories", idField:"category_id", entityType:"category", entityId:payload.category_id, auditAction:payload.expected_record_version ? "category_updated" : "category_created" };
  if (action === "save_item_type") return { sheetName:"item_types", idField:"item_type_id", entityType:"item_type", entityId:payload.item_type_id, auditAction:payload.expected_record_version ? "item_type_updated" : "item_type_created" };
  if (action === "save_packaging_profile") return { sheetName:"packaging_profiles", idField:"packaging_profile_id", entityType:"packaging_profile", entityId:payload.packaging_profile_id, auditAction:payload.expected_record_version ? "packaging_profile_updated" : "packaging_profile_created" };
  if (action === "duplicate_item_variant") return { sheetName:"item_variants", idField:"item_id", entityType:"item_variant", entityId:payload.item_id, auditAction:"item_variant_duplicated" };
  if (action === "set_item_catalog_status") {
    const map = { category:["item_categories","category_id"], item_type:["item_types","item_type_id"], item_variant:["item_variants","item_id"], packaging_profile:["packaging_profiles","packaging_profile_id"] };
    const target = map[payload.entity_type];
    if (!target) throw new Error("Unsupported entity_type.");
    return { sheetName:target[0], idField:target[1], entityType:payload.entity_type, entityId:payload.entity_id, auditAction:payload.status === "Inactive" ? payload.entity_type + "_deactivated" : payload.entity_type + "_reactivated" };
  }
  return { sheetName:"item_variants", idField:"item_id", entityType:"item_variant", entityId:payload.item_id, auditAction:payload.expected_record_version ? "item_variant_updated" : "item_variant_created" };
}

function buildCatalogRecord_(config, payload, previous) {
  const now = new Date().toISOString();
  const clean = Object.assign({}, previous || {}, payload);
  delete clean.expected_record_version;
  delete clean.entity_type;
  delete clean.entity_id;
  if (payload.aliases) clean.aliases_json = JSON.stringify(payload.aliases);
  if (payload.source_refs) clean.source_refs_json = JSON.stringify(payload.source_refs);
  delete clean.aliases;
  delete clean.source_refs;
  clean[config.idField] = config.entityId;
  clean.status = clean.status || "Draft";
  clean.record_version = previous ? Number(previous.record_version || 1) + 1 : 1;
  clean.created_at = previous ? previous.created_at : now;
  clean.updated_at = now;
  clean.updated_by = "Administration";
  return clean;
}

function validateCatalogRecord_(entityType, record, records, entityId) {
  if (!entityId || !/^[a-z][a-z0-9_]{2,127}$/.test(String(entityId))) throw new Error("Stable ID is invalid.");
  if (["Active", "Inactive", "Draft"].indexOf(record.status) < 0) throw new Error("Status is invalid.");
  if (entityType === "category" || entityType === "item_type" || entityType === "packaging_profile") {
    if (["Active", "Inactive"].indexOf(record.status) < 0) throw new Error("Reference status must be Active or Inactive.");
  }
  if (entityType === "item_type") {
    if (!record.category_id || !record.name) throw new Error("category_id and name are required.");
    if (!readSheetObjects_("item_categories").some(function (category) { return String(category.category_id) === String(record.category_id); })) throw new Error("Referenced category does not exist.");
    const aliases = (function () { try { return JSON.parse(record.aliases_json || "[]"); } catch (error) { return []; } })().map(function (alias) { return String(alias).trim().toLowerCase(); }).filter(Boolean);
    const conflict = readSheetObjects_("item_types").find(function (candidate) {
      if (String(candidate.item_type_id) === String(entityId) || candidate.status !== "Active" || record.status !== "Active") return false;
      let candidateAliases = [];
      try { candidateAliases = JSON.parse(candidate.aliases_json || "[]"); } catch (error) {}
      const names = [candidate.name].concat(candidateAliases).map(function (value) { return String(value).trim().toLowerCase(); });
      return aliases.concat([String(record.name).trim().toLowerCase()]).some(function (value) { return names.indexOf(value) >= 0; });
    });
    if (conflict) throw new Error("Active Item Type name or alias conflicts with " + conflict.item_type_id + ".");
  }
  if (entityType === "packaging_profile") {
    if (!record.name) throw new Error("Packaging Profile name is required.");
    const minimum = String(record.name).toLowerCase() === "no packaging" ? 1 : 1.15;
    if (Number(record.minimum_packaging_factor) < minimum || Number(record.default_packaging_factor) < Number(record.minimum_packaging_factor)) throw new Error("Packaging factors are below the allowed minimum.");
    if (Number(record.default_stowability_factor) < 1 || Number(record.default_packaging_weight_lb) < 0) throw new Error("Packaging Profile defaults are invalid.");
  }
  if (entityType !== "item_variant") return;
  if (record.access_risk && ["Low", "Medium", "High"].indexOf(record.access_risk) < 0) throw new Error("access_risk is invalid.");
  if (record.access_check_required && ["Yes", "No"].indexOf(record.access_check_required) < 0) throw new Error("access_check_required is invalid.");
  ["item_type_id", "variant_code", "size_variant", "display_name", "packaging_profile_id", "source_type", "calculation_method", "confidence"].forEach(function (field) { if (!record[field]) throw new Error(field + " is required."); });
  if (itemCatalogSchemaVersion_() >= 3 && record.status === "Active" && !String(record.market_size_label || "").trim()) throw new Error("market_size_label is required for Active variants.");
  if (["XS", "S", "M", "L", "XL"].indexOf(record.size_variant) < 0) throw new Error("size_variant is invalid.");
  ["unpacked_length_in", "unpacked_width_in", "unpacked_height_in", "unpacked_weight_lb"].forEach(function (field) { if (!(Number(record[field]) > 0)) throw new Error(field + " must be greater than zero."); });
  if (!(Number(record.suggested_team_size) > 0) || Number(record.suggested_team_size) % 1 !== 0) throw new Error("suggested_team_size must be a positive integer.");
  if (Number(record.sample_size || 0) < 0) throw new Error("sample_size cannot be negative.");
  const itemType = readSheetObjects_("item_types").find(function (entry) { return String(entry.item_type_id) === String(record.item_type_id); });
  const profile = readSheetObjects_("packaging_profiles").find(function (entry) { return String(entry.packaging_profile_id) === String(record.packaging_profile_id); });
  if (!itemType) throw new Error("Referenced Item Type does not exist.");
  if (!profile) throw new Error("Referenced Packaging Profile does not exist.");
  const controlledMarketSizes = controlledMarketSizesForType_(record.item_type_id);
  if (record.market_size_label && controlledMarketSizes.length && controlledMarketSizes.indexOf(String(record.market_size_label)) < 0) throw new Error("market_size_label is not allowed for this Item Type.");
  validateBrokerMarketSizeLabel_(record.item_type_id, record.market_size_label, record.status);
  const minimumPackagingFactor = String(profile.name).toLowerCase() === "no packaging" ? 1 : Math.max(1.15, Number(profile.minimum_packaging_factor || 1.15));
  const packagingFactor = record.packaging_factor_override === "" || record.packaging_factor_override === null || record.packaging_factor_override === undefined ? Number(profile.default_packaging_factor) : Number(record.packaging_factor_override);
  const stowabilityFactor = record.stowability_factor_override === "" || record.stowability_factor_override === null || record.stowability_factor_override === undefined ? Number(profile.default_stowability_factor) : Number(record.stowability_factor_override);
  const packagingWeight = record.packaging_weight_lb_override === "" || record.packaging_weight_lb_override === null || record.packaging_weight_lb_override === undefined ? Number(profile.default_packaging_weight_lb) : Number(record.packaging_weight_lb_override);
  if (!(packagingFactor >= minimumPackagingFactor)) throw new Error("Packaging Factor is below the profile minimum.");
  if (!(stowabilityFactor >= 1)) throw new Error("Stowability Factor must be at least 1.00.");
  if (!(packagingWeight >= 0)) throw new Error("Packaging Weight cannot be negative.");
  if (record.status === "Active" && (!record.last_reviewed_at || !record.reviewed_by)) throw new Error("Active variants require review date and reviewer.");
  if (record.market_size_label) record.display_name = brokerFacingDisplayName_(itemType, record.market_size_label);
  const duplicate = records.find(function (candidate) {
    return String(candidate.item_id) !== String(entityId) && candidate.status === "Active" && record.status === "Active"
      && String(candidate.item_type_id) === String(record.item_type_id) && String(candidate.size_variant) === String(record.size_variant);
  });
  if (duplicate) throw new Error("Active Item Type + Size Variant must be unique.");
  const duplicateMarketSize = records.find(function (candidate) {
    return String(candidate.item_id) !== String(entityId) && candidate.status === "Active" && record.status === "Active"
      && String(candidate.item_type_id) === String(record.item_type_id)
      && String(candidate.market_size_label || "").trim().toLowerCase() === String(record.market_size_label || "").trim().toLowerCase();
  });
  if (record.market_size_label && duplicateMarketSize) throw new Error("Active Item Type + Market Size must be unique.");
  if (records.some(function (candidate) { return String(candidate.item_id) !== String(entityId) && String(candidate.variant_code).toLowerCase() === String(record.variant_code).toLowerCase(); })) throw new Error("variant_code must be unique.");
}

function brokerFacingDisplayName_(itemType, marketSizeLabel) {
  const label = String(marketSizeLabel || "").trim();
  const typeName = String(itemType && itemType.name || "Item").trim();
  return label ? label + " " + typeName : typeName;
}

function controlledMarketSizesForType_(itemTypeId) {
  return {
    type_bed_frame:["Twin", "Twin XL", "Full", "Queen", "King", "California King", "Oversized King"],
    type_mattress:["Twin", "Twin XL", "Full", "Queen", "King", "California King"],
    type_headboard:["Twin", "Twin XL", "Full", "Queen", "King", "California King", "Oversized King"],
    type_bunk_bed:["Twin", "Twin XL", "Full", "Queen"],
    type_daybed:["Twin", "Twin XL", "Full", "Oversized Twin XL"],
    type_sleeper_sofa:["Queen", "King"],
    type_uhaul_tv_box:["40 in", "70 in", "86 in"],
  }[String(itemTypeId)] || [];
}

function validateBrokerMarketSizeLabel_(itemTypeId, value, status) {
  const label = String(value || "").trim().replace(/\s+/g, " ");
  if (!label) {
    if (status === "Active") throw new Error("market_size_label is required for Active variants.");
    return;
  }
  if (/\b(feet|foot)\b/i.test(label) || /(\d)\s*('|")/.test(label) || /\d+\.\d+/.test(label) || /\d+\s+1\/2/.test(label)) {
    throw new Error("Use whole or half-foot labels such as 5 ft or 5\u00BD ft.");
  }
  const tvSizeTypes = ["type_tv", "type_uhaul_tv_box", "type_home_depot_tv_box", "type_lowes_tv_box"];
  if (/\bin\b/i.test(label) && tvSizeTypes.indexOf(String(itemTypeId)) < 0) throw new Error("Inch labels are reserved for TV and TV Box variants.");
  const allowedNamed = ["Twin", "Twin XL", "Full", "Queen", "King", "California King", "Oversized King", "Oversized Twin XL", "Compact", "Small", "Medium", "Large", "Extra Large", "Oversized", "Standard"];
  const valid = /^[1-9]\d*(?:\u00BD)? ft$/.test(label)
    || /^[1-9]\d* gal$/.test(label)
    || (/^[1-9]\d* in$/.test(label) && tvSizeTypes.indexOf(String(itemTypeId)) >= 0)
    || allowedNamed.indexOf(label) >= 0
    || /^(?:(?:Compact|Small|Medium|Large|Oversized) )?[1-9]\d*-(?:Seat|Section)$/.test(label);
  if (!valid) throw new Error("Use an approved market size, capacity, seat/section count, or a whole/half-foot label.");
}

function upsertSheetObject_(sheetName, idField, record) {
  const sheet = getOrCreateSheet_(sheetName);
  const headers = PRICING_ADMIN_HEADERS[sheetName];
  const values = sheet.getDataRange().getValues();
  assertCanonicalSheetHeaders_(sheetName, values.length ? values[0] : []);
  const idIndex = headers.indexOf(idField);
  let rowIndex = -1;
  for (let row = 1; row < values.length; row += 1) if (String(values[row][idIndex]) === String(record[idField])) { rowIndex = row + 1; break; }
  const output = headers.map(function (header) { return pricingAdminSheetSafeValue_(record[header] === undefined || record[header] === null ? "" : record[header]); });
  if (rowIndex > 0) sheet.getRange(rowIndex, 1, 1, output.length).setValues([output]);
  else sheet.appendRow(output);
}

function appendItemCatalogAudit_(action, entityType, entityId, expectedVersion, resultingVersion, previous, next, requestId) {
  appendRow_("item_catalog_audit", [Utilities.getUuid(), new Date().toISOString(), action, entityType, entityId, expectedVersion, resultingVersion, JSON.stringify(previous || {}), JSON.stringify(next || {}), "Administration", "item-catalog-api", requestId || ""]);
}

function seedItemCatalogPayload_(payload, request) {
  if (readSheetObjects_("item_variants").length) throw new Error("Item Catalog seed can only be applied to an empty catalog.");
  const prepared = prepareItemCatalogSeed_(payload);
  const sheetNames = ["item_categories", "item_types", "item_variants", "packaging_profiles"];
  const snapshots = {};
  sheetNames.forEach(function (sheetName) { snapshots[sheetName] = getOrCreateSheet_(sheetName).getDataRange().getValues(); });
  const nextVersion = payload.catalog_version || "catalog-seed-" + new Date().toISOString();
  const previousSchemaVersion = itemCatalogSchemaVersion_();
  try {
    sheetNames.forEach(function (sheetName) { replaceSheetObjects_(sheetName, prepared[sheetName]); });
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_SCHEMA_VERSION", String(Number(payload.schema_version || 2)));
    appendItemCatalogAudit_("catalog_seed_applied", "catalog", "catalog", request.expected_catalog_version, nextVersion, {}, {
      categories: prepared.item_categories.length,
      item_types: prepared.item_types.length,
      variants: prepared.item_variants.length,
      packaging_profiles: prepared.packaging_profiles.length,
    }, request.request_id);
    return { success:true, action:"seed_item_catalog", catalog_version:nextVersion, variants:prepared.item_variants.length };
  } catch (error) {
    sheetNames.forEach(function (sheetName) { restoreSheetValues_(sheetName, snapshots[sheetName]); });
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_SCHEMA_VERSION", String(previousSchemaVersion));
    throw error;
  }
}

function extendItemCatalogPayload_(payload, request) {
  const existing = {
    item_categories: readSheetObjects_("item_categories"),
    item_types: readSheetObjects_("item_types"),
    item_variants: readSheetObjects_("item_variants"),
    packaging_profiles: readSheetObjects_("packaging_profiles"),
  };
  const extension = prepareItemCatalogExtension_(payload, existing);
  const combined = {
    item_categories: existing.item_categories,
    item_types: existing.item_types.concat(extension.item_types),
    item_variants: existing.item_variants.concat(extension.item_variants),
    packaging_profiles: existing.packaging_profiles,
  };
  validatePreparedItemCatalogSeed_(combined);
  const sheetNames = ["item_types", "item_variants"];
  const snapshots = {};
  sheetNames.forEach(function (sheetName) { snapshots[sheetName] = getOrCreateSheet_(sheetName).getDataRange().getValues(); });
  const nextVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
  try {
    sheetNames.forEach(function (sheetName) { replaceSheetObjects_(sheetName, combined[sheetName]); });
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    appendItemCatalogAudit_("catalog_taxonomy_extended", "catalog", "catalog", request.expected_catalog_version, nextVersion, {}, {
      item_types_added: extension.item_types.length,
      item_variants_added: extension.item_variants.length,
      source: payload.source || "",
    }, request.request_id);
    return { success:true, action:"extend_item_catalog", catalog_version:nextVersion, item_types_added:extension.item_types.length, item_variants_added:extension.item_variants.length };
  } catch (error) {
    sheetNames.forEach(function (sheetName) { restoreSheetValues_(sheetName, snapshots[sheetName]); });
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    throw error;
  }
}

function migrateItemCatalogAccessRisk_(payload, request) {
  if (itemCatalogSchemaVersion_() >= 2) throw new Error("Item Catalog access risk migration is already applied.");
  if (!payload || !Array.isArray(payload.assignments) || !payload.assignments.length) throw new Error("Access risk migration assignments are required.");
  const records = readSheetObjects_("item_variants");
  const recordsById = {};
  records.forEach(function (record) { recordsById[String(record.item_id)] = record; });
  const assignments = {};
  payload.assignments.forEach(function (assignment) {
    const itemId = String(assignment && assignment.item_id || "");
    if (!recordsById[itemId]) throw new Error("Access risk migration item does not exist: " + itemId);
    if (assignments[itemId]) throw new Error("Access risk migration item_id must be unique.");
    if (["Low", "Medium", "High"].indexOf(assignment.access_risk) < 0) throw new Error("Access risk migration level is invalid.");
    if (["Yes", "No"].indexOf(assignment.access_check_required) < 0) throw new Error("Access risk migration check flag is invalid.");
    assignments[itemId] = assignment;
  });
  const now = new Date().toISOString();
  const migrated = records.map(function (record) {
    const assignment = assignments[String(record.item_id)];
    if (!assignment) return record;
    return Object.assign({}, record, {
      access_risk: assignment.access_risk,
      access_check_required: assignment.access_check_required,
      record_version: Number(record.record_version || 1) + 1,
      updated_at: now,
      updated_by: "Administration",
    });
  });
  const sheet = getOrCreateSheet_("item_variants");
  const snapshot = sheet.getDataRange().getValues();
  const previousSchemaVersion = itemCatalogSchemaVersion_();
  const nextVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
  try {
    replaceSheetObjects_("item_variants", migrated);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_SCHEMA_VERSION", "2");
    appendItemCatalogAudit_("catalog_schema_migrated", "catalog", "catalog", request.expected_catalog_version, nextVersion, { schema_version:previousSchemaVersion }, {
      schema_version:2,
      migration:"access_risk_v2",
      assignments_applied:Object.keys(assignments).length,
    }, request.request_id);
    return { success:true, action:"migrate_item_catalog_access_risk", schema_version:2, catalog_version:nextVersion, assignments_applied:Object.keys(assignments).length };
  } catch (error) {
    restoreSheetValues_("item_variants", snapshot);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_SCHEMA_VERSION", String(previousSchemaVersion));
    throw error;
  }
}

function assertCanonicalSheetHeaders_(sheetName, actualHeaders) {
  const expectedHeaders = PRICING_ADMIN_HEADERS[sheetName];
  const normalized = (actualHeaders || []).slice(0, expectedHeaders.length).map(String);
  if (normalized.length !== expectedHeaders.length || normalized.some(function (header, index) { return header !== expectedHeaders[index]; })) {
    throw new Error(sheetName + " header order does not match the current schema. Run the governed schema repair before writing.");
  }
}

function migrateItemCatalogMarketLabels_(payload, request) {
  if (itemCatalogSchemaVersion_() >= 3) throw new Error("Item Catalog market label migration is already applied.");
  if (!payload || !Array.isArray(payload.assignments) || !payload.assignments.length) throw new Error("Market label migration assignments are required.");
  const records = readSheetObjects_("item_variants");
  const types = readSheetObjects_("item_types");
  const recordsById = {}, typesById = {};
  records.forEach(function (record) { recordsById[String(record.item_id)] = record; });
  types.forEach(function (record) { typesById[String(record.item_type_id)] = record; });
  const assignments = {};
  payload.assignments.forEach(function (assignment) {
    const itemId = String(assignment && assignment.item_id || "");
    const marketSizeLabel = String(assignment && assignment.market_size_label || "").trim();
    if (!recordsById[itemId]) throw new Error("Market label migration item does not exist: " + itemId);
    if (assignments[itemId]) throw new Error("Market label migration item_id must be unique.");
    if (recordsById[itemId].status === "Active" && !marketSizeLabel) throw new Error("Active migration item requires market_size_label: " + itemId);
    const allowedMarketSizes = controlledMarketSizesForType_(recordsById[itemId].item_type_id);
    if (marketSizeLabel && allowedMarketSizes.length && allowedMarketSizes.indexOf(marketSizeLabel) < 0) throw new Error("Market label migration value is not allowed for " + itemId);
    assignments[itemId] = { market_size_label:marketSizeLabel };
  });
  records.filter(function (record) { return record.status === "Active"; }).forEach(function (record) {
    if (!assignments[String(record.item_id)]) throw new Error("Market label migration must explicitly classify every Active variant: " + record.item_id);
  });
  const now = new Date().toISOString();
  const migrated = records.map(function (record) {
    const assignment = assignments[String(record.item_id)];
    if (!assignment) return record;
    const itemType = typesById[String(record.item_type_id)];
    if (!itemType) throw new Error("Market label migration Item Type does not exist: " + record.item_type_id);
    return Object.assign({}, record, {
      market_size_label:assignment.market_size_label,
      display_name:assignment.market_size_label ? brokerFacingDisplayName_(itemType, assignment.market_size_label) : record.display_name,
      record_version:Number(record.record_version || 1) + 1,
      updated_at:now,
      updated_by:"Administration",
    });
  });
  const marketKeys = {};
  migrated.filter(function (record) { return record.status === "Active"; }).forEach(function (record) {
    const key = String(record.item_type_id) + "|" + String(record.market_size_label || "").trim().toLowerCase();
    if (marketKeys[key]) throw new Error("Active Item Type + Market Size must be unique.");
    marketKeys[key] = true;
  });
  const sheet = getOrCreateSheet_("item_variants");
  const snapshot = sheet.getDataRange().getValues();
  const previousSchemaVersion = itemCatalogSchemaVersion_();
  const nextVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
  try {
    replaceSheetObjects_("item_variants", migrated);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_SCHEMA_VERSION", "3");
    appendItemCatalogAudit_("catalog_schema_migrated", "catalog", "catalog", request.expected_catalog_version, nextVersion, { schema_version:previousSchemaVersion }, {
      schema_version:3,
      migration:"market_size_label_v3",
      assignments_applied:Object.keys(assignments).length,
      unclassified_inactive:records.filter(function (record) { return record.status === "Inactive" && !assignments[String(record.item_id)]; }).length,
    }, request.request_id);
    return {
      success:true,
      action:"migrate_item_catalog_market_labels",
      schema_version:3,
      catalog_version:nextVersion,
      assignments_applied:Object.keys(assignments).length,
      unclassified_inactive:records.filter(function (record) { return record.status === "Inactive" && !assignments[String(record.item_id)]; }).length,
    };
  } catch (error) {
    restoreSheetValues_("item_variants", snapshot);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_SCHEMA_VERSION", String(previousSchemaVersion));
    throw error;
  }
}

function migrateItemCatalogCommonItems_(payload, request) {
  if (itemCatalogSchemaVersion_() !== 3) throw new Error("Common-items migration requires Item Catalog schema v3.");
  if (!payload || payload.migration_version !== "common-items-2026-07-28-v1") throw new Error("Common-items migration version is invalid.");
  if (!payload.expected_existing || !Array.isArray(payload.item_type_updates) || !Array.isArray(payload.variant_updates) || !payload.additions) throw new Error("Common-items migration payload is incomplete.");
  const categories = readSheetObjects_("item_categories");
  const itemTypes = readSheetObjects_("item_types");
  const itemVariants = readSheetObjects_("item_variants");
  const packagingProfiles = readSheetObjects_("packaging_profiles");
  const expected = payload.expected_existing;
  if (categories.length !== Number(expected.categories) || itemTypes.length !== Number(expected.item_types) || itemVariants.length !== Number(expected.total_variants)) {
    throw new Error("Common-items migration baseline counts do not match the current catalog.");
  }
  const categoriesById = {}, typesById = {}, variantsById = {}, variantUpdatesById = {};
  categories.forEach(function (record) { categoriesById[String(record.category_id)] = record; });
  itemTypes.forEach(function (record) { typesById[String(record.item_type_id)] = record; });
  itemVariants.forEach(function (record) { variantsById[String(record.item_id)] = record; });
  payload.variant_updates.forEach(function (update) {
    const itemId = String(update && update.item_id || "");
    if (!variantsById[itemId] || variantUpdatesById[itemId]) throw new Error("Common-items variant update is missing, duplicated or unknown: " + itemId);
    variantUpdatesById[itemId] = update;
  });
  if (Object.keys(variantUpdatesById).length !== Number(expected.known_variants)) throw new Error("Common-items migration must explicitly update every governed variant.");
  const unclassified = itemVariants.filter(function (record) { return !variantUpdatesById[String(record.item_id)]; });
  if (unclassified.length !== Number(expected.unclassified_inactive) || unclassified.some(function (record) { return record.status !== "Inactive"; })) {
    throw new Error("Only the expected inactive QA records may remain outside the common-items migration.");
  }
  itemVariants.filter(function (record) { return record.status === "Active"; }).forEach(function (record) {
    if (!variantUpdatesById[String(record.item_id)]) throw new Error("Common-items migration must classify every Active variant: " + record.item_id);
  });

  const nextCategories = categories.slice();
  (payload.additions.categories || []).forEach(function (record) {
    const id = String(record && record.category_id || "");
    if (categoriesById[id]) throw new Error("Common-items category already exists: " + id);
    const next = buildCatalogRecord_({ idField:"category_id", entityId:id }, record, null);
    categoriesById[id] = next;
    nextCategories.push(next);
  });

  const typeUpdatesById = {};
  payload.item_type_updates.forEach(function (update) {
    const id = String(update && update.item_type_id || "");
    if (!typesById[id] || typeUpdatesById[id]) throw new Error("Common-items Item Type update is duplicated or unknown: " + id);
    typeUpdatesById[id] = update;
  });
  const nextItemTypes = itemTypes.map(function (record) {
    const update = typeUpdatesById[String(record.item_type_id)];
    return update ? buildCatalogRecord_({ idField:"item_type_id", entityId:record.item_type_id }, update, record) : record;
  });
  (payload.additions.item_types || []).forEach(function (record) {
    const id = String(record && record.item_type_id || "");
    if (typesById[id]) throw new Error("Common-items Item Type already exists: " + id);
    const next = buildCatalogRecord_({ idField:"item_type_id", entityId:id }, record, null);
    typesById[id] = next;
    nextItemTypes.push(next);
  });
  const nextTypesById = {};
  nextItemTypes.forEach(function (record) { nextTypesById[String(record.item_type_id)] = record; });

  const nextItemVariants = itemVariants.map(function (record) {
    const update = variantUpdatesById[String(record.item_id)];
    if (!update) return record;
    const next = buildCatalogRecord_({ idField:"item_id", entityId:record.item_id }, update, record);
    const itemType = nextTypesById[String(next.item_type_id)];
    if (!itemType) throw new Error("Common-items variant Item Type does not exist: " + next.item_type_id);
    validateCommonItemsBrokerLabel_(next);
    next.display_name = brokerFacingDisplayName_(itemType, next.market_size_label);
    return next;
  });
  (payload.additions.item_variants || []).forEach(function (record) {
    const id = String(record && record.item_id || "");
    if (variantsById[id]) throw new Error("Common-items variant already exists: " + id);
    const next = buildCatalogRecord_({ idField:"item_id", entityId:id }, record, null);
    const itemType = nextTypesById[String(next.item_type_id)];
    if (!itemType) throw new Error("Common-items added variant Item Type does not exist: " + next.item_type_id);
    validateCommonItemsBrokerLabel_(next);
    next.display_name = brokerFacingDisplayName_(itemType, next.market_size_label);
    variantsById[id] = next;
    nextItemVariants.push(next);
  });

  validatePreparedItemCatalogSeed_({
    item_categories:nextCategories,
    item_types:nextItemTypes,
    item_variants:nextItemVariants,
    packaging_profiles:packagingProfiles,
  }, true);
  const sheetNames = ["item_categories", "item_types", "item_variants"];
  const snapshots = {};
  sheetNames.forEach(function (sheetName) { snapshots[sheetName] = getOrCreateSheet_(sheetName).getDataRange().getValues(); });
  const nextVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
  try {
    replaceSheetObjects_("item_categories", nextCategories);
    replaceSheetObjects_("item_types", nextItemTypes);
    replaceSheetObjects_("item_variants", nextItemVariants);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    appendItemCatalogAudit_("catalog_common_items_migrated", "catalog", "catalog", request.expected_catalog_version, nextVersion, {
      categories:categories.length,
      item_types:itemTypes.length,
      item_variants:itemVariants.length,
    }, {
      migration:payload.migration_version,
      categories_added:(payload.additions.categories || []).length,
      item_types_added:(payload.additions.item_types || []).length,
      item_variants_added:(payload.additions.item_variants || []).length,
      item_types_updated:payload.item_type_updates.length,
      item_variants_updated:payload.variant_updates.length,
      variants_soft_deactivated:payload.variant_updates.filter(function (update) { return update.status === "Inactive"; }).length,
    }, request.request_id);
    return {
      success:true,
      action:"migrate_item_catalog_common_items",
      schema_version:3,
      catalog_version:nextVersion,
      categories_added:(payload.additions.categories || []).length,
      item_types_added:(payload.additions.item_types || []).length,
      item_variants_added:(payload.additions.item_variants || []).length,
      item_variants_updated:payload.variant_updates.length,
      variants_soft_deactivated:payload.variant_updates.filter(function (update) { return update.status === "Inactive"; }).length,
      preserved_inactive:unclassified.length,
    };
  } catch (error) {
    sheetNames.forEach(function (sheetName) { restoreSheetValues_(sheetName, snapshots[sheetName]); });
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    throw error;
  }
}

function validateCommonItemsBrokerLabel_(record) {
  try {
    validateBrokerMarketSizeLabel_(record.item_type_id, record.market_size_label, record.status);
  } catch (error) {
    throw new Error("Common-items variant " + record.item_id + ": " + error.message);
  }
}

function repairItemCatalogMarketLabelHeader_(payload, request) {
  if (itemCatalogSchemaVersion_() !== 3) throw new Error("Market label header repair requires Item Catalog schema v3.");
  const sheetName = "item_variants";
  const sheet = getOrCreateSheet_(sheetName);
  const expectedHeaders = PRICING_ADMIN_HEADERS[sheetName];
  const values = sheet.getDataRange().getValues();
  if (!values.length) throw new Error("Item Variants sheet is empty.");
  const currentHeaders = values[0].slice(0, expectedHeaders.length).map(String);
  const alreadyCanonical = currentHeaders.every(function (header, index) { return header === expectedHeaders[index]; });
  if (alreadyCanonical) throw new Error("Item Variants header is already canonical; no repair was applied.");
  const sameHeaderSet = currentHeaders.length === expectedHeaders.length && expectedHeaders.every(function (header) {
    return currentHeaders.filter(function (candidate) { return candidate === header; }).length === 1;
  });
  const knownV3AppendLayout = sameHeaderSet
    && currentHeaders[4] === "display_name"
    && currentHeaders[currentHeaders.length - 1] === "market_size_label";
  if (!knownV3AppendLayout) throw new Error("Item Variants header does not match the known schema v3 append-order defect. Repair stopped.");

  const expectedRecords = Number(payload && payload.expected_records);
  const expectedClassified = Number(payload && payload.expected_classified);
  const expectedUnclassifiedInactive = Number(payload && payload.expected_unclassified_inactive);
  if (![expectedRecords, expectedClassified, expectedUnclassifiedInactive].every(function (value) { return Number.isInteger(value) && value >= 0; })) {
    throw new Error("Header repair requires non-negative expected record, classified, and unclassified inactive counts.");
  }

  const previousHeaders = values[0].slice(0, expectedHeaders.length);
  const nextVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
  try {
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    const repaired = readSheetObjects_(sheetName);
    const classified = repaired.filter(function (record) { return String(record.market_size_label || "").trim(); }).length;
    const unclassifiedInactive = repaired.filter(function (record) { return record.status === "Inactive" && !String(record.market_size_label || "").trim(); }).length;
    const invalid = repaired.filter(function (record) {
      return !record.item_id || !record.item_type_id || !record.variant_code || !record.size_variant || !record.display_name
        || ["Draft", "Active", "Inactive"].indexOf(String(record.status)) < 0
        || Number(record.length_in) <= 0 || Number(record.width_in) <= 0 || Number(record.height_in) <= 0
        || (record.status === "Active" && !String(record.market_size_label || "").trim());
    });
    if (repaired.length !== expectedRecords || classified !== expectedClassified || unclassifiedInactive !== expectedUnclassifiedInactive || invalid.length) {
      throw new Error("Repaired Item Variants validation did not match the approved counts or required fields.");
    }
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    appendItemCatalogAudit_("catalog_schema_repaired", "catalog", "catalog", request.expected_catalog_version, nextVersion, {
      schema_version:3,
      header_order:currentHeaders,
    }, {
      schema_version:3,
      header_order:expectedHeaders,
      records:repaired.length,
      classified:classified,
      unclassified_inactive:unclassifiedInactive,
    }, request.request_id);
    return { success:true, action:"repair_item_catalog_market_label_header", schema_version:3, catalog_version:nextVersion, variants:repaired.length, classified:classified, unclassified_inactive:unclassifiedInactive };
  } catch (error) {
    sheet.getRange(1, 1, 1, previousHeaders.length).setValues([previousHeaders]);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    throw error;
  }
}

function repairItemCatalogMarketLabelValues_(payload, request) {
  if (itemCatalogSchemaVersion_() !== 3) throw new Error("Market label value repair requires Item Catalog schema v3.");
  if (!payload || !Array.isArray(payload.assignments) || !payload.assignments.length) throw new Error("Market label repair assignments are required.");
  const expectedReplacements = Number(payload.expected_replacements);
  if (!Number.isInteger(expectedReplacements) || expectedReplacements < 1) throw new Error("A positive expected_replacements count is required.");
  const records = readSheetObjects_("item_variants");
  const types = readSheetObjects_("item_types");
  const recordsById = {}, typesById = {}, assignments = {};
  records.forEach(function (record) { recordsById[String(record.item_id)] = record; });
  types.forEach(function (record) { typesById[String(record.item_type_id)] = record; });
  payload.assignments.forEach(function (assignment) {
    const itemId = String(assignment && assignment.item_id || "");
    const label = String(assignment && assignment.market_size_label || "").trim();
    if (!recordsById[itemId]) throw new Error("Market label repair item does not exist: " + itemId);
    if (assignments[itemId]) throw new Error("Market label repair item_id must be unique.");
    if (!label || label.indexOf("??") >= 0 || label.indexOf("�") >= 0) throw new Error("Market label repair value is invalid: " + itemId);
    assignments[itemId] = label;
  });
  records.filter(function (record) { return record.status === "Active"; }).forEach(function (record) {
    if (!assignments[String(record.item_id)]) throw new Error("Market label repair must classify every Active variant: " + record.item_id);
  });
  const changed = records.filter(function (record) {
    const nextLabel = assignments[String(record.item_id)];
    return nextLabel && nextLabel !== String(record.market_size_label || "");
  });
  if (changed.length !== expectedReplacements) throw new Error("Market label repair replacement count does not match expected_replacements.");
  changed.forEach(function (record) {
    const existingLabel = String(record.market_size_label || "");
    if (existingLabel.indexOf("??") < 0 && existingLabel.indexOf("�") < 0) throw new Error("Market label repair found an unexpected existing value: " + record.item_id);
  });
  const now = new Date().toISOString();
  const repaired = records.map(function (record) {
    const nextLabel = assignments[String(record.item_id)];
    if (!nextLabel || nextLabel === String(record.market_size_label || "")) return record;
    const itemType = typesById[String(record.item_type_id)];
    if (!itemType) throw new Error("Market label repair Item Type does not exist: " + record.item_type_id);
    return Object.assign({}, record, {
      market_size_label:nextLabel,
      display_name:brokerFacingDisplayName_(itemType, nextLabel),
      record_version:Number(record.record_version || 1) + 1,
      updated_at:now,
      updated_by:"Administration",
    });
  });
  if (repaired.some(function (record) {
    const label = String(record.market_size_label || "");
    return label.indexOf("??") >= 0 || label.indexOf("�") >= 0;
  })) throw new Error("Market label repair left corrupted values.");
  const sheet = getOrCreateSheet_("item_variants");
  const snapshot = sheet.getDataRange().getValues();
  const nextVersion = "catalog-" + new Date().toISOString().replace(/[-:.TZ]/g, "") + "-" + Utilities.getUuid().slice(0, 8);
  try {
    replaceSheetObjects_("item_variants", repaired);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", nextVersion);
    appendItemCatalogAudit_("catalog_values_repaired", "catalog", "catalog", request.expected_catalog_version, nextVersion, {}, {
      schema_version:3,
      repair:"market_label_encoding_v3",
      replacements:changed.length,
    }, request.request_id);
    return { success:true, action:"repair_item_catalog_market_label_values", schema_version:3, catalog_version:nextVersion, replacements:changed.length };
  } catch (error) {
    restoreSheetValues_("item_variants", snapshot);
    PropertiesService.getScriptProperties().setProperty("ITEM_CATALOG_VERSION", request.expected_catalog_version);
    throw error;
  }
}

function prepareItemCatalogExtension_(payload, existing) {
  if (!payload || !Array.isArray(payload.item_types) || !payload.item_types.length || !Array.isArray(payload.item_variants) || !payload.item_variants.length) throw new Error("Item Catalog extension requires item_types and item_variants.");
  const existingTypeIds = seedIdMap_(existing.item_types, "item_type_id");
  const existingItemIds = seedIdMap_(existing.item_variants, "item_id");
  const definitions = [
    ["item_types", "item_type_id", "type_", existingTypeIds],
    ["item_variants", "item_id", "item_", existingItemIds],
  ];
  const prepared = {};
  definitions.forEach(function (definition) {
    const seen = {};
    prepared[definition[0]] = payload[definition[0]].map(function (record) {
      const id = record && record[definition[1]];
      const key = String(id || "").toLowerCase();
      if (!id || String(id).indexOf(definition[2]) !== 0 || !/^[a-z][a-z0-9_]{2,127}$/.test(String(id))) throw new Error(definition[1] + " is invalid.");
      if (definition[3][key]) throw new Error(definition[1] + " already exists.");
      if (seen[key]) throw new Error(definition[1] + " must be unique.");
      seen[key] = true;
      return buildCatalogRecord_({ idField:definition[1], entityId:id }, record, null);
    });
  });
  return prepared;
}

function prepareItemCatalogSeed_(payload) {
  if (!payload || typeof payload !== "object") throw new Error("Seed payload is required.");
  const definitions = [
    ["item_categories", "categories", "category_id", "cat_"],
    ["item_types", "item_types", "item_type_id", "type_"],
    ["item_variants", "item_variants", "item_id", "item_"],
    ["packaging_profiles", "packaging_profiles", "packaging_profile_id", "pack_"],
  ];
  const prepared = {};
  definitions.forEach(function (definition) {
    const records = payload[definition[1]];
    if (!Array.isArray(records) || !records.length) throw new Error(definition[1] + " must be a non-empty array.");
    const ids = {};
    prepared[definition[0]] = records.map(function (record) {
      const id = record && record[definition[2]];
      if (!id || String(id).indexOf(definition[3]) !== 0 || !/^[a-z][a-z0-9_]{2,127}$/.test(String(id))) throw new Error(definition[2] + " is invalid.");
      const key = String(id).toLowerCase();
      if (ids[key]) throw new Error(definition[2] + " must be unique.");
      ids[key] = true;
      return buildCatalogRecord_({ idField:definition[2], entityId:id }, record, null);
    });
  });
  validatePreparedItemCatalogSeed_(prepared);
  return prepared;
}

function validatePreparedItemCatalogSeed_(prepared, enforceBrokerNaming) {
  const categoryIds = seedIdMap_(prepared.item_categories, "category_id");
  const typeIds = seedIdMap_(prepared.item_types, "item_type_id");
  const profileIds = seedIdMap_(prepared.packaging_profiles, "packaging_profile_id");
  const profilesById = {}, typesById = {};
  const categoryNames = {}, profileNames = {}, activeTypeTerms = {}, variantCodes = {}, activeTypeSizes = {}, activeTypeMarketSizes = {};

  prepared.item_categories.forEach(function (record) {
    if (!record.name || ["Active", "Inactive"].indexOf(record.status) < 0) throw new Error("Seed category is invalid.");
    seedUniqueValue_(categoryNames, record.name, "Category name");
  });
  prepared.packaging_profiles.forEach(function (record) {
    if (!record.name || ["Active", "Inactive"].indexOf(record.status) < 0) throw new Error("Seed Packaging Profile is invalid.");
    seedUniqueValue_(profileNames, record.name, "Packaging Profile name");
    const minimum = String(record.name).toLowerCase() === "no packaging" ? 1 : 1.15;
    if (Number(record.minimum_packaging_factor) < minimum || Number(record.default_packaging_factor) < Number(record.minimum_packaging_factor) || Number(record.default_stowability_factor) < 1 || Number(record.default_packaging_weight_lb) < 0) throw new Error("Seed Packaging Profile defaults are invalid.");
    profilesById[String(record.packaging_profile_id)] = record;
  });
  prepared.item_types.forEach(function (record) {
    if (!categoryIds[String(record.category_id)] || !record.name || ["Active", "Inactive"].indexOf(record.status) < 0) throw new Error("Seed Item Type is invalid.");
    typesById[String(record.item_type_id)] = record;
    if (record.status !== "Active") return;
    let aliases = [];
    try { aliases = JSON.parse(record.aliases_json || "[]"); } catch (error) { throw new Error("Seed Item Type aliases are invalid JSON."); }
    [record.name].concat(aliases).forEach(function (term) { seedUniqueValue_(activeTypeTerms, term, "Active Item Type name or alias"); });
  });
  prepared.item_variants.forEach(function (record) {
    ["item_type_id", "variant_code", "size_variant", "display_name", "packaging_profile_id", "source_type", "calculation_method", "confidence"].forEach(function (field) { if (!record[field]) throw new Error("Seed " + field + " is required."); });
    if (!typeIds[String(record.item_type_id)] || !profileIds[String(record.packaging_profile_id)]) throw new Error("Seed variant reference does not exist.");
    if (["XS", "S", "M", "L", "XL"].indexOf(record.size_variant) < 0 || ["Active", "Inactive", "Draft"].indexOf(record.status) < 0) throw new Error("Seed variant status or size is invalid.");
    ["unpacked_length_in", "unpacked_width_in", "unpacked_height_in", "unpacked_weight_lb"].forEach(function (field) { if (!(Number(record[field]) > 0)) throw new Error("Seed " + field + " must be greater than zero."); });
    if (!(Number(record.suggested_team_size) > 0) || Number(record.suggested_team_size) % 1 !== 0 || Number(record.sample_size || 0) < 0) throw new Error("Seed team size or sample size is invalid.");
    if (["High", "Medium", "Low"].indexOf(record.confidence) < 0) throw new Error("Seed confidence is invalid.");
    if (record.access_risk && ["Low", "Medium", "High"].indexOf(record.access_risk) < 0) throw new Error("Seed access_risk is invalid.");
    if (record.access_check_required && ["Yes", "No"].indexOf(record.access_check_required) < 0) throw new Error("Seed access_check_required is invalid.");
    if (enforceBrokerNaming) {
      validateBrokerMarketSizeLabel_(record.item_type_id, record.market_size_label, record.status);
      if (record.market_size_label && record.display_name !== brokerFacingDisplayName_(typesById[String(record.item_type_id)], record.market_size_label)) throw new Error("Seed display_name must be derived from Market Size and Item Type.");
    }
    const profile = profilesById[String(record.packaging_profile_id)];
    const minimumPackagingFactor = String(profile.name).toLowerCase() === "no packaging" ? 1 : Math.max(1.15, Number(profile.minimum_packaging_factor || 1.15));
    const packagingFactor = record.packaging_factor_override === "" || record.packaging_factor_override === null || record.packaging_factor_override === undefined ? Number(profile.default_packaging_factor) : Number(record.packaging_factor_override);
    const stowabilityFactor = record.stowability_factor_override === "" || record.stowability_factor_override === null || record.stowability_factor_override === undefined ? Number(profile.default_stowability_factor) : Number(record.stowability_factor_override);
    const packagingWeight = record.packaging_weight_lb_override === "" || record.packaging_weight_lb_override === null || record.packaging_weight_lb_override === undefined ? Number(profile.default_packaging_weight_lb) : Number(record.packaging_weight_lb_override);
    if (!(packagingFactor >= minimumPackagingFactor) || !(stowabilityFactor >= 1) || !(packagingWeight >= 0)) throw new Error("Seed variant packaging values are invalid.");
    seedUniqueValue_(variantCodes, record.variant_code, "variant_code");
    if (record.status === "Active") {
      if (!record.last_reviewed_at || !record.reviewed_by) throw new Error("Active seed variants require review metadata.");
      if (!String(record.market_size_label || "").trim()) throw new Error("Active seed variants require market_size_label.");
      seedUniqueValue_(activeTypeSizes, record.item_type_id + "|" + record.size_variant, "Active Item Type + Size Variant");
      seedUniqueValue_(activeTypeMarketSizes, record.item_type_id + "|" + record.market_size_label, "Active Item Type + Market Size");
    }
  });
}

function seedIdMap_(records, idField) {
  const result = {};
  records.forEach(function (record) { result[String(record[idField])] = true; });
  return result;
}

function seedUniqueValue_(seen, value, label) {
  const key = String(value || "").trim().toLowerCase();
  if (!key) throw new Error(label + " is required.");
  if (seen[key]) throw new Error(label + " must be unique.");
  seen[key] = true;
}

function replaceSheetObjects_(sheetName, records) {
  const sheet = getOrCreateSheet_(sheetName);
  const headers = PRICING_ADMIN_HEADERS[sheetName];
  const rows = records.map(function (record) {
    return headers.map(function (header) { return pricingAdminSheetSafeValue_(record[header] === undefined || record[header] === null ? "" : record[header]); });
  });
  const clearRows = Math.max(sheet.getLastRow() - 1, rows.length);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  if (clearRows > 0) sheet.getRange(2, 1, clearRows, headers.length).clearContent();
  if (rows.length) sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
}

function restoreSheetValues_(sheetName, values) {
  const sheet = getOrCreateSheet_(sheetName);
  sheet.clearContents();
  if (values && values.length) sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
}

function pricingAdminTestWritesEnabled_() {
  const properties = PropertiesService.getScriptProperties();
  return properties.getProperty("SMARTQUOTE_ENVIRONMENT") === "test"
    && properties.getProperty("ENABLE_TEST_PRICING_ADMIN_WRITES") === "true";
}

function appendVariablesVersion_(record) {
  const snapshot = record.variablesSnapshot || {};
  appendRow_("variables_versions", [
    record.variablesVersion || snapshot.variablesVersion || "",
    record.formulaVersion || snapshot.formulaVersion || "",
    record.status || "saved",
    record.updatedAt || new Date().toISOString(),
    record.updatedBy || "",
    record.changeNotes || "",
    JSON.stringify(snapshot),
  ]);
}

function appendFuelPrices_(records) {
  (Array.isArray(records) ? records : []).forEach((record) => {
    appendRow_("fuel_prices", [
      record.variablesVersion || "",
      record.fuelType || "",
      numberOrBlank_(record.currentAvg),
      numberOrBlank_(record.fuelSurchargePct),
      numberOrBlank_(record.internalFuelPrice),
      record.updatedAt || new Date().toISOString(),
      record.updatedBy || "",
    ]);
  });
}

function appendVehicles_(records) {
  (Array.isArray(records) ? records : []).forEach((record) => {
    appendRow_("vehicles", [
      record.vehicleId || record.id || "",
      record.vehicleName || record.name || "",
      record.category || "",
      numberOrBlank_(record.capacityCuFt || record.volume),
      numberOrBlank_(record.maxWeightLb || record.payload),
      record.fuelType || "",
      numberOrBlank_(record.mpg),
      numberOrBlank_(record.passengerCapacity),
      numberOrBlank_(record.costPerMile || record.maintenancePerMile),
      record.active === false ? false : true,
      record.variablesVersion || "",
      record.updatedAt || new Date().toISOString(),
      record.updatedBy || "",
    ]);
  });
}

function appendAudit_(record) {
  appendRow_("pricing_admin_audit", [
    record.auditId || Utilities.getUuid(),
    record.timestamp || new Date().toISOString(),
    record.action || "",
    record.entityType || "",
    record.entityId || "",
    JSON.stringify(record.previousSnapshot || {}),
    JSON.stringify(record.newSnapshot || {}),
    record.updatedBy || "",
    record.source || "frontend",
  ]);
}

function appendConfigExport_(record) {
  appendRow_("config_exports", [
    record.exportId || Utilities.getUuid(),
    record.timestamp || new Date().toISOString(),
    record.formulaVersion || "",
    record.variablesVersion || "",
    JSON.stringify(record.exportJson || record),
  ]);
}

function ensurePricingAdminWorkbook_() {
  Object.values(PRICING_ADMIN_SHEETS).forEach((sheetName) => {
    const sheet = getOrCreateSheet_(sheetName);
    const headers = PRICING_ADMIN_HEADERS[sheetName];
    if (!headers) return;
    const existing = sheet.getRange(1, 1, 1, Math.max(headers.length, sheet.getLastColumn() || 1)).getValues()[0];
    const isEmpty = existing.every((cell) => !cell);
    if (isEmpty) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    } else if (["item_categories", "item_types", "item_variants", "packaging_profiles", "item_catalog_audit"].indexOf(sheetName) >= 0) {
      const currentHeaders = existing.map(String).filter(Boolean);
      const missing = headers.filter(function (header) { return currentHeaders.indexOf(header) < 0; });
      if (missing.length) sheet.getRange(1, currentHeaders.length + 1, 1, missing.length).setValues([missing]);
    }
  });
}

function appendRow_(sheetName, row) {
  getOrCreateSheet_(sheetName).appendRow(row.map(pricingAdminSheetSafeValue_));
}

function pricingAdminSheetSafeValue_(value) {
  if (typeof value !== "string") return value;
  const firstVisible = value.replace(/^[\s\u0000-\u001F\u007F]+/, "").charAt(0);
  return /^[=+\-@]$/.test(firstVisible) ? "'" + value : value;
}

function getOrCreateSheet_(sheetName) {
  const workbook = SpreadsheetApp.getActiveSpreadsheet();
  return workbook.getSheetByName(sheetName) || workbook.insertSheet(sheetName);
}

function numberOrBlank_(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : "";
}

function pricingAdminJson_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
