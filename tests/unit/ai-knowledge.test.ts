import { describe, it, expect } from "vitest";
import { suggestStandards } from "../../src/lib/ai-knowledge";

describe("AI Knowledge Engine", () => {
  describe("suggestStandards", () => {
    it("suggests IFRS 15 for revenue recognition", () => {
      const standards = suggestStandards("How should we recognize revenue from a long-term contract?");
      expect(standards).toContain("IFRS 15");
    });

    it("suggests IFRS 16 for lease accounting", () => {
      const standards = suggestStandards("Treatment of operating lease under new standards");
      expect(standards).toContain("IFRS 16");
    });

    it("suggests IAS 16 for depreciation", () => {
      const standards = suggestStandards("Calculate depreciation on equipment");
      expect(standards).toContain("IAS 16");
    });

    it("suggests IPSAS standards for public sector", () => {
      const standards = suggestStandards("عرض القوائم المالية الحكومية");
      expect(standards).toContain("IPSAS 1");
    });

    it("suggests multiple standards for broad context", () => {
      const standards = suggestStandards("Revenue recognition and lease treatment for financial instruments");
      expect(standards.length).toBeGreaterThan(1);
    });

    it("returns empty for unrelated context", () => {
      const standards = suggestStandards("What is the weather today?");
      expect(standards).toHaveLength(0);
    });
  });
});
