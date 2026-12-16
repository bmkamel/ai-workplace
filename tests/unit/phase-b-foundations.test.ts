import { describe, it, expect } from "vitest";
import { getCountryPack, UAE_PACK } from "../../src/data/country-packs";
import { VIRTUAL_COLLEAGUES, buildManagerDailyBrief } from "../../src/data/virtual-colleagues";
import { buildExperienceCertificate, competencyBand } from "../../src/lib/experience-certificate";

describe("UAE country pack", () => {
  it("resolves by code and aliases, null for unknown", () => {
    expect(getCountryPack("AE")?.code).toBe("AE");
    expect(getCountryPack("uae")?.currency.code).toBe("AED");
    expect(getCountryPack("SA")?.currency.code).toBe("SAR");
    expect(getCountryPack("XX")).toBeNull();
    expect(getCountryPack(null)).toBeNull();
  });
  it("carries VAT 5%, review date and official sources", () => {
    const vat = UAE_PACK.sections.find((s) => s.id === "vat");
    expect(vat?.points[0].en).toContain("5%");
    expect(UAE_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(UAE_PACK.sources.length).toBeGreaterThan(0);
    expect(UAE_PACK.filingCalendar.length).toBeGreaterThan(0);
  });
});

describe("virtual colleagues + manager brief", () => {
  it("has defined fictional personas with escalation", () => {
    expect(VIRTUAL_COLLEAGUES.length).toBe(4);
    expect(VIRTUAL_COLLEAGUES.every((c) => c.function.en && c.escalatesTo)).toBe(true);
  });
  it("brief is deterministic and stage-aware without AI calls", () => {
    const start = buildManagerDailyBrief({ completedTasks: 0, journalEntries: 0, meetings: 0, certificates: 0, competencyCount: 0, hasWorkspace: false });
    expect(start.focus.en).toContain("virtual employment");
    const steady = buildManagerDailyBrief({ completedTasks: 20, journalEntries: 30, meetings: 4, certificates: 1, competencyCount: 5, hasWorkspace: true }, 1);
    expect(steady.focus.en).toContain("surprise audit");
  });
});

describe("experience certificate", () => {
  it("builds tested-competency transcript with honest wording and verify paths", () => {
    const cert = buildExperienceCertificate({
      summary: { completed_tasks: 12, journal_entries: 40, invoices: 9, emails: 6, meetings: 4, reviews: 2, certificates: 1, work_hours: "6.0" },
      competencies: [
        { current_level: 5, competencies: { name_en: "Bank reconciliation", category: "Accounting" } },
        { current_level: 0, competencies: { name_en: "Untested", category: "X" } },
        { current_level: 2, competencies: { name_en: "VAT filing", category: "Tax" } },
      ],
      certificates: [{ id: "1", title_en: "Workspace", reference_no: "BMK-123" }],
      progression: [{ level_code: "junior", promoted_at: "2026-12-16" }],
    });
    expect(cert.testedCompetencies.map((c) => c.name_en)).toEqual(["Bank reconciliation", "VAT filing"]);
    expect(cert.testedCompetencies[0].band).toBe("advanced");
    expect(cert.certificates[0].verifyPath).toBe("/verify/BMK-123");
    expect(cert.honesty.en).toContain("Not external accreditation");
    expect(cert.readyForEmployerReview).toBe(true);
    expect(competencyBand(1)).toBe("foundation");
  });
});
