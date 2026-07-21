"""Print source rows for service groups that still require business review."""
from __future__ import annotations

import json
import sys
from pathlib import Path


def main(path: str) -> None:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    pending_item_ids = {
        row.get("item_id") or (row.get("entity_id") if row.get("entity_type") == "Item" else "")
        for key in ("offerings", "contacts")
        for row in data[key]
        if row.get("requires_business_review")
    }
    for item in data["items"]:
        if item["source_sheet"] != "Services" or item["item_id"] not in pending_item_ids:
            continue
        print(f'\n### {item["proposed_name"]} | {item["item_id"]}')
        for row in data["source_rows"]:
            if row["source_sheet"] == "Services" and row.get("item_id") == item["item_id"]:
                print(f'{row["source_row"]:>3}: {row["raw_cells"]!r}')


if __name__ == "__main__":
    main(sys.argv[1])
