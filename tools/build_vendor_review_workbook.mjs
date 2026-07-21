import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const [inputPath, outputPath, previewDir, resolutionsPath] = process.argv.slice(2);
const data = JSON.parse(await fs.readFile(inputPath, "utf8"));
const serviceResolutions = resolutionsPath ? JSON.parse((await fs.readFile(resolutionsPath, "utf8")).replace(/^\uFEFF/, "")) : [];
const wb = Workbook.create();
const actionValues = ["Confirm", "Correct", "Merge", "Keep inactive", "Exclude"];
const blue = "#16324F", paleBlue = "#EAF2F8", amber = "#FFF4CE", green = "#E2F0D9", red = "#FCE8E6", border = "#D8E1E8";

function columnName(index) {
  let name = "";
  for (let value = index + 1; value; value = Math.floor((value - 1) / 26)) name = String.fromCharCode(65 + ((value - 1) % 26)) + name;
  return name;
}

function addSheet(name, headers, rows, widths, decisionColumn = -1) {
  const sheet = wb.worksheets.add(name);
  sheet.showGridLines = false;
  const matrix = [headers, ...rows.map(row => headers.map(header => row[header] ?? ""))];
  const end = columnName(headers.length - 1);
  sheet.getRange(`A1:${end}${matrix.length}`).values = matrix;
  sheet.getRange(`A1:${end}1`).format = { fill: blue, font: { bold: true, color: "#FFFFFF" }, wrapText: true, verticalAlignment: "center" };
  sheet.getRange(`A2:${end}${matrix.length}`).format = { borders: { insideHorizontal: { style: "thin", color: border } }, verticalAlignment: "top" };
  sheet.getRange(`A1:${end}${matrix.length}`).format.font = { name: "Aptos", size: 10 };
  sheet.getRange(`A1:${end}1`).format.rowHeight = 30;
  sheet.freezePanes.freezeRows(1);
  headers.forEach((_, index) => { sheet.getRange(`${columnName(index)}:${columnName(index)}`).format.columnWidth = widths[index] || 16; });
  if (decisionColumn >= 0 && matrix.length > 1) {
    const col = columnName(decisionColumn);
    sheet.getRange(`${col}2:${col}${matrix.length}`).dataValidation = { rule: { type: "list", values: actionValues } };
    sheet.getRange(`${col}2:${col}${matrix.length}`).conditionalFormats.addCustom(`=${col}2=""`, { fill: amber });
    sheet.getRange(`${col}2:${col}${matrix.length}`).conditionalFormats.addCustom(`=${col}2="Confirm"`, { fill: green });
    sheet.getRange(`${col}2:${col}${matrix.length}`).conditionalFormats.addCustom(`=${col}2="Exclude"`, { fill: red });
  }
  sheet.tables.add(`A1:${end}${matrix.length}`, true, `${name.replace(/[^A-Za-z0-9]/g, "")}Table`);
  return sheet;
}

const summary = wb.worksheets.add("Summary");
summary.showGridLines = false;
summary.getRange("A1:H1").merge();
summary.getRange("A1").values = [["Vendor List Migration — Business Validation Pack"]];
summary.getRange("A1:H1").format = { fill: blue, font: { bold: true, color: "#FFFFFF", size: 16 }, rowHeight: 34 };
summary.getRange("A3:B13").values = [
  ["Control", "Result"],
  ["Mode", "Review only — no import"],
  ["Physical source rows", data.summary.physical_rows],
  ["Meaningful continuation rows", data.summary.meaningful_continuation_rows],
  ["Fully blank rows", data.summary.fully_blank_rows],
  ["Candidate items", data.summary.candidate_items],
  ["Candidate offerings (broad signals)", data.summary.candidate_offerings],
  ["Candidate vendors", data.summary.candidate_vendors],
  ["Extracted contacts", data.summary.extracted_contacts],
  ["Auto-decisions applied", data.summary.auto_decisions],
  ["Detailed decisions applied", data.summary.business_review_remaining],
  ["Business questions resolved", 22],
  ["Business questions pending", 0],
  ["Orphan offerings", data.summary.orphan_offerings],
  ["Unmapped meaningful rows", data.summary.unmapped_meaningful_rows],
];
summary.getRange("A3:B3").format = { fill: blue, font: { bold: true, color: "#FFFFFF" } };
summary.getRange("A4:A17").format.font = { bold: true };
summary.getRange("A19:D23").values = [["Severity", "Finding", "Evidence", "Impact"], ...data.quality_findings.map(row => [row.severity, row.finding, row.evidence, row.impact])];
summary.getRange("A19:D19").format = { fill: "#8A1538", font: { bold: true, color: "#FFFFFF" }, wrapText: true };
summary.getRange("A20:D23").format = { wrapText: true, verticalAlignment: "top", borders: { insideHorizontal: { style: "thin", color: border } } };
summary.getRange("A25:H31").values = [
  ["Business gate", "Required decision", "Status", "Owner", "Evidence", "Decision date", "Approved by", "Notes"],
  ["Continuation rules", "Confirm inheritance and subgroup boundaries", "Resolved", "Operations", "Source Lineage", "", "", ""],
  ["Item grain", "Approve candidate items and corrections", "Resolved", "Operations", "Items", "", "", ""],
  ["Offering grain", "Define which rows create offerings", "Resolved", "Operations", "Offerings", "", "", ""],
  ["Vendor merges", "Approve merge / keep-separate decisions", "Resolved", "Operations", "Vendors", "", "", ""],
  ["Contacts and comments", "Confirm extraction and no-loss handling", "Resolved", "Operations", "Contacts / Source Lineage", "", "", ""],
  ["Import authorization", "Explicit approval after dry-run", "Pending final approval", "Product Owner", "Final dry-run report", "", "", ""],
];
summary.getRange("A25:H25").format = { fill: blue, font: { bold: true, color: "#FFFFFF" }, wrapText: true };
summary.getRange("C26:C30").format = { fill: green, font: { bold: true, color: "#1B5E20" } };
summary.getRange("C31").format = { fill: amber, font: { bold: true, color: "#7F6000" } };
summary.getRange("A1:H31").format.font = { name: "Aptos", size: 10 };
summary.getRange("A:A").format.columnWidth = 27; summary.getRange("B:B").format.columnWidth = 42; summary.getRange("C:C").format.columnWidth = 18; summary.getRange("D:H").format.columnWidth = 20;

