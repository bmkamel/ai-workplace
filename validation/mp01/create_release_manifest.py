"""Create a release manifest that binds a Git commit to the exact prebuilt output tree."""
import hashlib
import json
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / ".output"
ART = ROOT / "artifacts"
ART.mkdir(exist_ok=True)

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def tree_hash(root: Path) -> tuple[str, int, int]:
    h = hashlib.sha256()
    count = 0
    total = 0
    for path in sorted(p for p in root.rglob("*") if p.is_file()):
        rel = path.relative_to(root).as_posix()
        digest = sha256_file(path)
        size = path.stat().st_size
        h.update(rel.encode())
        h.update(b"\0")
        h.update(digest.encode())
        h.update(b"\0")
        h.update(str(size).encode())
        h.update(b"\n")
        count += 1
        total += size
    return h.hexdigest(), count, total

if not OUT.is_dir():
    raise SystemExit(".output not found; production build must run first")

git_sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
tree_sha, file_count, total_bytes = tree_hash(OUT)
smoke = ROOT / "tests/e2e/screenshots_isolated/summary.json"

manifest = {
    "schema": "ecs.release-manifest.v1",
    "project": "enterprise-career-simulation-platform",
    "git_sha": git_sha,
    "git_ref": os.environ.get("GITHUB_REF_NAME"),
    "workflow_run_id": os.environ.get("GITHUB_RUN_ID"),
    "workflow_run_attempt": os.environ.get("GITHUB_RUN_ATTEMPT"),
    "nitro_preset": "cloudflare_module",
    "package_json_sha256": sha256_file(ROOT / "package.json"),
    "bun_lock_sha256": sha256_file(ROOT / "bun.lock"),
    "output_tree_sha256": tree_sha,
    "output_file_count": file_count,
    "output_total_bytes": total_bytes,
    "isolated_browser_smoke_sha256": sha256_file(smoke) if smoke.is_file() else None,
    "sbom_sha256": sha256_file(ROOT / "artifacts" / "sbom.cdx.json") if (ROOT / "artifacts" / "sbom.cdx.json").is_file() else None,
    "asset_registry_sha256": sha256_file(ROOT / "artifacts" / "asset-registry.tsv") if (ROOT / "artifacts" / "asset-registry.tsv").is_file() else None,
    "production_deployed": False,
}

path = ART / "release-manifest.json"
path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(path.read_text())
