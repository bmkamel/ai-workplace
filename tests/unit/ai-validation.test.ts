import { describe, it, expect } from "vitest";
import { validateOutput, JOURNAL_ENTRY_RULES, CV_ANALYSIS_RULES, PERFORMANCE_REVIEW_RULES } from "../../src/lib/ai-validation";

describe("AI Validation", () => {
  describe("validateOutput", () => {
    it("rejects non-object input", () => {
      const result = validateOutput("string", []);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("must be an object");
    });

    it("validates required fields", () => {
      const result = validateOutput({}, [
        { field: "name", type: "string", required: true },
      ]);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("Missing required field: name");
    });

    it("validates type mismatch", () => {
      const result = validateOutput({ age: "twenty" }, [
        { field: "age", type: "number", required: true },
      ]);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("expected number, got string");
    });

    it("validates number range", () => {
      const result = validateOutput({ score: 150 }, [
        { field: "score", type: "number", min: 0, max: 100 },
      ]);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("above maximum");
    });

    it("validates string pattern", () => {
      const result = validateOutput({ date: "not-a-date" }, [
        { field: "date", type: "string", pattern: /^\d{4}-\d{2}-\d{2}$/ },
      ]);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("does not match pattern");
    });

    it("passes valid data", () => {
      const result = validateOutput({ name: "Test", score: 85 }, [
        { field: "name", type: "string", required: true },
        { field: "score", type: "number", required: true, min: 0, max: 100 },
      ]);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe("JOURNAL_ENTRY_RULES", () => {
    it("validates a balanced journal entry", () => {
      const entry = {
        date: "2024-01-15",
        description: "Office rent payment",
        lines: [
          { debit_cents: 100000, credit_cents: 0 },
          { debit_cents: 0, credit_cents: 100000 },
        ],
      };
      const result = validateOutput(entry, JOURNAL_ENTRY_RULES);
      expect(result.valid).toBe(true);
    });

    it("rejects unbalanced journal entry", () => {
      const entry = {
        date: "2024-01-15",
        description: "Bad entry",
        lines: [
          { debit_cents: 100000, credit_cents: 0 },
          { debit_cents: 0, credit_cents: 50000 },
        ],
      };
      const result = validateOutput(entry, JOURNAL_ENTRY_RULES);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes("Debits") && e.includes("Credits"))).toBe(true);
    });
  });

  describe("CV_ANALYSIS_RULES", () => {
    it("validates valid CV analysis", () => {
      const cv = {
        skills: ["accounting", "excel"],
        experience_years: 5,
        education_level: "bachelor",
        summary: "Experienced accountant with strong analytical skills",
      };
      expect(validateOutput(cv, CV_ANALYSIS_RULES).valid).toBe(true);
    });
  });

  describe("PERFORMANCE_REVIEW_RULES", () => {
    it("validates valid performance review", () => {
      const review = {
        rating: 4,
        strengths: ["leadership", "communication"],
        areas_for_improvement: ["time management"],
        recommendation: "Promote to senior level",
      };
      expect(validateOutput(review, PERFORMANCE_REVIEW_RULES).valid).toBe(true);
    });

    it("rejects out-of-range rating", () => {
      const review = {
        rating: 6,
        strengths: ["leadership"],
        areas_for_improvement: [],
        recommendation: "Good",
      };
      const result = validateOutput(review, PERFORMANCE_REVIEW_RULES);
      expect(result.valid).toBe(false);
    });
  });
});
