"""Build a read-only, row-level Vendor List migration review package.

No source workbook or SmartQuote storage is modified. The output is local JSON
for business validation and workbook generation.
"""
from __future__ import annotations

from collections import Counter, defaultdict
from datetime import UTC, date, datetime
from hashlib import sha1
from pathlib import Path
import json
import re
import sys
from urllib.parse import urlparse

import pandas as pd


EMAIL_RE = re.compile(r"(?i)\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b")
URL_RE = re.compile(r"(?i)\b(?:https?://|www\.)[^\s,;]+|\b[A-Z0-9.-]+\.(?:com|net|org|co)\b")
PHONE_RE = re.compile(r"(?<!\d)(?:\+?1[\s().-]*)?(?:\(?\d{3}\)?[\s.-]*)\d{3}[\s.-]*\d{4}(?!\d)")
REGION_RE = re.compile(r"\b(?:PA|NJ|NY|CA|TX|US|USA|UK)\b", re.I)
HEADER_TOKENS = {"name", "service"}
SELLER_MARKETPLACES = {"amazon", "walmart", "home depot", "homedepot", "staples", "harbor freight", "uline"}
ROLE_WORDS = {"manager", "director", "agent", "broker", "account executive", "customer success", "owner"}


def clean(value):
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return ""
    if isinstance(value, (datetime, date)):
        return value.isoformat()[:10]
    return str(value).strip()


def norm(value):
    return re.sub(r"[^a-z0-9]+", " ", clean(value).lower()).strip()


def stable_id(prefix, *parts):
    base = "_".join(filter(None, (norm(part).replace(" ", "_") for part in parts)))[:48].strip("_") or "record"
    digest = sha1("|".join(clean(part) for part in parts).encode("utf-8")).hexdigest()[:8]
    return f"{prefix}_{base}_{digest}"


def header_row(frame):
    for index, row in frame.head(12).iterrows():
        cells = [norm(value) for value in row.tolist()]
        if any(cell in HEADER_TOKENS for cell in cells) and ("contractor" in cells or "brand" in cells):
            return int(index)
    raise ValueError("No supported header row found")


def extract(text, pattern):
    return sorted(set(match.group(0).rstrip(".)") for match in pattern.finditer(text)))


def seller_name(value):
    value = clean(value)
    return value if norm(value) not in {"", "nan"} else ""


