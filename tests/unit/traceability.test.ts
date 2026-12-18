import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// IR-01: every approved requirement must carry owner, dependencies,
// acceptance test, gate, release scope and an honest status. A status
// above DESIGNED is a claim and must point at evidence that exists in
// the repo at a recorded SHA. ACCEPTED additionally requires an
// acceptance record, so it can never be self-declared here.
const STATUSES = new Set([
  "DESIGNED",
  "IMPLEMENTED",
  "TESTED",
  "DEPLOYED",
  "ACCEPTED",
  "BLOCKED_OWNER",
  "NOT_APPLICABLE",
]);
const SCOPES = new Set([
  "FREE_PILOT",
  "PAID_LAUNCH",
  "INSTITUTIONAL",
  "OWNER_GATE",
  "FUTURE",
]);

const root = process.cwd();
const lines = readFileSync(
  join(root, "docs/ecs-requirements-traceability.tsv"),
  "utf8",
)
  .trim()
  .split("\n");
const header = lines[0].split("\t");
const rows = lines.slice(1).map((line) => {
  const cells = line.split("\t");
  return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""]));
});

describe("IR-01 requirements traceability", () => {
  it("covers all 136 approved requirements exactly once", () => {
    expect(rows).toHaveLength(136);
    expect(new Set(rows.map((r) => r.id)).size).toBe(136);
  });

  it("every row has owner, gate, dependencies, scope and acceptance test", () => {
    for (const r of rows) {
      expect(r.owner, r.id).not.toBe("");
      expect(r.gate, r.id).not.toBe("");
      expect(r.dependencies, r.id).not.toBe("");
      expect(SCOPES.has(r.release_scope), r.id).toBe(true);
      expect(r.acceptance_test.length, r.id).toBeGreaterThan(20);
      expect(STATUSES.has(r.status), r.id).toBe(true);
    }
  });

  it("dependencies reference real requirement ids or NONE", () => {
    const ids = new Set(rows.map((r) => r.id));
    for (const r of rows) {
      if (r.dependencies === "NONE") continue;
      for (const dep of r.dependencies.split(",")) {
        expect(ids.has(dep), `${r.id} -> ${dep}`).toBe(true);
        expect(dep, r.id).not.toBe(r.id);
      }
    }
  });

  it("claims above DESIGNED point at existing evidence with a SHA", () => {
    for (const r of rows) {
      expect(existsSync(join(root, r.evidence)), `${r.id}: ${r.evidence}`).toBe(
        true,
      );
      if (r.status !== "DESIGNED") {
        expect(r.evidence_sha, r.id).toMatch(/^[0-9a-f]{40}$/);
      }
      if (r.status === "TESTED") {
        expect(r.evidence, r.id).toMatch(/^tests\//);
      }
    }
  });

  it("no requirement is ACCEPTED without an acceptance record", () => {
    for (const r of rows.filter((x) => x.status === "ACCEPTED")) {
      expect(r.commit_pr, r.id).toMatch(/accept/i);
    }
  });
});
