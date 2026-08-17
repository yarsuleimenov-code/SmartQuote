"""Build the read-only Vendors_new browser snapshot from the controlled import.

The script never connects to or writes to Google Sheets. It applies the reviewed
2026-08-14 Vendor list delta to the last controlled import payload and emits the
JavaScript bundle consumed by vendors_new.html.
"""
from __future__ import annotations

from copy import deepcopy
from datetime import UTC, datetime
import json
from pathlib import Path
import sys


SNAPSHOT_AT = "2026-08-14T07:45:14Z"
DIRECTORY_VERSION = "vendors-new-vendor-list-2026-08-14"


def governed(record: dict) -> dict:
    return {
        **record,
        "record_version": record.get("record_version", 1),
        "created_at": record.get("created_at", SNAPSHOT_AT),
        "updated_at": SNAPSHOT_AT,
        "updated_by": "Vendor list read-only snapshot",
    }


def item(item_id: str, kind: str, category_id: str, name: str, aliases: list[str], description: str) -> dict:
    return governed({
        "item_id": item_id,
        "kind": kind,
        "category_id": category_id,
        "name": name,
        "aliases_json": json.dumps(aliases, ensure_ascii=False),
        "description": description,
        "status": "Active",
        "review_status": "Needs review",
        "archived_at": "",
    })


def vendor(vendor_id: str, name: str, regions: list[str], website: str, notes: str) -> dict:
    return governed({
        "vendor_id": vendor_id,
        "name": name,
        "status": "Inactive",
        "regions_json": json.dumps(regions, ensure_ascii=False),
        "website": website,
        "email": "",
        "phone": "",
        "address": "",
        "notes": notes,
        "review_status": "Needs review",
        "archived_at": "",
    })


def offering(
    offering_id: str,
    item_id: str,
    vendor_id: str,
    *,
    price=None,
    unit: str = "",
    terms: str = "",
    region: str = "",
    url: str = "",
    comment: str = "",
    price_state: str | None = None,
    verified_at: str = "",
) -> dict:
    return governed({
        "offering_id": offering_id,
        "item_id": item_id,
        "vendor_id": vendor_id,
        "preferred": False,
        "price": price,
        "price_state": price_state or ("Numeric" if price is not None else "Missing"),
        "currency": "USD",
        "unit": unit,
        "terms": terms,
        "region": region,
        "url": url,
        "verified_at": verified_at,
        "status": "Active",
        "review_status": "Needs review",
        "source_comment": comment,
        "source": "Vendor list read-only snapshot",
        "source_snapshot_at": SNAPSHOT_AT,
        "archived_at": "",
    })


