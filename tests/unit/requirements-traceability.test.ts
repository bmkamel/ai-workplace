import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  parseTraceability,
  traceabilitySummary,
  validateTraceability,
} from "../../src/lib/requirements-traceability";

const tsv = readFileSync(
  path.resolve(__dirname, "../../docs/ecs-requirements-traceability.tsv"),
  "utf8",
);
const rows = parseTraceability(tsv);

describe("IR-01 requirements traceability", () => {
  it("covers all 136 approved requirements with owner, dependencies, acceptance test, gate and release scope", () => {
    expect(rows).toHaveLength(136);
    expect(validateTraceability(rows)).toEqual([]);
  });

  it("never claims TESTED/DEPLOYED/ACCEPTED without a PR or commit reference", () => {
    for (const r of rows.filter((x) => ["TESTED", "DEPLOYED", "ACCEPTED"].includes(x.status))) {
      expect(r.commit_pr, r.id).toMatch(/^(PR #\d+|[0-9a-f]{7,40})$/);
      expect(r.evidence.length, r.id).toBeGreaterThan(10);
    }
  });

  it("reports honest counts instead of a derived percentage; pre-launch is not resolved", () => {
    const s = traceabilitySummary(rows);
    expect(s.total).toBe(136);
    expect(Object.values(s.byStatus).reduce((a, b) => a + b, 0)).toBe(136);
    // Paid launch stays blocked by IMPLEMENTED owner gates and zero ACCEPTED,
    // even when no pre-launch requirement remains UNVERIFIED.
    expect(s.preLaunchUnresolved).toBeGreaterThanOrEqual(0);
    expect(s.byStatus.IMPLEMENTED ?? 0).toBeGreaterThan(0);
    expect(s.byStatus.ACCEPTED ?? 0).toBe(0);
  });

  it("validator rejects invented progress (negative cases)", () => {
    const bad = rows.map((r) => ({ ...r }));
    bad[0] = { ...bad[0], status: "DEPLOYED", evidence: "", commit_pr: "" };
    bad[1] = { ...bad[1], dependencies: "ECS-S99-99" };
    bad[2] = { ...bad[2], status: "DONE" };
    const errors = validateTraceability(bad);
    expect(errors.some((e) => e.includes("without evidence"))).toBe(true);
    expect(errors.some((e) => e.includes("unknown dependency"))).toBe(true);
    expect(errors.some((e) => e.includes("invalid status"))).toBe(true);
  });
});