addSheet("Source Lineage",
  ["source_sheet","source_row","row_kind","raw_text","inherited_item","item_id","offering_id","vendor_candidate","emails","phones","urls","regions","mapped","decision_action","decision_note"],
  data.source_rows.map(row => ({...row, emails:row.emails.join("; "), phones:row.phones.join("; "), urls:row.urls.join("; "), regions:row.regions.join("; ")})),
  [16,10,16,70,28,34,34,28,28,24,42,14,10,20,36], 13);
addSheet("Items", ["item_id","kind","source_sheet","source_rows","source_name","proposed_name","decision_action","decision_note"], data.items.map(row => ({...row,source_rows:row.source_rows.join(", ")})), [38,12,18,24,32,32,20,40], 6);
addSheet("Offerings", ["offering_id","item_id","vendor_candidate","vendor_id_candidate","source_sheet","source_row","price_raw","currency","unit_raw","regions","urls","source_comment","review_reason","decision_action","decision_note"], data.offerings.map(row => ({...row,regions:row.regions.join("; "),urls:row.urls.join("; ")})), [38,38,30,38,16,10,14,10,16,16,42,55,40,20,40], 13);
addSheet("Vendors", ["vendor_id","source_name","normalized_name","offering_ids","source_refs","decision_action","decision_note"], data.vendors.map(row => ({...row,offering_ids:row.offering_ids.join("; "),source_refs:row.source_refs.join("; ")})), [38,32,28,58,36,20,40], 5);
addSheet("Contacts", ["contact_id","item_id","offering_id","vendor_candidate","source_sheet","source_row","type","value","decision_action","decision_note"], data.contacts, [38,38,38,28,16,10,12,34,20,40], 8);
addSheet("Lists", ["list_id","name","item_ids","decision","decision_basis","decision_action","decision_note"], data.lists.map(row => ({...row,item_ids:row.item_ids.join("; ")})), [28,28,70,18,52,20,40], 5);
const reviewRows = [
  ...data.items.map(row => ({entity_type:"Item",entity_id:row.item_id,source_ref:`${row.source_sheet}!${row.source_rows.join(",")}`,current_value:row.proposed_name,...row,decision_action:"",corrected_value:"",merge_target_id:"",decision_note:""})),
  ...data.offerings.map(row => ({entity_type:"Offering",entity_id:row.offering_id,source_ref:`${row.source_sheet}!${row.source_row}`,current_value:`${row.vendor_candidate} | ${row.price_raw} | ${row.unit_raw}`,...row,decision_action:"",corrected_value:"",merge_target_id:"",decision_note:""})),
  ...data.vendors.map(row => ({entity_type:"Vendor",entity_id:row.vendor_id,source_ref:row.source_refs.join("; "),current_value:row.source_name,...row,decision_action:"",corrected_value:"",merge_target_id:"",decision_note:""})),
  ...data.contacts.map(row => ({entity_type:"Contact",entity_id:row.contact_id,source_ref:`${row.source_sheet}!${row.source_row}`,current_value:`${row.type}: ${row.value}`,...row,decision_action:"",corrected_value:"",merge_target_id:"",decision_note:""})),
  ...data.lists.map(row => ({entity_type:"List",entity_id:row.list_id,source_ref:"For new vehicle",current_value:row.name,...row,decision_action:"",corrected_value:"",merge_target_id:"",decision_note:""})),
];
const decisionHeaders = ["entity_type","entity_id","source_ref","current_value","suggested_action","confidence","decision_basis","decision_action","corrected_value","merge_target_id","decision_note"];
addSheet("Pending Review", decisionHeaders, reviewRows.filter(row => row.requires_business_review), [14,38,28,48,18,12,56,20,36,38,44], 7);
addSheet("Auto Decisions", decisionHeaders, reviewRows.filter(row => !row.requires_business_review), [14,38,28,48,18,12,56,20,36,38,44], 7);
const itemById = new Map(data.items.map(row => [row.item_id, row]));
const pendingRows = reviewRows.filter(row => row.requires_business_review);
const serviceGroups = new Map();
for (const row of pendingRows) {
  const itemId = row.item_id || (row.entity_type === "Item" ? row.entity_id : "");
  const item = itemById.get(itemId);
  if (!item || item.source_sheet !== "Services") continue;
  const group = serviceGroups.get(itemId) || {question_id:`Q-${String(serviceGroups.size + 1).padStart(2,"0")}`,scope:item.proposed_name,source_refs:new Set(),record_count:0,recommended_resolution:"Confirm company boundaries; move people/roles to Contacts and keep notes only in lineage.",decision_action:"",decision_note:""};
  group.source_refs.add(row.source_ref); group.record_count += 1; serviceGroups.set(itemId, group);
}
const businessQuestions = [...serviceGroups.values()].map(row => ({...row,source_refs:[...row.source_refs].join("; ")}));
for (const item of data.items.filter(row => row.requires_business_review && row.source_sheet !== "Services")) {
  businessQuestions.push({question_id:`Q-${String(businessQuestions.length + 1).padStart(2,"0")}`,scope:item.proposed_name,source_refs:`${item.source_sheet}!${item.source_rows.join(",")}`,record_count:1,recommended_resolution:item.decision_basis,decision_action:"",decision_note:""});
}
const confirmedQuestionActions = {"Q-20":"Correct","Q-21":"Correct","Q-22":"Merge"};
for (let index = 1; index <= 19; index += 1) confirmedQuestionActions[`Q-${String(index).padStart(2,"0")}`] = "Correct";
for (const question of businessQuestions) {
  if (confirmedQuestionActions[question.question_id]) {
    question.decision_action = confirmedQuestionActions[question.question_id];
    question.decision_note = question.question_id === "Q-22"
      ? "Use one ELD item and retain membership in For new vehicle."
      : (Number(question.question_id.slice(2)) <= 19
        ? "Apply the approved row-level decisions from Detailed Mapping."
        : "Move URL from item name to the related offering.");
  } else {
    question.recommended_resolution = "Correct using the row-level mapping on Detailed Mapping; inactive/unknown subgroups must not be activated.";
  }
}
addSheet("Business Questions", ["question_id","scope","source_refs","record_count","recommended_resolution","decision_action","decision_note"], businessQuestions, [14,32,48,14,70,20,46], 5);
addSheet("Detailed Mapping", ["question_id","service","source_rows","vendor","contacts","offering","address","notes","excluded_values","record_action","confidence"], serviceResolutions, [14,24,16,34,62,38,48,58,58,18,12], 9);

