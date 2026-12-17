import { describe, expect, it } from "vitest";
import { LEGAL_DOCS, LEGAL_VERSION } from "@/data/legal";

describe("legal pages", () => {
  it("publishes terms, privacy and no-refund in Arabic and English", () => {
    for (const doc of Object.values(LEGAL_DOCS)) {
      expect(doc.sections.ar.length).toBeGreaterThan(5);
      expect(doc.sections.en.length).toBe(doc.sections.ar.length);
    }
    expect(LEGAL_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });
  it("protects IP and makes subscriptions and donations non-refundable", () => {
    const ar = JSON.stringify(LEGAL_DOCS);
    expect(ar).toContain("غير قابلة للاسترداد");
    expect(ar).toContain("non-refundable");
    expect(ar).toContain("الملكية الفكرية");
    expect(ar).toContain("دولة الإمارات العربية المتحدة");
    expect(ar).not.toContain("14 يوم");
    expect(ar).not.toContain("14-day");
  });
});