def main(source_path: str, output_path: str) -> None:
    source = json.loads(Path(source_path).read_text(encoding="utf-8"))
    data = deepcopy(source)

    categories = data["categories"]
    for category in categories:
        category["updated_at"] = SNAPSHOT_AT
        category["updated_by"] = "Vendor list read-only snapshot"
        if category["category_id"] == "vcat_stationary":
            category["name"] = "Stationery"
        elif category["category_id"] == "vcat_packaging":
            category["name"] = "Packaging supplies"

    items = data["catalog_items"]
    vendors = data["vendors"]
    offers = data["offerings"]
    contacts = data["contacts"]

    # The old mapping merged ELD monitoring with the physical ELD device.
    # Keep the device and move the service relationship to its own identity.
    eld_product_id = "prd_eld_b034e9af"
    eld_service_id = "svc_eld_monitoring"
    items.append(item(
        eld_service_id,
        "Service",
        "vcat_services",
        "ELD monitoring and support",
        ["ELD service", "ELD support", "Electronic Logging Device monitoring"],
        "ELD monitoring, administrative support and 24/7 service contacts.",
    ))
    for offer in offers:
        if offer["item_id"] == eld_product_id and offer.get("price") is None:
            offer["item_id"] = eld_service_id
            offer["price_state"] = "Quote required"
            offer["source"] = "Services!59:65"
            offer["source_snapshot_at"] = SNAPSHOT_AT

    # Canonicalize two products that were duplicated only because they also
    # appeared in the For new vehicle worksheet.
    remap = {
        "prd_fire_extinguisher_d8eb36b6": "prd_fire_extinguisher_5bc_636e5a49",
        "prd_reflective_triangle_f0aadb8c": "prd_emergencies_reflective_triangles_7a515fce",
    }
    items[:] = [row for row in items if row["item_id"] not in remap]
    for offer in offers:
        offer["item_id"] = remap.get(offer["item_id"], offer["item_id"])

    by_item = {row["item_id"]: row for row in items}
    fire = by_item["prd_fire_extinguisher_5bc_636e5a49"]
    fire["aliases_json"] = json.dumps(["Fire Extinguisher", "Vehicle fire extinguisher", "5BC extinguisher"])
    triangles = by_item["prd_emergencies_reflective_triangles_7a515fce"]
    triangles["aliases_json"] = json.dumps(["Reflective Triangle", "Emergency triangles", "DOT reflective triangles"])
    tablet = by_item["prd_ipad_849bb725"]
    tablet["name"] = "Tablet"
    tablet["aliases_json"] = json.dumps(["iPad", "iPad Mini", "vehicle tablet"])
    tablet["description"] = "Tablet used in a vehicle; current source example is an Apple iPad Mini."
    eld_product = by_item[eld_product_id]
    eld_product["aliases_json"] = json.dumps(["ELD device", "Electronic Logging Device", "PT30 ELD"])
    eld_product["description"] = "Physical ELD device; monitoring and support are stored as a separate service."

    additions = [
        item("svc_notary", "Service", "vcat_services", "Notary", ["notary service", "document notarization"], "Notary and vehicle tag service in Pennsylvania."),
        item("prd_paper_thermal", "Product", "vcat_stationary", "Paper for thermal printer", ["thermal paper", "letter thermal printer paper"], "8.5 x 11 inch US Letter thermal printer paper."),
        item("prd_equipment_printer", "Product", "vcat_equipment", "Printer", ["office printer", "Canon MegaTank"], "Printer; source suggests a Canon MegaTank G-series model."),
        item("prd_dot_magnet", "Product", "vcat_vehicle_equipment", "DOT Magnet", ["DOT magnetic sign", "truck DOT magnet"], "Custom US DOT trucking magnet."),
        item("prd_vehicle_printer", "Product", "vcat_vehicle_equipment", "Printer for vehicle", ["portable thermal printer", "vehicle printer"], "Portable wireless thermal printer for US Letter paper."),
        item("prd_tablet_holder", "Product", "vcat_vehicle_equipment", "Tablet Holder", ["iPad holder", "car tablet mount"], "Tablet holder for a vehicle."),
        item("prd_first_aid_kit", "Product", "vcat_vehicle_equipment", "First Aid Kit", ["vehicle first aid kit", "emergency medical kit"], "Vehicle first aid kit; specification and supplier require review."),
    ]
    items.extend(additions)

    vendor_ids = {row["vendor_id"] for row in vendors}
    if "vnd_planet_auto_tags" not in vendor_ids:
        vendors.append(vendor(
            "vnd_planet_auto_tags",
            "Planet Auto Tags",
            ["PA"],
            "https://www.planetautotags.com/",
            "Source identifies a notary/tag office; legal vendor status requires review.",
        ))
    if "vnd_vendor_not_recorded" not in vendor_ids:
        vendors.append(vendor(
            "vnd_vendor_not_recorded",
            "Vendor not recorded",
            [],
            "",
            "Placeholder for source rows without a seller; excluded from recommendations.",
        ))

    amazon_id = "vnd_amazon_74c0fda1"
    offers.extend([
        offering("off_svc_notary_planet_auto_tags", "svc_notary", "vnd_planet_auto_tags", terms="Quote required", region="PA", url="https://www.planetautotags.com/", comment="Notary source from Services!150:153.", price_state="Quote required"),
        offering("off_prd_paper_thermal_amazon", "prd_paper_thermal", amazon_id, price=18.99, unit="per sheet", comment="100 sheets; unit price in source is USD 0.1899. Source: Stationary!13."),
        offering("off_prd_equipment_printer_unknown", "prd_equipment_printer", "vnd_vendor_not_recorded", price=151.99, unit="per item", comment="Seller and exact Canon MegaTank model are not recorded. Source: Equipment!26."),
        offering("off_prd_dot_magnet_amazon", "prd_dot_magnet", amazon_id, price=22.60, unit="per item", comment="Custom US DOT Trucking Magnet. Source: For new vehicle!3."),
        offering("off_prd_vehicle_printer_amazon", "prd_vehicle_printer", amazon_id, price=75.98, unit="per item", comment="Gloryang portable thermal printer. Source: For new vehicle!13."),
        offering("off_prd_tablet_holder_amazon", "prd_tablet_holder", amazon_id, price=16.99, unit="per item", comment="Tablet holder for car. Source: For new vehicle!14."),
        offering("off_prd_first_aid_unknown", "prd_first_aid_kit", "vnd_vendor_not_recorded", comment="Supplier, specification and price are not recorded. Source: For new vehicle!15.", price_state="Missing"),
        offering("off_prd_triangles_equipment_unknown", "prd_emergencies_reflective_triangles_7a515fce", "vnd_vendor_not_recorded", price=23.74, comment="Seller and price unit are not recorded. Source: Equipment!13.", verified_at="2025-11-20"),
        offering("off_prd_fire_extinguisher_equipment_unknown", "prd_fire_extinguisher_5bc_636e5a49", "vnd_vendor_not_recorded", price=22.47, comment="Seller and price unit are not recorded. Source: Equipment!17.", verified_at="2025-11-20"),
        offering("off_prd_lock_storage_unknown", "prd_lock_for_storage_unit_0f6d13da", "vnd_vendor_not_recorded", price=22.89, comment="Seller and price unit are not recorded. Source: Equipment!23.", verified_at="2026-03-12"),
    ])

    verified_updates = {
        "off_prd_light_work_light_f21998cc_vnd_home_depot_707_6d981249": "2026-01-02",
        "off_prd_light_work_light_f21998cc_vnd_amazon_74c0fda_6d32919c": "2026-02-19",
        "off_prd_storage_bin_98c0d5b1_vnd_walmart_6474065d_26_cbed1168": "2026-03-03",
    }
    for offer in offers:
        if offer["offering_id"] in verified_updates:
            offer["verified_at"] = verified_updates[offer["offering_id"]]

    # Distinguish genuinely quote-based services from missing product prices.
    item_kind = {row["item_id"]: row["kind"] for row in items}
    for offer in offers:
        if offer.get("price") is None:
            offer["price_state"] = offer.get("price_state") or ("Quote required" if item_kind.get(offer["item_id"]) == "Service" else "Missing")
        else:
            offer["price_state"] = "Numeric"
        offer["source"] = offer.get("source") or "Vendor list controlled import"
        offer["source_snapshot_at"] = SNAPSHOT_AT

    vehicle_list_ids = [
        "prd_dot_sticker_bdd60e1e",
        "prd_dot_magnet",
        "prd_fire_extinguisher_5bc_636e5a49",
        "prd_emergencies_reflective_triangles_7a515fce",
        "prd_card_holder_a1ee408f",
        "prd_ipad_849bb725",
        eld_product_id,
        "prd_obd_ii_16_pin_cable_768faeaa",
        "prd_charger_8f860300",
        "prd_phone_holder_12a57a7e",
        "prd_dashcam_f70982d0",
        "prd_vehicle_printer",
        "prd_tablet_holder",
        "prd_first_aid_kit",
    ]
    data["lists"] = [governed({
        "list_id": "lst_new_vehicle",
        "name": "For new vehicle",
        "description": "Read-only checklist from the For new vehicle worksheet; entries link to canonical catalog items.",
        "item_ids_json": json.dumps(vehicle_list_ids),
        "status": "Active",
        "archived_at": "",
    })]

    payload = {
        "success": True,
        "schema_version": 2,
        "directory_version": DIRECTORY_VERSION,
        "snapshot_at": SNAPSHOT_AT,
        "source_name": "Vendor list",
        "source_mode": "read-only browser snapshot",
        "categories": categories,
        "catalog_items": items,
        "vendors": vendors,
        "offerings": offers,
        "contacts": contacts,
        "lists": data["lists"],
    }

    all_ids = [
        *(row["category_id"] for row in categories),
        *(row["item_id"] for row in items),
        *(row["vendor_id"] for row in vendors),
        *(row["offering_id"] for row in offers),
        *(row["contact_id"] for row in contacts),
        *(row["list_id"] for row in data["lists"]),
    ]
    item_ids = {row["item_id"] for row in items}
    vendor_ids = {row["vendor_id"] for row in vendors}
    checks = {
        "unique_ids": len(all_ids) == len(set(all_ids)),
        "offering_item_links": all(row["item_id"] in item_ids for row in offers),
        "offering_vendor_links": all(row["vendor_id"] in vendor_ids for row in offers),
        "list_item_links": all(value in item_ids for value in vehicle_list_ids),
        "preferred_assignments": sum(bool(row.get("preferred")) for row in offers),
        "service_items": sum(row["kind"] == "Service" for row in items),
        "vehicle_list_items": len(vehicle_list_ids),
    }
    required_checks = ("unique_ids", "offering_item_links", "offering_vendor_links", "list_item_links")
    if not all(checks[key] for key in required_checks) or checks["preferred_assignments"] != 0:
        raise RuntimeError(f"Snapshot validation failed: {checks}")

    content = "(function () {\n  window.VendorsNewPreview = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n})();\n"
    Path(output_path).write_text(content, encoding="utf-8")
    print(json.dumps({
        "output": output_path,
        "generated_at": datetime.now(UTC).isoformat(),
        "counts": {key: len(payload[key]) for key in ("categories", "catalog_items", "vendors", "offerings", "contacts", "lists")},
        "checks": checks,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(*sys.argv[1:3])
