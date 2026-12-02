import { describe, it, expect } from "vitest";
import { checkBilingual, bilingualCoverage } from "@/lib/bilingual-check";

describe("bilingual check", () => {
  it("flags missing Arabic translation", () => {
    const results = checkBilingual([{ key: "title", en: "Hello", ar: undefined }]);
    expect(results[0].status).toBe("missing_ar");
  });

  it("flags missing English translation", () => {
    const results = checkBilingual([{ key: "title", en: undefined, ar: "مرحبا" }]);
    expect(results[0].status).toBe("missing_en");
  });

  it("flags placeholder text", () => {
    const results = checkBilingual([{ key: "title", en: "TODO: translate", ar: "مرحبا" }]);
    expect(results[0].status).toBe("placeholder");
  });

  it("reports ok for complete entries", () => {
    const results = checkBilingual([{ key: "title", en: "Hello", ar: "مرحبا" }]);
    expect(results[0].status).toBe("ok");
  });

  it("computes coverage percentage", () => {
    const results = checkBilingual([
      { key: "a", en: "A", ar: "أ" },
      { key: "b", en: "B", ar: undefined },
      { key: "c", en: "C", ar: "ج" },
    ]);
    const cov = bilingualCoverage(results);
    expect(cov.total).toBe(3);
    expect(cov.complete).toBe(2);
    expect(cov.coverage_pct).toBe(67);
  });
});
