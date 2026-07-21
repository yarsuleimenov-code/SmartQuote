import hashlib
import json
import sys
from pathlib import Path


def main(source_path, output_path):
    source = json.loads(Path(source_path).read_text(encoding="utf-8"))
    imported_at = source["generated_at"]

    def governed(record):
        return {
            **record,
            "record_version": 1,
            "created_at": imported_at,
            "updated_at": imported_at,
            "updated_by": "Controlled migration",
        }

    categories = [governed(row) for row in source["categories"]]
    catalog_items = [governed({
        "item_id": row["item_id"],
        "kind": row["kind"],
        "category_id": row["category_id"],
        "name": row["name"],
        "aliases_json": json.dumps(row.get("aliases", []), ensure_ascii=False),
        "description": row.get("notes", ""),
        "status": row["status"],
        "review_status": row["review_status"],
        "archived_at": "",
    }) for row in source["items"]]
    vendors = [governed({
        "vendor_id": row["vendor_id"],
        "name": row["name"],
        "status": row["status"],
        "regions_json": json.dumps(row.get("regions", []), ensure_ascii=False),
        "website": row.get("website", ""),
        "email": "",
        "phone": "",
        "address": row.get("address", ""),
        "notes": row.get("notes", ""),
        "review_status": row["review_status"],
        "archived_at": "",
    }) for row in source["vendors"]]
    offerings = [governed({
        "offering_id": row["offering_id"],
        "item_id": row["item_id"],
        "vendor_id": row["vendor_id"],
        "preferred": False,
        "price": row.get("price"),
        "currency": row.get("currency", "USD"),
        "unit": row.get("unit", ""),
        "terms": row.get("terms", ""),
        "region": row.get("region", ""),
        "url": row.get("url", ""),
        "verified_at": row.get("verified_at") or "",
        "status": row["status"],
        "review_status": "Approved mapping",
        "source_comment": row.get("source_comment", ""),
        "archived_at": "",
    }) for row in source["offerings"]]
    contacts = [governed({
        "contact_id": row["contact_id"],
        "vendor_id": row["vendor_id"],
        "name": row["name"],
        "role": row.get("role", ""),
        "email": row.get("email", ""),
        "phone": row.get("phone", ""),
        "status": row["status"],
        "archived_at": "",
    }) for row in source["contacts"]]
    lists = [governed({
        "list_id": row["list_id"],
        "name": row["name"],
        "description": row.get("description", ""),
        "item_ids_json": json.dumps(row.get("item_ids", []), ensure_ascii=False),
        "status": row["status"],
        "archived_at": "",
    }) for row in source["lists"]]
    lineage = [{
        "source_ref": row["source_ref"],
        "row_kind": row["row_kind"],
        "raw_text": row["raw_text"],
        "item_id": row["item_id"],
        "offering_ids_json": json.dumps(row.get("offering_ids", []), ensure_ascii=False),
        "decision": row["decision"],
        "preserved": bool(row["preserved"]),
        "import_version": "vendors-migration-2026-07-21-v1",
        "imported_at": imported_at,
    } for row in source["lineage"]]

    payload = {
        "categories": categories,
        "catalog_items": catalog_items,
        "vendors": vendors,
        "offerings": offerings,
        "contacts": contacts,
        "lists": lists,
        "lineage": lineage,
    }
    canonical = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    payload["mapping_digest"] = "sha256:" + hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    payload["expected_counts"] = {key: len(value) for key, value in payload.items() if isinstance(value, list)}
    Path(output_path).write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"output": output_path, "mapping_digest": payload["mapping_digest"], "expected_counts": payload["expected_counts"]}, indent=2))


if __name__ == "__main__":
    main(*sys.argv[1:3])
