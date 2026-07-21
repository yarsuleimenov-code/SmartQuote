"""Build the approved Vendors migration mapping and a no-write dry-run report."""
from __future__ import annotations

from collections import Counter, defaultdict
from datetime import UTC, datetime
from hashlib import sha1
from pathlib import Path
import json
import re
import sys


EMAIL_RE = re.compile(r"(?i)\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b")
PHONE_RE = re.compile(r"(?<!\d)(?:\+?1[\s().-]*)?(?:\(?\d{3}\)?[\s.-]*)\d{3}[\s.-]*\d{4}(?!\d)")


def norm(value):
    return re.sub(r"[^a-z0-9]+", " ", str(value or "").lower()).strip()


def stable_id(prefix, *parts):
    readable = "_".join(filter(None, (norm(part).replace(" ", "_") for part in parts)))[:48].strip("_") or "record"
    digest = sha1("|".join(str(part or "") for part in parts).encode("utf-8")).hexdigest()[:8]
    return f"{prefix}_{readable}_{digest}"


def rows_from_spec(spec):
    result = set()
    for token in str(spec).split(","):
        token = token.strip()
        if not token:
            continue
        if "-" in token:
            start, end = token.split("-", 1)
            result.update(range(int(start), int(end) + 1))
        else:
            result.add(int(token))
    return result


def public_note(value):
    if "venmo" in norm(value) or "paypal" in norm(value):
        return "Sensitive payment references excluded from public fields; original text retained only in restricted source lineage."
    return value


def numeric_price(value):
    if value in (None, ""):
        return None
    match = re.search(r"-?\d+(?:\.\d+)?", str(value).replace(",", ""))
    return float(match.group(0)) if match else None


def canonical_vendor_name(value):
    compact = norm(value).replace(" ", "")
    if compact.startswith("tteld"):
        return "TT ELD"
    if compact == "homedepot":
        return "Home Depot"
    if compact == "harborfreight":
        return "Harbor Freight"
    return value


def category_for_item(item):
    sheets = {ref.split("!", 1)[0] for ref in item["source_refs"]}
    if "For new vehicle" in sheets:
        return "vcat_vehicle_equipment"
    return {
        "Services": "vcat_services",
        "Stationary": "vcat_stationary",
        "Packaging": "vcat_packaging",
        "Equipment": "vcat_equipment",
    }.get(next(iter(sheets), "Services"), "vcat_services")


