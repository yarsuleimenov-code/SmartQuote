"""Read-only migration preview. It never writes to SmartQuote or the source workbook."""
from pathlib import Path
import json
import sys

import pandas as pd


source = Path(sys.argv[1])
book = pd.ExcelFile(source)
report = {"source": source.name, "mode": "preview_only", "sheets": {}, "totals": {"rows": 0, "continuation_rows": 0, "candidate_items": 0, "candidate_offerings": 0}}

for sheet in book.sheet_names:
    frame = pd.read_excel(source, sheet_name=sheet, header=None)
    rows = int(len(frame))
    header_row = 0
    for index, row in frame.head(12).iterrows():
        text = " ".join(str(value).lower() for value in row.tolist() if pd.notna(value))
        if "name" in text or "service" in text:
            header_row = int(index)
    data = frame.iloc[header_row + 1 :]
    first = data.iloc[:, 0]
    continuation = int(first.isna().sum())
    candidate_items = int(first.notna().sum())
    if sheet == "Services":
        candidate_offerings = int(data.iloc[:, 1].notna().sum())
    else:
        seller_col = 2 if data.shape[1] > 2 else 1
        candidate_offerings = int(data.iloc[:, seller_col].notna().sum())
    report["sheets"][sheet] = {"rows": rows, "header_row": header_row + 1, "continuation_rows": continuation, "candidate_items": candidate_items, "candidate_offerings": candidate_offerings}
    report["totals"]["rows"] += rows
    report["totals"]["continuation_rows"] += continuation
    report["totals"]["candidate_items"] += candidate_items
    report["totals"]["candidate_offerings"] += candidate_offerings

print(json.dumps(report, ensure_ascii=False, indent=2))