def apply_review_decisions(report):
    """Apply only reversible, high-confidence decisions.

    Services remain business-reviewed because their source columns mix companies,
    people, roles, contacts, and subgroup notes. Missing non-service offerings are
    kept inactive or excluded rather than activated.
    """
    item_groups = defaultdict(list)
    for item in report["items"]:
        item_groups[norm(item["proposed_name"])].append(item["item_id"])

    for item in report["items"]:
        duplicate = len(item_groups[norm(item["proposed_name"])]) > 1
        suspicious_url = bool(URL_RE.fullmatch(item["source_name"]))
        if duplicate:
            item.update(decision="Needs review", suggested_action="Merge", confidence="Medium", decision_basis="Same normalized item name appears in more than one source sheet.", requires_business_review=True)
        elif suspicious_url:
            item.update(decision="Needs review", suggested_action="Correct", confidence="High", decision_basis="A URL appears in the item-name column and should be attached to an offering instead.", requires_business_review=True)
        else:
            item.update(decision="Confirm", suggested_action="Confirm", confidence="High", decision_basis="Explicit non-empty item name in the source item column.", requires_business_review=False)

    offering_by_id = {row["offering_id"]: row for row in report["offerings"]}
    for offering in report["offerings"]:
        candidate = norm(offering["vendor_candidate"])
        looks_role = any(word in candidate for word in ROLE_WORDS)
        looks_person = bool(candidate and len(candidate.split()) in {2, 3} and not any(token in candidate for token in {"insurance", "transport", "service", "truck", "bank", "tax", "restoration", "amazon", "walmart", "staples", "company", "moving", "freight"}))
        if offering["source_sheet"] == "Services":
            if looks_role:
                offering.update(decision="Exclude", suggested_action="Exclude", confidence="High", decision_basis="Role/title is not a vendor offering; the source row remains preserved in lineage.", requires_business_review=False)
            else:
                suggested = "Correct" if looks_person else "Confirm"
                basis = "Person-like value requires contact/vendor ownership confirmation." if looks_person else "Services columns are heterogeneous; confirm the vendor and subgroup boundary."
                offering.update(decision="Needs review", suggested_action=suggested, confidence="Medium", decision_basis=basis, requires_business_review=True)
        elif offering["vendor_candidate"] and offering["price_raw"]:
            offering.update(decision="Confirm", suggested_action="Confirm", confidence="High", decision_basis="Seller and price are both present on the source row.", requires_business_review=False)
        elif offering["vendor_candidate"]:
            offering.update(decision="Keep inactive", suggested_action="Keep inactive", confidence="High", decision_basis="Seller exists but price is missing; safe default is inactive until verified.", requires_business_review=False)
        else:
            offering.update(decision="Exclude", suggested_action="Exclude", confidence="High", decision_basis="No vendor is present; preserve the row in lineage but do not create an offering.", requires_business_review=False)

    for vendor in report["vendors"]:
        linked = [offering_by_id[value] for value in vendor["offering_ids"] if value in offering_by_id]
        if linked and all(row["source_sheet"] != "Services" for row in linked):
            vendor.update(decision="Confirm", suggested_action="Confirm", confidence="High", decision_basis="Vendor is the explicit seller for one or more product rows.", requires_business_review=False)
        else:
            suggestions = {row.get("suggested_action") for row in linked}
            if suggestions == {"Exclude"}:
                vendor.update(decision="Exclude", suggested_action="Exclude", confidence="High", decision_basis="All linked rows are roles/titles rather than vendor offerings.", requires_business_review=False)
            else:
                vendor.update(decision="Needs review", suggested_action="Confirm", confidence="Medium", decision_basis="Services source requires confirmation that this value is a company rather than a person, role, or note.", requires_business_review=True)

    for contact in report["contacts"]:
        linked = offering_by_id.get(contact["offering_id"])
        if linked and linked["source_sheet"] != "Services" and linked["vendor_candidate"]:
            contact.update(decision="Confirm", suggested_action="Confirm", confidence="High", decision_basis="Valid contact value is on a product offering row with an explicit seller.", requires_business_review=False)
        else:
            contact.update(decision="Needs review", suggested_action="Correct", confidence="Medium", decision_basis="Contact value is valid, but vendor/contact ownership is not explicit in the Services layout.", requires_business_review=True)

    for saved_list in report["lists"]:
        saved_list.update(decision="Confirm", suggested_action="Confirm", confidence="High", decision_basis="List membership exactly preserves all source rows from For new vehicle.", requires_business_review=False)

    entities = report["items"] + report["offerings"] + report["vendors"] + report["contacts"] + report["lists"]
    report["decision_summary"] = dict(Counter(row["decision"] for row in entities))
    report["summary"]["auto_decisions"] = sum(not row["requires_business_review"] for row in entities)
    report["summary"]["business_review_remaining"] = sum(row["requires_business_review"] for row in entities)


def proposed_vendor_for(sheet, cells):
    if sheet == "Services":
        contractor, contact = cells[1], cells[2]
        contractor_norm = norm(contractor)
        contact_norm = norm(contact)
        contractor_looks_region = bool(REGION_RE.fullmatch(contractor.strip())) or contractor_norm in {"pa", "nj", "ny", "ca", "us", "uk"}
        contact_is_contact_data = bool(EMAIL_RE.search(contact) or PHONE_RE.search(contact) or URL_RE.search(contact))
        if contractor and not contractor_looks_region and contractor_norm not in {"inspection no questions", "sprinter electric"}:
            return contractor
        if contact and not contact_is_contact_data and len(contact.split()) <= 8:
            return contact
        return ""
    return seller_name(cells[2] if len(cells) > 2 else "")


