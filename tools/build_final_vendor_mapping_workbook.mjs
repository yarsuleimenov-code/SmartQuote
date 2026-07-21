import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const [inputPath, outputPath, previewDir] = process.argv.slice(2);
const data = JSON.parse(await fs.readFile(inputPath, "utf8"));
const wb = Workbook.create();
const navy = "#16324F", blue = "#D9EEF7", amber = "#FFF4CE", green = "#E2F0D9", red = "#FCE8E6", border = "#D8E1E8";

function colName(index) {
  let name = "";
  for (let value = index + 1; value; value = Math.floor((value - 1) / 26)) name = String.fromCharCode(65 + ((value - 1) % 26)) + name;
  return name;
}

function addSheet(name, headers, rows, widths) {
  const sheet = wb.worksheets.add(name);
  sheet.showGridLines = false;
  const matrix = [headers, ...rows.map(row => headers.map(header => row[header] ?? ""))];
  const end = colName(headers.length - 1);
  sheet.getRange(`A1:${end}${matrix.length}`).values = matrix;
  sheet.getRange(`A1:${end}1`).format = { fill: navy, font: { bold: true, color: "#FFFFFF" }, wrapText: true, verticalAlignment: "center" };
  if (matrix.length > 1) sheet.getRange(`A2:${end}${matrix.length}`).format = { borders: { insideHorizontal: { style: "thin", color: border } }, verticalAlignment: "top" };
  sheet.getRange(`A1:${end}${matrix.length}`).format.font = { name: "Aptos", size: 10 };
  sheet.getRange(`A1:${end}1`).format.rowHeight = 30;
  sheet.freezePanes.freezeRows(1);
  headers.forEach((_, index) => { sheet.getRange(`${colName(index)}:${colName(index)}`).format.columnWidth = widths[index] || 18; });
  if (matrix.length > 1) sheet.tables.add(`A1:${end}${matrix.length}`, true, `${name.replace(/[^A-Za-z0-9]/g, "")}Table`).style = "TableStyleMedium2";
  return sheet;
}

const summary = wb.worksheets.add("Summary");
summary.showGridLines = false;
summary.getRange("A1:F1").merge();
summary.getRange("A1").values = [["Vendors Migration Mapping — Final Dry Run"]];
summary.getRange("A1:F1").format = { fill: navy, font: { bold: true, color: "#FFFFFF", size: 16 }, verticalAlignment: "center" };
summary.getRange("A3:B3").values = [["Readiness", data.readiness]];
summary.getRange("A3:B3").format = { fill: green, font: { bold: true, color: "#1B5E20" } };
const metrics = [
  ["Mode", data.mode], ["Items", data.summary.items], ["Vendors", data.summary.vendors], ["Contacts", data.summary.contacts],
  ["Offerings", data.summary.offerings], ["Lists", data.summary.lists], ["Lineage rows", data.summary.lineage_rows],
  ["Active items", data.summary.active_items], ["Approved vendors", data.summary.approved_vendors], ["Inactive vendors", data.summary.inactive_vendors],
  ["Active offerings", data.summary.active_offerings], ["Inactive offerings", data.summary.inactive_offerings], ["Excluded records", data.summary.excluded_records],
  ["Merged records", data.summary.merged_records], ["Item merges", data.summary.item_merges],
  ["Vendor name merges", data.summary.vendor_name_merges], ["Corrected questions", data.summary.corrected_questions],
  ["Checks passed", data.summary.checks_passed], ["Checks failed", data.summary.checks_failed],
];
summary.getRange(`A5:B${4 + metrics.length}`).values = metrics;
summary.getRange(`A5:A${4 + metrics.length}`).format.font = { bold: true };
summary.getRange(`A${6 + metrics.length}:F${6 + metrics.length}`).merge();
summary.getRange(`A${6 + metrics.length}`).values = [["Remaining warnings / import conditions"]];
summary.getRange(`A${6 + metrics.length}:F${6 + metrics.length}`).format = { fill: amber, font: { bold: true, color: "#7F6000" } };
data.warnings.forEach((warning, index) => {
  const row = 7 + metrics.length + index;
  summary.getRange(`A${row}:F${row}`).merge();
  summary.getRange(`A${row}`).values = [[`• ${warning}`]];
  summary.getRange(`A${row}:F${row}`).format = { wrapText: true };
});
summary.getRange("A:F").format.columnWidth = 24;
summary.getRange("A1:F40").format.font = { name: "Aptos", size: 10 };

