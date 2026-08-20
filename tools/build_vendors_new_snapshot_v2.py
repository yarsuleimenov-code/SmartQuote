"""Build the Vendors_new read-only snapshot from a Vendor Directory v2 export.

The input is a local JSON export with a ``sheets`` mapping. The script performs
no network calls and never writes to Google Sheets.
"""
from __future__ import annotations

from collections import defaultdict
import json
from pathlib import Path
import re
import sys


PAYMENT_HANDLE = re.compile(r"\b(?:venmo|paypal)\b", re.IGNORECASE)
STATUS_LABELS = {
    "ACTIVE": "Active",
    "APPROVED": "Approved",
    "BACKUP": "Backup",
    "BLOCKED": "Blocked",
    "DRAFT": "Draft",
    "INACTIVE": "Inactive",
    "ARCHIVED": "Archived",
}


def text(value) -> str:
    return "" if value is None else str(value).strip()


def truthy(value) -> bool:
    return value is True or text(value).lower() in {"true", "yes", "1"}


def status(value, default="Active") -> str:
    return STATUS_LABELS.get(text(value).upper(), text(value).title() or default)


def sanitize_public(value):
    if isinstance(value, dict):
        return {key: sanitize_public(item) for key, item in value.items()}
    if isinstance(value, list):
        return [sanitize_public(item) for item in value]
    if isinstance(value, str) and PAYMENT_HANDLE.search(value):
        parts = [part.strip() for part in value.split("|") if not PAYMENT_HANDLE.search(part)]
        return " | ".join(part for part in parts if part)
    return value


def table(source: dict, name: str) -> list[dict]:
    values = source["sheets"].get(name, [])
    if not values:
        raise RuntimeError(f"Missing sheet export: {name}")
    headers = [text(value) for value in values[0]]
    rows = []
    for values_row in values[1:]:
        row = {header: values_row[index] if index < len(values_row) else "" for index, header in enumerate(headers)}
        if text(values_row[0] if values_row else ""):
            rows.append(row)
    return rows


def governed(row: dict, *, snapshot_at: str, actor="Vendor Directory v2 snapshot") -> dict:
    return {
        **row,
        "record_version": 1,
        "created_at": row.get("created_at") or snapshot_at,
        "updated_at": row.get("updated_at") or snapshot_at,
        "updated_by": actor,
    }