def main(source_path, output_path):
    source = Path(source_path)
    output = Path(output_path)
    book = pd.ExcelFile(source)
    source_rows, items, offerings, contacts = [], {}, [], []
    sheet_stats = {}

    for sheet in book.sheet_names:
        frame = pd.read_excel(source, sheet_name=sheet, header=None)
        header_index = header_row(frame)
        current_item = ""
        current_item_id = ""
        meaningful_blank_first = 0
        fully_blank = 0
        sheet_item_ids = set()
        sheet_offerings = 0
        for zero_index, raw_row in frame.iterrows():
            cells = [clean(value) for value in raw_row.tolist()]
            row_number = int(zero_index) + 1
            raw_text = " | ".join(value for value in cells if value)
            if zero_index < header_index:
                row_kind = "preamble_note" if raw_text else "blank"
            elif zero_index == header_index:
                row_kind = "header"
            elif not raw_text:
                row_kind = "blank"
                fully_blank += 1
            elif cells[0]:
                row_kind = "new_item"
                current_item = cells[0]
                current_item_id = stable_id("svc" if sheet == "Services" else "prd", sheet, current_item)
                sheet_item_ids.add(current_item_id)
                items.setdefault(current_item_id, {
                    "item_id": current_item_id,
                    "kind": "Service" if sheet == "Services" else "Product",
                    "source_sheet": sheet,
                    "source_rows": [],
                    "source_name": current_item,
                    "proposed_name": current_item,
                    "decision": "Needs review",
                    "decision_action": "",
                    "decision_note": "",
                })
            else:
                row_kind = "continuation"
                meaningful_blank_first += 1

            if row_kind in {"new_item", "continuation"} and current_item_id:
                items[current_item_id]["source_rows"].append(row_number)
                proposed_vendor = proposed_vendor_for(sheet, cells)
                text = " ".join(cells)
                emails, phones, urls, regions = extract(text, EMAIL_RE), extract(text, PHONE_RE), extract(text, URL_RE), extract(text, REGION_RE)
                if sheet == "Services":
                    price = ""
                    unit = ""
                    offering_signal = bool(cells[1] or proposed_vendor)
                    comments = " | ".join(filter(None, cells[1:]))
                else:
                    price = cells[4] if len(cells) > 4 else ""
                    unit = cells[6] if len(cells) > 6 else ""
                    offering_signal = bool(proposed_vendor or price)
                    comments = " | ".join(filter(None, cells[3:]))
                offering_id = ""
                if offering_signal:
                    offering_id = stable_id("off", sheet, current_item, row_number, proposed_vendor, price)
                    sheet_offerings += 1
                    reasons = []
                    if not proposed_vendor:
                        reasons.append("Vendor missing or ambiguous")
                    if not price and sheet != "Services":
                        reasons.append("Price missing")
                    if row_kind == "continuation":
                        reasons.append("Inherited item from continuation row")
                    offerings.append({
                        "offering_id": offering_id,
                        "item_id": current_item_id,
                        "vendor_candidate": proposed_vendor,
                        "vendor_id_candidate": stable_id("vnd", proposed_vendor) if proposed_vendor else "",
                        "source_sheet": sheet,
                        "source_row": row_number,
                        "price_raw": price,
                        "currency": "USD" if price else "",
                        "unit_raw": unit,
                        "regions": regions,
                        "urls": urls,
                        "source_comment": comments,
                        "decision": "Needs review",
                        "review_reason": "; ".join(reasons) or "Confirm offering and preferred status",
                        "decision_action": "",
                        "decision_note": "",
                    })
                for email in emails:
                    contacts.append({"contact_id": stable_id("con", sheet, current_item, row_number, email), "item_id": current_item_id, "offering_id": offering_id, "vendor_candidate": proposed_vendor, "source_sheet": sheet, "source_row": row_number, "type": "Email", "value": email, "decision": "Needs review", "decision_action": "", "decision_note": ""})
                for phone in phones:
                    contacts.append({"contact_id": stable_id("con", sheet, current_item, row_number, phone), "item_id": current_item_id, "offering_id": offering_id, "vendor_candidate": proposed_vendor, "source_sheet": sheet, "source_row": row_number, "type": "Phone", "value": phone, "decision": "Needs review", "decision_action": "", "decision_note": ""})
            else:
                proposed_vendor = ""
                offering_id = ""
                emails = phones = urls = regions = []

            source_rows.append({
                "source_sheet": sheet,
                "source_row": row_number,
                "row_kind": row_kind,
                "raw_cells": cells,
                "raw_text": raw_text,
                "inherited_item": current_item if row_kind == "continuation" else "",
                "item_id": current_item_id if row_kind in {"new_item", "continuation"} else "",
                "offering_id": offering_id,
                "vendor_candidate": proposed_vendor,
                "emails": emails,
                "phones": phones,
                "urls": urls,
                "regions": regions,
                "mapped": bool(current_item_id) if row_kind in {"new_item", "continuation"} else row_kind in {"header", "blank", "preamble_note"},
                "decision": "Needs review" if row_kind in {"new_item", "continuation", "preamble_note"} and raw_text else "Not applicable",
                "decision_action": "",
                "decision_note": "",
            })

        sheet_stats[sheet] = {
            "physical_rows": int(len(frame)),
            "header_row": header_index + 1,
            "candidate_items": len(sheet_item_ids),
            "meaningful_continuation_rows": meaningful_blank_first,
            "fully_blank_rows": fully_blank,
            "candidate_offerings": sheet_offerings,
        }

    item_list = list(items.values())
    vendors = {}
    for offering in offerings:
        name = offering["vendor_candidate"]
        if name:
            key = offering["vendor_id_candidate"]
            vendors.setdefault(key, {"vendor_id": key, "source_name": name, "normalized_name": norm(name), "offering_ids": [], "source_refs": [], "decision": "Needs review", "decision_action": "", "decision_note": ""})
            vendors[key]["offering_ids"].append(offering["offering_id"])
            vendors[key]["source_refs"].append(f'{offering["source_sheet"]}!{offering["source_row"]}')

    normalized_groups = defaultdict(list)
    for vendor in vendors.values():
        normalized_groups[vendor["normalized_name"]].append(vendor["vendor_id"])
    duplicate_groups = [group for group in normalized_groups.values() if len(group) > 1]
    orphan_offerings = [row["offering_id"] for row in offerings if row["item_id"] not in items]
    unmapped_meaningful = [row for row in source_rows if row["raw_text"] and row["row_kind"] not in {"header", "preamble_note"} and not row["mapped"]]
    lists = [{"list_id": "lst_new_vehicle", "name": "For new vehicle", "item_ids": [item["item_id"] for item in item_list if item["source_sheet"] == "For new vehicle"], "decision": "Needs review", "decision_action": "", "decision_note": ""}]
    report = {
        "generated_at": datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "source": source.name,
        "mode": "review_only_no_import",
        "summary": {
            "physical_rows": len(source_rows),
            "meaningful_continuation_rows": sum(1 for row in source_rows if row["row_kind"] == "continuation" and row["raw_text"]),
            "fully_blank_rows": sum(1 for row in source_rows if row["row_kind"] == "blank"),
            "candidate_items": len(item_list),
            "candidate_offerings": len(offerings),
            "candidate_vendors": len(vendors),
            "extracted_contacts": len(contacts),
            "unmapped_meaningful_rows": len(unmapped_meaningful),
            "orphan_offerings": len(orphan_offerings),
            "exact_normalized_vendor_duplicate_groups": len(duplicate_groups),
        },
        "sheet_stats": sheet_stats,
        "quality_findings": [],
        "source_rows": source_rows,
        "items": item_list,
        "offerings": offerings,
        "vendors": list(vendors.values()),
        "contacts": contacts,
        "lists": lists,
    }
    apply_review_decisions(report)
    expected = {"candidate_items": 83, "candidate_offerings": 102, "continuation_rows": 228}
    if report["summary"]["candidate_items"] != expected["candidate_items"]:
        report["quality_findings"].append({"severity":"High","finding":"Previous 83-item count is not reproducible with exact header detection.","evidence":f'Current candidate count: {report["summary"]["candidate_items"]}.',"impact":"Import totals and entity identity cannot be approved yet."})
    if report["summary"]["candidate_offerings"] != expected["candidate_offerings"]:
        report["quality_findings"].append({"severity":"High","finding":"Previous 102-offering count is not reproducible with row-level offering signals.","evidence":f'Current candidate count: {report["summary"]["candidate_offerings"]}.',"impact":"Offering grain requires business rules before import."})
    report["quality_findings"].append({"severity":"High","finding":"The previous 228 continuation count included blank-first rows without separating fully blank rows.","evidence":f'{report["summary"]["meaningful_continuation_rows"]} meaningful continuation rows; {report["summary"]["fully_blank_rows"]} blank rows.',"impact":"Continuation validation must exclude blank separators and preamble rows."})
    report["quality_findings"].append({"severity":"High","finding":"Services rows are heterogeneous and cannot be treated as vendors or offerings by position alone.","evidence":"Services!2-7 contains people, job titles, emails, and a company within one item group.","impact":"Vendor, contact, role, and subgroup boundaries require business confirmation before activation."})
    if duplicate_groups:
        report["quality_findings"].append({"severity":"Medium","finding":"Exact normalized vendor duplicates detected.","evidence":f'{len(duplicate_groups)} duplicate groups.',"impact":"Business merge decisions are required."})
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"output":str(output),"summary":report["summary"],"sheet_stats":sheet_stats,"findings":report["quality_findings"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