await fs.mkdir(previewDir, { recursive: true });
for (const sheetName of ["Summary","Source Lineage","Items","Offerings","Vendors","Contacts","Lists","Pending Review","Auto Decisions","Business Questions","Detailed Mapping"]) {
  const preview = await wb.render({ sheetName, range: sheetName === "Summary" ? "A1:H31" : undefined, autoCrop: "all", scale: 1, format: "png" });
  await fs.writeFile(`${previewDir}/${sheetName.replace(/\s+/g,"-").toLowerCase()}.png`, new Uint8Array(await preview.arrayBuffer()));
}
const inspection = await wb.inspect({ kind:"workbook,sheet,table", maxChars:8000, tableMaxRows:4, tableMaxCols:8, tableMaxCellChars:80 });
console.log(inspection.ndjson);
const errors = await wb.inspect({ kind:"match", searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options:{useRegex:true,maxResults:100}, summary:"formula error scan" });
console.log(errors.ndjson);
const output = await SpreadsheetFile.exportXlsx(wb);
await output.save(outputPath);
console.log(JSON.stringify({ outputPath, previewDir, sheets:11, reviewRows:reviewRows.length, pending:pendingRows.length, auto:reviewRows.filter(row => !row.requires_business_review).length, businessQuestions:businessQuestions.length, detailedMappings:serviceResolutions.length }));
