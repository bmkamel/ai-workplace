import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Group 2 acceptance record guard (2026-12-19).
 * Pins the stage matrix and the honesty boundary: no live clean journey
 * is claimed while staging / an approved test account is missing.
 */
const doc = readFileSync(
  "docs/reviews/group2-graduate-journey-acceptance-20261219.md",
  "utf8",
);
const harness = readFileSync("tests/e2e/graduate_journey.py", "utf8");

describe("Group 2 graduate journey acceptance record", () => {
  it("covers every journey stage route", () => {
    for (const route of [
      "/auth",
      "/onboarding",
      "/assessment",
      "/virtual-jobs",
      "/contracts",
      "/workspace",
      "/erp-sap/fb60",
      "/office-skills",
      "/country-packs",
      "/transcript",
      "/certificates",
      "/cv-builder",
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

  it("harness still refuses production without explicit approval", () => {
    expect(harness).toContain("PRODUCTION_HOSTS");
    expect(harness).toContain("BMK_E2E_ALLOW_PRODUCTION");
    expect(harness).toContain("BLOCKED");
  });
});
