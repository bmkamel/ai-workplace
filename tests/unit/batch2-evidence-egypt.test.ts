import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EGYPT_PACK,
  SAUDI_PACK,
  UAE_PACK,
  getCountryPack,
  sortByCountryPackOrder,
} from "../../src/data/country-packs";
import {
  parsePracticeKey,
  practiceChallengeKey,
  practiceCompetencyRows,
  summarizePracticeEvidence,
  type PracticeAttemptRow,
} from "../../src/lib/practice-evidence";
import { buildExperienceCertificate } from "../../src/lib/experience-certificate";

describe("Egypt country pack (first in rollout order)", () => {
  it("resolves by code/aliases with EGP and VAT 14%", () => {
    expect(getCountryPack("EG")?.code).toBe("EG");
    expect(getCountryPack("مصر")?.currency.code).toBe("EGP");
    expect(getCountryPack("egypt")?.currency.symbol).toBe("ج.م");
    const vat = EGYPT_PACK.sections.find((s) => s.id === "vat");
    expect(vat?.points[0].en).toContain("14%");
    expect(vat?.points.some((p) => p.en.includes("500,000"))).toBe(true);
  });
  it("covers income/corporate tax, social insurance, labour and ETA e-invoicing", () => {
    expect(EGYPT_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "income-corporate-tax",
      "payroll-social-insurance",
      "e-invoicing-eta",
      "accounting-records-audit",
      "work-language",
    ]);
    const all = EGYPT_PACK.sections.flatMap((s) => s.points.map((p) => p.en)).join(" ");
    expect(all).toContain("22.5%");
    expect(all).toContain("27.5%");
    expect(all).toContain("18.75%");
    expect(all).toContain("11%");
    expect(all).toContain("Labour Law 14/2025");
    expect(all).toContain("ETA");
    expect(EGYPT_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
    expect(EGYPT_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(EGYPT_PACK.sources.length).toBeGreaterThanOrEqual(4);
    expect(EGYPT_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(EGYPT_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(EGYPT_PACK.sections.every((s) => s.points.every((p) => p.ar && p.en))).toBe(true);
  });
  it("pack order is Egypt, Saudi, UAE, then rest of Gulf", () => {
    expect(COUNTRY_PACKS.slice(0, 3).map((p) => p.code)).toEqual(["EG", "SA", "AE"]);
    expect([...COUNTRY_PACK_ORDER]).toEqual(["EG", "SA", "AE", "KW", "QA", "OM", "BH", "JO", "LB", "SY", "IQ", "YE", "PS", "LY", "TN", "DZ", "MA", "SD", "DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
    const sorted = sortByCountryPackOrder([
      { code: "AE", name_en: "United Arab Emirates" },
      { code: "US", name_en: "United States" },
      { code: "EG", name_en: "Egypt" },
      { code: "KW", name_en: "Kuwait" },
      { code: "SA", name_en: "Saudi Arabia" },
    ]);
    expect(sorted.map((c) => c.code)).toEqual(["EG", "SA", "AE", "KW", "US"]);
  });
  it("Saudi/UAE deepened to the same standard (e-invoicing + exact payroll)", () => {
    expect(SAUDI_PACK.sections.map((s) => s.id)).toContain("e-invoicing-zatca");
    expect(UAE_PACK.sections.map((s) => s.id)).toContain("e-invoicing");
    const saudi = SAUDI_PACK.sections.flatMap((s) => s.points.map((p) => p.en)).join(" ");
    expect(saudi).toContain("9.75%");
    expect(saudi).toContain("45,000");
    const uae = UAE_PACK.sections.flatMap((s) => s.points.map((p) => p.en)).join(" ");
    expect(uae).toContain("Peppol");
    expect(uae).toContain("2027");
    for (const pack of [EGYPT_PACK, SAUDI_PACK, UAE_PACK]) {
      expect(pack.sections.length).toBeGreaterThanOrEqual(4);
      expect(pack.filingCalendar.length).toBeGreaterThanOrEqual(5);
      expect(pack.sources.length).toBeGreaterThanOrEqual(3);
      expect(pack.coaNotes.length).toBeGreaterThanOrEqual(2);
    }
  });
});

const row = (
  key: string,
  score: number,
  created_at: string,
  payload: Record<string, unknown> = {},
): PracticeAttemptRow => ({
  challenge_key: key,
  score,
  max_score: 100,
  passed: score >= 70,
  created_at,
  payload,
});

describe("practice evidence summary", () => {
  it("keys round-trip and non-practice rows are ignored", () => {
    expect(parsePracticeKey(practiceChallengeKey("email", "invoice-reminder"))).toEqual({
      kind: "email",
      itemId: "invoice-reminder",
    });
    expect(parsePracticeKey("mini:mcq:1")).toBeNull();
    const s = summarizePracticeEvidence([row("other:1", 100, "2026-12-01T00:00:00Z")]);
    expect(s.totalAttempts).toBe(0);
  });
  it("best score, attempts, pass and dates per item; pressure self-reported", () => {
    const s = summarizePracticeEvidence([
      row("practice:email:invoice-reminder", 55, "2026-12-01T10:00:00Z", {
        title_ar: "متابعة فاتورة متأخرة",
        title_en: "Overdue invoice follow-up",
        detail: "foundation",
      }),
      row("practice:email:invoice-reminder", 92, "2026-12-03T10:00:00Z", {
        title_ar: "متابعة فاتورة متأخرة",
        title_en: "Overdue invoice follow-up",
      }),
      row("practice:excel:sales-vat-summary", 100, "2026-12-04T10:00:00Z", {
        title_en: "Sales & VAT summary",
      }),
      row("practice:pressure:close-m2", 83, "2026-12-05T10:00:00Z", {
        title_en: "Virtual month 2 close",
        detail: "month-end-close",
      }),
      row("practice:pressure:audit-vat-d17", 33, "2026-12-06T10:00:00Z", {
        title_en: "Surprise audit: VAT",
        detail: "surprise-audit",
      }),
    ]);
    expect(s.totalAttempts).toBe(5);
    expect(s.itemsAttempted).toBe(4);
    expect(s.itemsPassed).toBe(3);
    const email = s.items.find((i) => i.kind === "email")!;
    expect(email.bestScore).toBe(92);
    expect(email.latestScore).toBe(92);
    expect(email.attempts).toBe(2);
    expect(email.passed).toBe(true);
    expect(email.firstAttemptAt).toContain("2026-12-01");
    expect(email.lastAttemptAt).toContain("2026-12-03");
    expect(email.selfReported).toBe(false);
    const pressure = s.byKind.find((k) => k.kind === "pressure")!;
    expect(pressure.itemsPassed).toBe(1);
    expect(pressure.bestScore).toBe(83);
    expect(s.items.filter((i) => i.kind === "pressure").every((i) => i.selfReported)).toBe(true);
    const comps = practiceCompetencyRows(s);
    expect(comps.map((c) => c.kind)).toEqual(["email", "excel", "pressure"]);
    expect(comps.find((c) => c.kind === "pressure")?.selfReported).toBe(true);
  });
  it("surfaces task-first stages as one competency item per unit", () => {
    const s = summarizePracticeEvidence([
      row("task-first:uae-supplier-vat-v1:guided", 80, "2026-12-10T09:00:00Z", { title_en: "Guided" }),
      row("task-first:uae-supplier-vat-v1:transfer", 90, "2026-12-11T09:00:00Z", { title_en: "Transfer" }),
      row("task-first:uae-supplier-vat-v1:review", 95, "2026-12-12T09:00:00Z", { title_en: "Review" }),
      row("task-first:uae-supplier-vat-v1:explanation", 85, "2026-12-13T09:00:00Z", { title_en: "Explanation" }),
      row("task-first:uae-supplier-vat-v1:hint", 100, "2026-12-13T08:00:00Z"),
    ]);
    expect(s.totalAttempts).toBe(4);
    expect(s.itemsAttempted).toBe(1);
    expect(s.itemsPassed).toBe(1);
    expect(s.items[0]).toMatchObject({ kind: "interactive", itemId: "uae-supplier-vat-v1", attempts: 4, bestScore: 95, passed: true });
    expect(practiceCompetencyRows(s)).toHaveLength(1);
    expect(parsePracticeKey("task-first:uae-supplier-vat-v1:hint")).toBeNull();
  });
  it("certificate includes practice competencies, scores and dates honestly", () => {
    const practiceEvidence = summarizePracticeEvidence([
      row("practice:excel:payroll-net", 80, "2026-12-10T09:00:00Z", {
        title_ar: "صافي الرواتب",
        title_en: "Payroll net",
      }),
    ]);
    const cert = buildExperienceCertificate({
      summary: {
        completed_tasks: 4, journal_entries: 6, invoices: 2, emails: 1,
        meetings: 1, reviews: 1, certificates: 1, work_hours: "8.0",
      },
      competencies: [
        {
          current_level: 3, accuracy_score: 85, evidence_count: 7,
          last_updated: "2026-12-09T00:00:00Z",
          competencies: { name_en: "Journal entries", name_ar: "القيود اليومية", category: "accounting" },
        },
      ],
      certificates: [
        { id: "1", title_en: "Workspace", title_ar: "المكتب", reference_no: "BMK-X", issued_at: "2026-12-11T00:00:00Z" },
      ],
      progression: [],
      practiceEvidence,
    });
    expect(cert.evidence.practiceAttempts).toBe(1);
    expect(cert.evidence.practiceItemsPassed).toBe(1);
    expect(cert.practiceCompetencies[0].name_en).toContain("Excel");
    expect(cert.practiceCompetencies[0].bestScore).toBe(80);
    expect(cert.practiceCompetencies[0].lastAttemptAt).toContain("2026-12-10");
    expect(cert.practiceEvidence.items[0].title.ar).toBe("صافي الرواتب");
    expect(cert.testedCompetencies[0].accuracyScore).toBe(85);
    expect(cert.certificates[0].issued_at).toContain("2026-12-11");
    expect(cert.honesty.en).toContain("Not external accreditation");
  });
  it("empty evidence stays empty (no fabricated competencies)", () => {
    const cert = buildExperienceCertificate({
      summary: {
        completed_tasks: 0, journal_entries: 0, invoices: 0, emails: 0,
        meetings: 0, reviews: 0, certificates: 0, work_hours: 0,
      },
      competencies: [],
      certificates: [],
      progression: [],
    });
    expect(cert.practiceCompetencies).toEqual([]);
    expect(cert.evidence.practiceAttempts).toBe(0);
    expect(cert.readyForEmployerReview).toBe(false);
  });
});
