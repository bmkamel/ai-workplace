"""Inventory static source assets without claiming rights not evidenced in the repository."""
import csv
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts" / "asset-registry.tsv"
OUT.parent.mkdir(exist_ok=True)

roots = [ROOT / "public", ROOT / "src" / "assets"]
rows = []
for base in roots:
    if not base.exists():
        continue
    for path in sorted(p for p in base.rglob("*") if p.is_file()):
        data = path.read_bytes()
        rows.append({
            "path": path.relative_to(ROOT).as_posix(),
            "sha256": hashlib.sha256(data).hexdigest(),
            "bytes": len(data),
            "extension": path.suffix.lower(),
            "rights_status": "REVIEW_REQUIRED",
        })

with OUT.open("w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=["path", "sha256", "bytes", "extension", "rights_status"],
        delimiter="\t",
    )
    writer.writeheader()
    writer.writerows(rows)

print(f"asset_registry={OUT} rows={len(rows)}")