def build(source: dict) -> tuple[dict, dict]:
    snapshot_at = text(source.get("exported_at"))
    if not snapshot_at:
        raise RuntimeError("The export must include exported_at.")

    raw_categories = table(source, "Categories")
    raw_items = table(source, "CatalogItems")
    raw_aliases = table(source, "ItemAliases")
    raw_organizations = table(source, "Organizations")
    raw_contacts = table(source, "Contacts")
    raw_branches = table(source, "Branches")
    raw_offerings = table(source, "Offerings")
    raw_offering_branches = table(source, "OfferingBranches")
    raw_versions = table(source, "OfferingVersions")
    raw_selections = table(source, "Selections")
    raw_reviews = table(source, "DataReview")

    open_reviews = [row for row in raw_reviews if text(row.get("status")).upper() == "OPEN"]
    reviewed_entities = {(text(row.get("entity_type")), text(row.get("entity_id"))) for row in open_reviews}

    aliases_by_item = defaultdict(list)
    for row in raw_aliases:
        if text(row.get("status")).upper() == "ACTIVE":
            aliases_by_item[text(row.get("item_id"))].append(text(row.get("alias")))

    categories = [governed({
        "category_id": text(row["category_id"]),
        "name": text(row["name"]),
        "kind": status(row.get("item_type")),
        "description": text(row.get("notes")),
        "status": status(row.get("status")),
    }, snapshot_at=snapshot_at) for row in raw_categories]

    catalog_items = [governed({
        "item_id": text(row["item_id"]),
        "kind": status(row.get("item_type")),
        "category_id": text(row.get("category_id")),
        "name": text(row.get("name")),
        "aliases": aliases_by_item[text(row["item_id"])],
        "description": text(row.get("description")),
        "for_new_vehicle": truthy(row.get("for_new_vehicle")),
        "status": status(row.get("status")),
        "review_status": "Needs review" if ("CATALOG_ITEM", text(row["item_id"])) in reviewed_entities else "Reviewed",
        "source_note": text(row.get("source_note")),
        "archived_at": text(row.get("updated_at")) if text(row.get("status")).upper() == "ARCHIVED" else "",
        "created_at": text(row.get("created_at")),
        "updated_at": text(row.get("updated_at")),
    }, snapshot_at=snapshot_at) for row in raw_items]

    contact_rows = []
    excluded_payment_contacts = 0
    for row in raw_contacts:
        searchable = " ".join([text(row.get("contact_value")), text(row.get("notes"))])
        if PAYMENT_HANDLE.search(searchable):
            excluded_payment_contacts += 1
            continue
        channel = text(row.get("channel")).upper() or "OTHER"
        value = text(row.get("contact_value"))
        contact_rows.append(governed({
            "contact_id": text(row["contact_id"]),
            "vendor_id": text(row.get("organization_id")),
            "name": text(row.get("contact_name")),
            "role": text(row.get("role")),
            "channel": channel,
            "value": value,
            "email": value if channel == "EMAIL" else "",
            "phone": value if channel == "PHONE" else "",
            "website": value if channel == "WEBSITE" else "",
            "is_primary": truthy(row.get("is_primary")),
            "status": status(row.get("status")),
            "notes": text(row.get("notes")),
            "archived_at": text(row.get("updated_at")) if text(row.get("status")).upper() == "ARCHIVED" else "",
            "created_at": text(row.get("created_at")),
            "updated_at": text(row.get("updated_at")),
        }, snapshot_at=snapshot_at))

    contacts_by_vendor = defaultdict(list)
    for contact in contact_rows:
        contacts_by_vendor[contact["vendor_id"]].append(contact)

    branch_ids = {text(row["branch_id"]) for row in raw_branches if text(row.get("status")).upper() == "ACTIVE"}
    branches_by_offer = defaultdict(list)
    for row in raw_offering_branches:
        branch_id = text(row.get("branch_id"))
        if text(row.get("status")).upper() == "ACTIVE" and branch_id in branch_ids:
            branches_by_offer[text(row.get("offering_id"))].append(branch_id)

    offer_to_org = {text(row["offering_id"]): text(row.get("organization_id")) for row in raw_offerings}
    regions_by_org = defaultdict(set)
    for offering_id, regions in branches_by_offer.items():
        regions_by_org[offer_to_org.get(offering_id, "")].update(regions)

    organizations = []
    for row in raw_organizations:
        organization_id = text(row["organization_id"])
        organization_contacts = sorted(contacts_by_vendor[organization_id], key=lambda contact: not contact["is_primary"])
        website_contact = next((contact["website"] for contact in organization_contacts if contact["website"]), "")
        email_contact = next((contact["email"] for contact in organization_contacts if contact["email"]), "")
        phone_contact = next((contact["phone"] for contact in organization_contacts if contact["phone"]), "")
        organizations.append(governed({
            "vendor_id": organization_id,
            "name": text(row.get("name")),
            "organization_type": text(row.get("organization_type")),
            "status": status(row.get("status")),
            "regions": sorted(regions_by_org[organization_id]),
            "website": text(row.get("website")) or website_contact,
            "email": email_contact,
            "phone": phone_contact,
            "address": "",
            "notes": text(row.get("notes")),
            "source_note": text(row.get("source_note")),
            "review_status": "Needs review" if ("ORGANIZATION", organization_id) in reviewed_entities else "Reviewed",
            "archived_at": text(row.get("updated_at")) if text(row.get("status")).upper() == "ARCHIVED" else "",
            "created_at": text(row.get("created_at")),
            "updated_at": text(row.get("updated_at")),
        }, snapshot_at=snapshot_at))

    versions_by_offer = defaultdict(list)
    for row in raw_versions:
        versions_by_offer[text(row.get("offering_id"))].append(row)
    latest_versions = {
        offering_id: max(rows, key=lambda row: int(row.get("version_no") or 0))
        for offering_id, rows in versions_by_offer.items()
    }

    selected_offers = {
        text(row.get("offering_id"))
        for row in raw_selections
        if text(row.get("status")).upper() == "ACTIVE"
    }

    offerings = []
    for row in raw_offerings:
        offering_id = text(row["offering_id"])
        version = latest_versions.get(offering_id, {})
        price = version.get("price")
        price = None if price == "" or price is None else price
        quote_required = truthy(row.get("quote_required"))
        regions = sorted(set(branches_by_offer[offering_id]))
        tax_value = version.get("tax_included")
        tax_basis = "Included" if tax_value is True else "Excluded" if tax_value is False else "Unknown"
        offerings.append(governed({
            "offering_id": offering_id,
            "item_id": text(row.get("item_id")),
            "vendor_id": text(row.get("organization_id")),
            "offering_type": status(row.get("offering_type")),
            "variant_label": text(row.get("variant_label")),
            "preferred": offering_id in selected_offers,
            "price": price,
            "price_state": "Numeric" if price is not None else "Quote required" if quote_required else "Missing",
            "currency": text(version.get("currency")),
            "price_unit": text(version.get("price_unit")),
            "package_quantity": "",
            "minimum_quantity": version.get("min_quantity") if version.get("min_quantity") != "" else None,
            "delivery_cost": version.get("delivery_cost") if version.get("delivery_cost") != "" else None,
            "shipping_basis": "Unknown",
            "tax_basis": tax_basis,
            "lead_time": text(version.get("lead_time")) or "Unknown",
            "availability": status(version.get("availability"), "Unknown"),
            "terms": text(version.get("terms")),
            "regions": regions,
            "region": regions[0] if len(regions) == 1 else "",
            "source_url": text(version.get("source_url")) or text(row.get("source_url")),
            "verified_at": text(version.get("checked_at")),
            "status": status(row.get("status")),
            "review_status": "Needs review" if ("OFFERING", offering_id) in reviewed_entities else "Reviewed",
            "comment": " · ".join(value for value in [text(row.get("variant_label")), text(row.get("source_note"))] if value),
            "source": f"Vendor Directory v2 · {text(row.get('source_note')) or offering_id}",
            "source_snapshot_at": snapshot_at,
            "archived_at": text(row.get("updated_at")) if text(row.get("status")).upper() == "ARCHIVED" else "",
            "created_at": text(row.get("created_at")),
            "updated_at": text(row.get("updated_at")),
        }, snapshot_at=snapshot_at))

    for_new_vehicle = [row["item_id"] for row in catalog_items if row["for_new_vehicle"] and row["status"] != "Archived"]
    lists = [governed({
        "list_id": "LIST-FOR-NEW-VEHICLE",
        "name": "For new vehicle",
        "description": "Read-only working list generated from the governed for_new_vehicle flag.",
        "item_ids": for_new_vehicle,
        "status": "Active",
        "archived_at": "",
    }, snapshot_at=snapshot_at)]

    data_review = [{
        "review_id": text(row.get("review_id")),
        "entity_type": text(row.get("entity_type")),
        "entity_id": text(row.get("entity_id")),
        "issue_type": text(row.get("issue_type")),
        "issue_description": text(row.get("issue_description")),
        "status": status(row.get("status")),
        "owner": text(row.get("owner")),
        "created_at": text(row.get("created_at")),
    } for row in open_reviews]

    payload = {
        "success": True,
        "schema_version": 2,
        "directory_version": f"vendor-directory-v2-{snapshot_at[:10]}",
        "snapshot_at": snapshot_at,
        "source_name": "Vendor Directory v2",
        "source_mode": "normalized Google Sheets snapshot (read-only)",
        "categories": categories,
        "catalog_items": catalog_items,
        "vendors": organizations,
        "offerings": offerings,
        "contacts": contact_rows,
        "lists": lists,
        "data_review": data_review,
    }
    payload = sanitize_public(payload)

    ids = {
        "categories": [row["category_id"] for row in categories],
        "catalog_items": [row["item_id"] for row in catalog_items],
        "vendors": [row["vendor_id"] for row in organizations],
        "offerings": [row["offering_id"] for row in offerings],
        "contacts": [row["contact_id"] for row in contact_rows],
    }
    item_ids = set(ids["catalog_items"])
    vendor_ids = set(ids["vendors"])
    offering_ids = set(ids["offerings"])
    checks = {
        "unique_ids": all(len(values) == len(set(values)) for values in ids.values()),
        "category_links": all(row["category_id"] in set(ids["categories"]) for row in catalog_items),
        "offering_item_links": all(row["item_id"] in item_ids for row in offerings),
        "offering_vendor_links": all(row["vendor_id"] in vendor_ids for row in offerings),
        "contact_vendor_links": all(row["vendor_id"] in vendor_ids for row in contact_rows),
        "list_item_links": all(item_id in item_ids for item_id in for_new_vehicle),
        "selection_links": all(offering_id in offering_ids for offering_id in selected_offers),
        "preferred_assignments": len(selected_offers),
        "excluded_payment_contacts": excluded_payment_contacts,
        "open_reviews": len(open_reviews),
    }
    required = ["unique_ids", "category_links", "offering_item_links", "offering_vendor_links", "contact_vendor_links", "list_item_links", "selection_links"]
    if not all(checks[name] for name in required):
        raise RuntimeError(f"Snapshot validation failed: {checks}")
    return payload, checks


def main(source_path: str, output_path: str) -> None:
    source = json.loads(Path(source_path).read_text(encoding="utf-8"))
    payload, checks = build(source)
    content = "(function () {\n  window.VendorsNewPreview = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n})();\n"
    Path(output_path).write_text(content, encoding="utf-8")
    print(json.dumps({
        "output": output_path,
        "counts": {key: len(payload[key]) for key in ("categories", "catalog_items", "vendors", "offerings", "contacts", "lists", "data_review")},
        "checks": checks,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(*sys.argv[1:3])