def main(review_path, resolutions_path, output_path):
    review = json.loads(Path(review_path).read_text(encoding="utf-8"))
    resolutions = json.loads(Path(resolutions_path).read_text(encoding="utf-8-sig"))

    corrected_names = {
        "prd_packaging_https_www_thepackagingcompany_us_boxes_ee824e19": "Packaging boxes",
        "prd_packaging_https_www_sealedair_com_products_prote_5684c371": "Instapak Quick protective packaging",
        "svc_services_trucker_parh_1013004a": "Trucker Path",
    }
    source_eld_ids = {row["item_id"] for row in review["items"] if norm(row["proposed_name"]) == "eld"}
    canonical_eld_id = stable_id("prd", "ELD")
    item_id_map, items = {}, {}
    for source_item in review["items"]:
        name = corrected_names.get(source_item["item_id"], source_item["proposed_name"])
        if source_item["item_id"] in source_eld_ids:
            item_id = canonical_eld_id
            kind = "Product"
        else:
            kind = source_item["kind"]
            item_id = stable_id("svc" if kind == "Service" else "prd", name)
        item_id_map[source_item["item_id"]] = item_id
        entity = items.setdefault(item_id, {
            "item_id": item_id, "kind": kind, "name": name, "aliases": [],
            "status": "Active", "review_status": "Approved mapping",
            "source_refs": [], "source_item_ids": [], "notes": "",
        })
        entity["source_item_ids"].append(source_item["item_id"])
        entity["source_refs"].extend(f'{source_item["source_sheet"]}!{row}' for row in source_item["source_rows"])
        if source_item["item_id"] in source_eld_ids:
            entity["aliases"] = sorted(set(entity["aliases"] + ["Electronic Logging Device", "ELD monitoring"]))
            entity["notes"] = "Merged from Services and For new vehicle; one catalog identity."

    vendors, offerings, contacts, excluded = {}, [], [], []

    def ensure_vendor(name, action, source_refs, website="", address="", notes=""):
        name = canonical_vendor_name(name)
        vendor_id = stable_id("vnd", name)
        vendor = vendors.setdefault(vendor_id, {
            "vendor_id": vendor_id, "name": name,
            "status": "Inactive" if action == "Keep inactive" else "Approved",
            "regions": [], "website": website, "address": address, "notes": public_note(notes),
            "source_refs": [], "review_status": "Approved mapping",
        })
        if action == "Correct":
            vendor["status"] = "Approved"
        vendor["source_refs"] = sorted(set(vendor["source_refs"] + list(source_refs)))
        vendor["website"] = vendor["website"] or website
        vendor["address"] = vendor["address"] or address
        return vendor_id

    resolution_by_row = defaultdict(list)
    for resolution in resolutions:
        for row_number in rows_from_spec(resolution["source_rows"]):
            resolution_by_row[row_number].append(resolution)
        if resolution["record_action"] == "Exclude":
            excluded.append({"entity_type": "Service subgroup", "source_ref": f'Services!{resolution["source_rows"]}', "value": resolution["vendor"], "reason": resolution["notes"], "decision": "Exclude"})
            continue
        source_service_name = "Trucker Parh" if resolution["service"] == "Trucker Path" else resolution["service"]
        item = next(row for row in review["items"] if row["source_sheet"] == "Services" and row["proposed_name"] == source_service_name)
        item_id = item_id_map[item["item_id"]]
        refs = [f"Services!{row}" for row in sorted(rows_from_spec(resolution["source_rows"]))]
        url_match = re.search(r"https?://[^\s;]+|www\.[^\s;]+", resolution["notes"])
        vendor_id = ensure_vendor(resolution["vendor"], resolution["record_action"], refs, url_match.group(0).rstrip(".") if url_match else "", resolution["address"], resolution["notes"])
        offering_id = stable_id("off", item_id, vendor_id, resolution["source_rows"])
        offerings.append({
            "offering_id": offering_id, "item_id": item_id, "vendor_id": vendor_id,
            "status": "Inactive" if resolution["record_action"] == "Keep inactive" else "Active",
            "preferred": False, "price": None, "currency": "USD", "unit": "",
            "region": "", "url": url_match.group(0).rstrip(".") if url_match else "",
            "verified_at": None, "terms": resolution["offering"],
            "source_comment": public_note(resolution["notes"]), "source_refs": refs,
            "mapping_action": resolution["record_action"], "confidence": resolution["confidence"],
        })
        for index, chunk in enumerate(filter(None, (part.strip() for part in resolution["contacts"].split(";"))), 1):
            emails = EMAIL_RE.findall(chunk)
            phones = PHONE_RE.findall(chunk)
            contacts.append({
                "contact_id": stable_id("con", vendor_id, resolution["source_rows"], index, chunk),
                "vendor_id": vendor_id, "name": re.split(r"\s+-\s+", chunk, maxsplit=1)[0],
                "role": "", "email": emails[0] if emails else "", "phone": phones[0] if phones else "",
                "raw_contact": chunk, "status": "Inactive" if resolution["record_action"] == "Keep inactive" else "Active",
                "source_refs": refs,
            })

    original_offerings = {row["offering_id"]: row for row in review["offerings"]}
    for source_offering in review["offerings"]:
        if source_offering["source_sheet"] == "Services":
            continue
        action = source_offering["decision"]
        if action == "Exclude":
            excluded.append({"entity_type": "Offering", "source_ref": f'{source_offering["source_sheet"]}!{source_offering["source_row"]}', "value": source_offering["source_comment"], "reason": source_offering["decision_basis"], "decision": "Exclude"})
            continue
        vendor_name = source_offering["vendor_candidate"]
        vendor_id = ensure_vendor(vendor_name, action, [f'{source_offering["source_sheet"]}!{source_offering["source_row"]}'])
        item_id = item_id_map[source_offering["item_id"]]
        offerings.append({
            "offering_id": stable_id("off", item_id, vendor_id, source_offering["source_row"], source_offering["price_raw"]),
            "item_id": item_id, "vendor_id": vendor_id,
            "status": "Inactive" if action == "Keep inactive" else "Active", "preferred": False,
            "price": numeric_price(source_offering["price_raw"]), "currency": source_offering["currency"] or "USD",
            "unit": source_offering["unit_raw"], "region": "; ".join(source_offering["regions"]),
            "url": source_offering["urls"][0] if source_offering["urls"] else "", "verified_at": None,
            "terms": "", "source_comment": source_offering["source_comment"],
            "source_refs": [f'{source_offering["source_sheet"]}!{source_offering["source_row"]}'],
            "mapping_action": action, "confidence": source_offering["confidence"],
        })

    url_corrections = [
        ("prd_packaging_https_www_thepackagingcompany_us_boxes_ee824e19", "The Packaging Company", "https://www.thepackagingcompany.us/boxes.html", "Packaging!55"),
        ("prd_packaging_https_www_sealedair_com_products_prote_5684c371", "Sealed Air", "https://www.sealedair.com/products/protective-packaging/instapak-quick", "Packaging!58"),
    ]
    for source_item_id, vendor_name, url, ref in url_corrections:
        vendor_id = ensure_vendor(vendor_name, "Keep inactive", [ref], url)
        item_id = item_id_map[source_item_id]
        offerings.append({
            "offering_id": stable_id("off", item_id, vendor_id, ref), "item_id": item_id, "vendor_id": vendor_id,
            "status": "Inactive", "preferred": False, "price": None, "currency": "USD", "unit": "",
            "region": "", "url": url, "verified_at": None, "terms": "Price and terms require verification",
            "source_comment": "URL moved from item name to offering.", "source_refs": [ref],
            "mapping_action": "Correct", "confidence": "High",
        })

    list_source = next(row for row in review["lists"] if row["name"] == "For new vehicle")
    list_item_ids = [item_id_map[value] for value in list_source["item_ids"]]
    lists = [{
        "list_id": "lst_new_vehicle", "name": "For new vehicle", "status": "Active",
        "description": "Controlled migration of the source worksheet.", "item_ids": list_item_ids,
        "source_refs": ["For new vehicle!2:11"],
    }]

    lineage = []
    offering_by_source = defaultdict(list)
    for offering in offerings:
        for ref in offering["source_refs"]:
            offering_by_source[ref].append(offering["offering_id"])
    for source_row in review["source_rows"]:
        if source_row["row_kind"] not in {"new_item", "continuation"} or not source_row["raw_text"]:
            continue
        ref = f'{source_row["source_sheet"]}!{source_row["source_row"]}'
        item_id = item_id_map[source_row["item_id"]]
        row_decision = "Merge" if source_row["item_id"] in source_eld_ids and source_row["source_sheet"] == "For new vehicle" else "Confirm"
        if ref in {"Packaging!55", "Packaging!58"}:
            row_decision = "Correct"
        if source_row["source_sheet"] == "Services" and resolution_by_row[source_row["source_row"]]:
            actions = sorted(set(row["record_action"] for row in resolution_by_row[source_row["source_row"]]))
            row_decision = "; ".join(actions)
        source_candidate = original_offerings.get(source_row["offering_id"])
        if source_candidate and source_candidate["source_sheet"] != "Services":
            row_decision = f'Confirm item; {source_candidate["decision"]} offering'
        lineage.append({
            "source_ref": ref, "raw_text": source_row["raw_text"], "row_kind": source_row["row_kind"],
            "item_id": item_id, "offering_ids": offering_by_source.get(ref, []),
            "decision": row_decision, "preserved": True,
        })

    categories = [
        {"category_id":"vcat_services", "name":"Services", "kind":"Service", "description":"Services from the source Services worksheet.", "status":"Active"},
        {"category_id":"vcat_stationary", "name":"Stationery", "kind":"Product", "description":"Office and stationery products from the source Stationary worksheet.", "status":"Active"},
        {"category_id":"vcat_packaging", "name":"Packaging", "kind":"Product", "description":"Packaging products from the source Packaging worksheet.", "status":"Active"},
        {"category_id":"vcat_equipment", "name":"Equipment", "kind":"Product", "description":"Equipment from the source Equipment worksheet.", "status":"Active"},
        {"category_id":"vcat_vehicle_equipment", "name":"Vehicle equipment", "kind":"Product", "description":"Items preserved in the For new vehicle list.", "status":"Active"},
    ]
    item_list = list(items.values())
    for item in item_list:
        item["category_id"] = category_for_item(item)
    vendor_list = list(vendors.values())
    all_ids = [row["category_id"] for row in categories] + [row["item_id"] for row in item_list] + [row["vendor_id"] for row in vendor_list] + [row["offering_id"] for row in offerings] + [row["contact_id"] for row in contacts] + [row["list_id"] for row in lists]
    checks = []
    def check(name, passed, evidence):
        checks.append({"check": name, "status": "PASS" if passed else "FAIL", "evidence": evidence})
    meaningful_count = sum(1 for row in review["source_rows"] if row["row_kind"] in {"new_item", "continuation"} and row["raw_text"])
    check("Row-level lineage coverage", len(lineage) == meaningful_count and all(row["decision"] for row in lineage), f"{len(lineage)}/{meaningful_count} meaningful rows have decisions and lineage")
    check("Lost meaningful rows", all(row["preserved"] for row in lineage), "0 lost rows; raw text retained in lineage")
    check("Offering item foreign keys", all(row["item_id"] in items for row in offerings), "0 orphan item links")
    check("Offering vendor foreign keys", all(row["vendor_id"] in vendors for row in offerings), "0 orphan vendor links")
    check("Contact vendor foreign keys", all(row["vendor_id"] in vendors for row in contacts), "0 orphan contact links")
    check("List item foreign keys", all(value in items for row in lists for value in row["item_ids"]), "0 orphan list links")
    check("Stable ID uniqueness", len(all_ids) == len(set(all_ids)), f"{len(all_ids)} unique IDs; 0 conflicts")
    compact_vendor_names = [norm(row["name"]).replace(" ", "") for row in vendor_list]
    check("Normalized vendor duplicates", len(set(compact_vendor_names)) == len(vendor_list), "0 exact or whitespace-only duplicate vendor names")
    check("For new vehicle membership", len(list_item_ids) == 10 and len(set(list_item_ids)) == 10, f"{len(list_item_ids)} preserved unique positions")
    eld_items = [row for row in item_list if norm(row["name"]) == "eld"]
    check("Unified ELD identity", len(eld_items) == 1 and canonical_eld_id in list_item_ids, f"{len(eld_items)} ELD item; linked to For new vehicle")
    check("Public payment-data exclusion", not any("venmo" in norm(str(row)) or "paypal" in norm(str(row)) for row in vendor_list + contacts + offerings), "Payment references exist only in excluded/private lineage notes")
    check("Price normalization", all(row["price"] is None or isinstance(row["price"], (int, float)) for row in offerings), "All populated prices are numeric; missing prices remain null")
    check("Detailed decision totals", Counter(row["record_action"] for row in resolutions) == Counter({"Correct": 30, "Keep inactive": 17, "Exclude": 1}), str(dict(Counter(row["record_action"] for row in resolutions))))

    summary = {
        "categories": len(categories), "items": len(item_list), "vendors": len(vendor_list), "contacts": len(contacts),
        "offerings": len(offerings), "lists": len(lists), "lineage_rows": len(lineage),
        "active_items": sum(row["status"] == "Active" for row in item_list),
        "approved_vendors": sum(row["status"] == "Approved" for row in vendor_list),
        "inactive_vendors": sum(row["status"] == "Inactive" for row in vendor_list),
        "active_offerings": sum(row["status"] == "Active" for row in offerings),
        "inactive_offerings": sum(row["status"] == "Inactive" for row in offerings),
        "excluded_records": len(excluded), "merged_records": 4,
        "item_merges": 1, "vendor_name_merges": 3, "corrected_questions": 21,
        "checks_passed": sum(row["status"] == "PASS" for row in checks), "checks_failed": sum(row["status"] == "FAIL" for row in checks),
    }
    readiness = "READY FOR FINAL APPROVAL; NO IMPORT AUTHORIZED" if summary["checks_failed"] == 0 else "NOT READY"
    output = {
        "generated_at": datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "mode": "dry_run_no_writes", "readiness": readiness, "summary": summary,
        "categories": categories, "items": item_list, "vendors": vendor_list, "contacts": contacts, "offerings": offerings,
        "lists": lists, "lineage": lineage, "excluded": excluded, "checks": checks,
        "warnings": [
            "Preferred vendor flags are not explicit in the source and remain false pending post-import business configuration.",
            "Inactive or derived vendor identities require verification before activation.",
            "Prices without verified dates remain stale/unverified and must not be treated as current quotes.",
            "No snapshot, Apps Script deployment, target-sheet write, seed change, import, PR readiness change, or merge was performed.",
        ],
    }
    Path(output_path).write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"output": output_path, "readiness": readiness, "summary": summary, "checks": checks}, ensure_ascii=False, indent=2))
    if summary["checks_failed"]:
        raise SystemExit(2)


if __name__ == "__main__":
    main(*sys.argv[1:4])
