import { describe, it, expect } from "vitest";
import { classifyDomain, estimateComplexity, buildPlan, selectModelForComplexity } from "../../src/lib/ai-orchestrator";

describe("AI Orchestrator", () => {
  describe("classifyDomain", () => {
    it("classifies accounting terms", () => {
      expect(classifyDomain("Post a journal entry for rent expense")).toBe("accounting");
      expect(classifyDomain("ترحيل قيد يومية")).toBe("accounting");
      expect(classifyDomain("What is the trial balance?")).toBe("accounting");
    });

    it("classifies HR terms", () => {
      expect(classifyDomain("Review employee performance")).toBe("hr");
      expect(classifyDomain("تقييم أداء الموظفين")).toBe("hr");
    });

    it("classifies ERP terms", () => {
      expect(classifyDomain("How to do FB60 in SAP?")).toBe("erp");
      expect(classifyDomain("Oracle Financials configuration")).toBe("erp");
    });

    it("defaults to general for unclassifiable", () => {
      expect(classifyDomain("Hello, how are you?")).toBe("general");
      expect(classifyDomain("What is the weather today?")).toBe("general");
    });
  });

  describe("estimateComplexity", () => {
    it("detects simple requests", () => {
      expect(estimateComplexity("What is depreciation?")).toBe("simple");
    });

    it("detects moderate requests", () => {
      expect(estimateComplexity("Compare IFRS 16 and IAS 17 treatment of operating leases")).toBe("moderate");
    });

    it("detects complex requests", () => {
      const long = Array(101).fill("word").join(" ") + "?";
      expect(estimateComplexity(long)).toBe("complex");
    });

    it("detects analysis keywords as moderate", () => {
      expect(estimateComplexity("Analyze the revenue recognition policy")).toBe("moderate");
    });
  });

  describe("buildPlan", () => {
    it("creates single-step plan for simple requests", () => {
      const plan = buildPlan("What is IFRS 15?");
      expect(plan.requiresMultiStep).toBe(false);
      expect(plan.subTasks).toHaveLength(1);
    });

    it("creates multi-step plan for complex requests", () => {
      const plan = buildPlan("Analyze and compare the depreciation methods used across five subsidiaries and evaluate their compliance with IFRS standards including any potential impact on financial statements");
      expect(plan.requiresMultiStep).toBe(true);
      expect(plan.subTasks.length).toBeGreaterThan(1);
    });
  });

  describe("selectModelForComplexity", () => {
    it("selects fast tier for simple", () => {
      expect(selectModelForComplexity("simple").tier).toBe("fast");
    });
    it("selects balanced tier for moderate", () => {
      expect(selectModelForComplexity("moderate").tier).toBe("balanced");
    });
    it("selects capable tier for complex", () => {
      expect(selectModelForComplexity("complex").tier).toBe("capable");
    });
  });
});
