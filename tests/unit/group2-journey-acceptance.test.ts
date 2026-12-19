import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Group 2 acceptance record guard (2026-12-19, v2 harness).
 * Pins the stage matrix, the honesty boundary, and the harness guards:
 * allowlisted origins only, shared-DB preview refused, already-onboarded
 * account is not clean, blocked required stages => PARTIAL never PASS.
 */
const doc = readFileSync(
  "docs/reviews/group2-graduate-journey-acceptance-20261219.md",
  "utf8",
);
const harness = readFileSync("tests/e2e/graduate_journey.py", "utf8");

describe("Group 2 graduate journey acceptance record", () => {
  it("covers every journey stage route", () => {
    for (const route of [
      "/auth", "/onboarding", "/assessment", "/virtual-jobs", "/contracts",
      "/workspace", "/erp-sap/fb60", "/office-skills", "/country-packs",
      "/transcript", "/certificates", "/cv-builder",
    ]) {
      expect(doc).toContain(route);
    }
  });

  it("keeps the honesty boundary and names both unblock routes", () => {
    expect(doc).toContain("does\nnot claim a live clean journey");
    expect(doc).toContain("ACCEPTED stays 0");
    expect(doc).toContain("Route A");
    expect(doc).toContain("Route B");
    expect(doc).toContain("BMK_E2E_ALLOW_PRODUCTION=1");
    expect(doc).toContain("Egypt, Saudi Arabia, UAE");
  });

  it("harness allowlists origins and refuses shared-DB preview hosts", () => {
    expect(harness).toContain("BMK_E2E_ISOLATED_ORIGIN");
    expect(harness).toContain("SHARED_DB_SUFFIXES");
    expect(harness).toContain(".lovable.app");
    expect(harness).toContain("preview and production share one database");
    expect(harness).toContain("BMK_E2E_ALLOW_PRODUCTION");
  });

  it("harness never passes a resumed or partially blocked journey as clean", () => {
    expect(harness).toContain("not a clean fresh graduate");
    expect(harness).toContain("BMK_E2E_ALLOW_RESUME");
    expect(harness).toContain('"PARTIAL"');
    expect(harness).toContain("blockedRequiredStages");
    expect(harness).toContain("signup-consent");
    expect(harness).toContain("cross-user-denial");
    expect(harness).toContain("Asia/Dubai");
    expect(harness).toContain("BMK_E2E_COMMIT_SHA");
  });

  it("doc carries the cleanup plan and evidence matrix v2", () => {
    expect(doc).toContain("Cleanup plan");
    expect(doc).toContain("leftover");
    expect(doc).toContain("PARTIAL");
  });
});
