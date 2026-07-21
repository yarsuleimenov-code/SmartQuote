import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const [outputPath, previewPath] = process.argv.slice(2);
const wb = Workbook.create();
const headers = {
  vendor_categories: ["category_id","name","kind","description","status","record_version","created_at","updated_at","updated_by"],
  vendor_catalog_items: ["item_id","kind","category_id","name","aliases_json","description","status","review_status","record_version","created_at","updated_at","updated_by","archived_at"],
  vendors: ["vendor_id","name","status","regions_json","website","email","phone","address","notes","review_status","record_version","created_at","updated_at","updated_by","archived_at"],
  vendor_offerings: ["offering_id","item_id","vendor_id","preferred","price","currency","unit","terms","region","url","verified_at","status","review_status","source_comment","record_version","created_at","updated_at","updated_by","archived_at"],
  vendor_contacts: ["contact_id","vendor_id","name","role","email","phone","status","record_version","created_at","updated_at","updated_by","archived_at"],
  purchasing_lists: ["list_id","name","description","item_ids_json","status","record_version","created_at","updated_at","updated_by","archived_at"],
  vendor_migration_lineage: ["source_ref","row_kind","raw_text","item_id","offering_ids_json","decision","preserved","import_version","imported_at"],
  vendor_directory_audit: ["audit_id","timestamp","action","entity_type","entity_id","previous_snapshot_json","new_snapshot_json","updated_by","source","request_id"],
  vendor_directory_snapshots: ["snapshot_id","created_at","directory_version","sheet_names_json","counts_json","status","created_by"],
};

const control = wb.worksheets.add("migration_control");
control.showGridLines = false;
control.getRange("A1:D1").merge();
control.getRange("A1").values = [["SmartQuote Vendors — Preview Import Control"]];
control.getRange("A3:B14").values = [
  ["State", "PRE-DEPLOY SNAPSHOT"], ["Directory version", "vendors-empty-v1"],
  ["Categories", 0], ["Catalog items", 0], ["Vendors", 0], ["Offerings", 0],
  ["Contacts", 0], ["Lists", 0], ["Lineage rows", 0], ["Audit events", 0],
  ["Preferred offerings", 0], ["Inactive vendors activated", 0],
];
control.getRange("A1:D1").format = {fill:"#16324F",font:{bold:true,color:"#FFFFFF",size:14},verticalAlignment:"center"};
control.getRange("A3:A14").format = {fill:"#D9EEF7",font:{bold:true}};
control.getRange("A1:D14").format.font = {name:"Aptos",size:10};
control.getRange("A1:D14").format.borders = {preset:"inside",style:"thin",color:"#D8E1E8"};
control.getRange("A1:D14").format.columnWidth = 26;

for (const [name, columns] of Object.entries(headers)) {
  const sheet = wb.worksheets.add(name);
  sheet.showGridLines = false;
  sheet.getRangeByIndexes(0,0,1,columns.length).values = [columns];
  sheet.getRangeByIndexes(0,0,1,columns.length).format = {fill:"#16324F",font:{bold:true,color:"#FFFFFF",name:"Aptos",size:10},wrapText:true,verticalAlignment:"center"};
  sheet.getRangeByIndexes(0,0,1,columns.length).format.rowHeight = 30;
  sheet.getRangeByIndexes(0,0,1,columns.length).format.columnWidth = 18;
  sheet.freezePanes.freezeRows(1);
}

const inspect = await wb.inspect({kind:"workbook,sheet,table",maxChars:5000,tableMaxRows:4,tableMaxCols:8});
console.log(inspect.ndjson);
const errors = await wb.inspect({kind:"match",searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",options:{useRegex:true,maxResults:50},summary:"formula error scan"});
console.log(errors.ndjson);
const preview = await wb.render({sheetName:"migration_control",range:"A1:D14",scale:1.5,format:"png"});
await fs.writeFile(previewPath,new Uint8Array(await preview.arrayBuffer()));
const output = await SpreadsheetFile.exportXlsx(wb);
await output.save(outputPath);
console.log(JSON.stringify({outputPath,previewPath,sheets:Object.keys(headers).length+1}));
