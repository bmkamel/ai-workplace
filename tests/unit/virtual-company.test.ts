import { describe, it, expect } from "vitest";
import {
  employeeRange, revenueRange, defaultDepartments,
  scoreDecision, calculatePromotionEligibility, simulateCrisis,
} from "../../src/lib/virtual-company";

describe("Virtual Company Engine", () => {
  describe("employeeRange", () => {
    it("returns correct ranges", () => {
      expect(employeeRange("micro")).toEqual([1, 10]);
      expect(employeeRange("large")).toEqual([251, 1000]);
    });
  });

  describe("revenueRange", () => {
    it("returns integer-cent ranges", () => {
      const [min, max] = revenueRange("small");
      expect(min).toBe(500_000_00);
      expect(max).toBe(5_000_000_00);
    });
  });

  describe("defaultDepartments", () => {
    it("returns 3 departments for micro", () => {
      expect(defaultDepartments("micro")).toHaveLength(3);
    });
    it("returns more departments for large", () => {
      expect(defaultDepartments("large").length).toBeGreaterThan(6);
    });
  });

  describe("scoreDecision", () => {
    it("scores correct answer", () => {
      const result = scoreDecision("depreciation", "Depreciation", 10);
      expect(result.score).toBe(10);
      expect(result.percentage).toBe(100);
    });
    it("scores incorrect answer as zero", () => {
      const result = scoreDecision("depreciation", "amortization", 10);
      expect(result.score).toBe(0);
      expect(result.percentage).toBe(0);
    });
  });

  describe("calculatePromotionEligibility", () => {
    it("returns eligible when all criteria met", () => {
      expect(calculatePromotionEligibility(15, 85, 6).eligible).toBe(true);
    });
    it("rejects insufficient months", () => {
      const result = calculatePromotionEligibility(15, 85, 2);
      expect(result.eligible).toBe(false);
      expect(result.reason).toContain("3 months");
    });
    it("rejects low score", () => {
      const result = calculatePromotionEligibility(15, 50, 6);
      expect(result.eligible).toBe(false);
      expect(result.reason).toContain("70%");
    });
  });

  describe("simulateCrisis", () => {
    it("generates crisis for manufacturing", () => {
      const crisis = simulateCrisis("manufacturing", 1);
      expect(crisis.scenario).toBeTruthy();
      expect(crisis.expectedActions.length).toBeGreaterThan(0);
      expect(crisis.timeLimit).toBe(72);
    });
    it("high severity has shorter time limit", () => {
      expect(simulateCrisis("technology", 3).timeLimit).toBe(24);
    });
  });
});