addSheet("Items", ["item_id","kind","name","aliases","status","review_status","source_refs","source_item_ids","notes"], data.items.map(row => ({...row,aliases:row.aliases.join("; "),source_refs:row.source_refs.join("; "),source_item_ids:row.source_item_ids.join("; ")})), [36,12,34,38,14,20,58,54,54]);
addSheet("Vendors", ["vendor_id","name","status","regions","website","address","notes","source_refs","review_status"], data.vendors.map(row => ({...row,regions:row.regions.join("; "),source_refs:row.source_refs.join("; ")})), [38,34,16,18,44,48,58,54,20]);
addSheet("Contacts", ["contact_id","vendor_id","name","role","email","phone","raw_contact","status","source_refs"], data.contacts.map(row => ({...row,source_refs:row.source_refs.join("; ")})), [38,38,30,28,38,24,62,16,50]);
const offeringsSheet = addSheet("Offerings", ["offering_id","item_id","vendor_id","status","preferred","price","currency","unit","region","url","verified_at","terms","source_comment","source_refs","mapping_action","confidence"], data.offerings.map(row => ({...row,source_refs:row.source_refs.join("; ")})), [38,38,38,16,12,14,10,18,18,48,16,38,58,48,18,12]);
offeringsSheet.getRange(`F2:F${data.offerings.length + 1}`).format.numberFormat = "$#,##0.00";
addSheet("Lists", ["list_id","name","status","description","item_ids","source_refs"], data.lists.map(row => ({...row,item_ids:row.item_ids.join("; "),source_refs:row.source_refs.join("; ")})), [28,28,14,48,90,30]);
addSheet("Lineage", ["source_ref","row_kind","raw_text","item_id","offering_ids","decision","preserved"], data.lineage.map(row => ({...row,offering_ids:row.offering_ids.join("; ")})), [18,16,80,38,70,30,12]);
const excludedSheet = addSheet("Excluded", ["entity_type","source_ref","value","reason","decision"], data.excluded, [22,22,70,70,16]);
if (data.excluded.length) excludedSheet.getRange(`A2:E${data.excluded.length + 1}`).format.fill = red;
const validationSheet = addSheet("Validation", ["check","status","evidence"], data.checks, [38,14,80]);
if (data.checks.length) validationSheet.getRange(`B2:B${data.checks.length + 1}`).format = { fill: green, font: { bold: true, color: "#1B5E20" } };
addSheet("Warnings", ["warning"], data.warnings.map(warning => ({warning})), [110]);

await fs.mkdir(previewDir, { recursive: true });
for (const sheetName of ["Summary","Items","Vendors","Contacts","Offerings","Lists","Lineage","Excluded","Validation","Warnings"]) {
  const preview = await wb.render({ sheetName, autoCrop: "all", scale: 1, format: "png" });
  await fs.writeFile(`${previewDir}/${sheetName.toLowerCase()}.png`, new Uint8Array(await preview.arrayBuffer()));
}
console.log((await wb.inspect({kind:"workbook,sheet,table",maxChars:10000,tableMaxRows:5,tableMaxCols:8,tableMaxCellChars:90})).ndjson);
console.log((await wb.inspect({kind:"match",searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",options:{useRegex:true,maxResults:100},summary:"final formula error scan"})).ndjson);
const out = await SpreadsheetFile.exportXlsx(wb);
await out.save(outputPath);
console.log(JSON.stringify({outputPath, sheets:10, checks:data.checks.length, failed:data.summary.checks_failed}));
