import { describe, expect, it } from "vitest";
import { EXCEL_CURRICULUM } from "@/data/excel-curriculum";
import { formulaMatches, gradeExcelModule, parseCourseValues } from "@/lib/excel-course";
import { buildAiQuotaStatus, isDailyLimitError, surfaceForCall } from "@/lib/ai-quota-status";
import { countryAccess, entitledSimulationProfile, entitlementFromPrimary } from "@/lib/country-entitlement";
import { COUNTRY_PACKS } from "@/data/country-packs";
import { COUNTRY_TASKS } from "@/data/country-tasks";

const mod = (id: string) => EXCEL_CURRICULUM.find((m) => m.id === id)!;

describe("Excel course grading", () => {
  it("passes only with correct values and a formula using the taught function", () => {
    const m = mod("tables-basics");
    const full = gradeExcelModule(m, "total,60000\naverage,15000\nmax,25000", "=SUM(B2:B5)");
    expect(full.score).toBe(100);
    expect(full.passed).toBe(true);
  });
  it("gives clear feedback and no pass for a wrong value without a formula", () => {
    const m = mod("tables-basics");
    const g = gradeExcelModule(m, "total,61000\naverage,15000\nmax,25000", "60000");
    expect(g.values.find((v) => v.key === "total")?.passed).toBe(false);
    expect(g.formulaOk).toBe(false);
    expect(g.passed).toBe(false);
    expect(g.feedback.length).toBeGreaterThanOrEqual(2);
  });
  it("reads ordered values, Arabic digits and thousands separators", () => {
    expect(parseCourseValues(mod("tables-basics"), "٦٠٬٠٠٠\n15,000\n25000")).toEqual({ total: 60000, average: 15000, max: 25000 });
  });
  it("accepts a lookup function for the lookup module and rejects typed numbers", () => {
    expect(formulaMatches(mod("lookup-clean"), "=xlookup(A2, P:P, Q:Q) * B2")).toBe(true);
    expect(formulaMatches(mod("lookup-clean"), "=4500")).toBe(false);
    expect(formulaMatches(mod("formulas-core"), "=B2*0.05")).toBe(true);
  });
});

describe("AI allowance status", () => {
  it("counts usage per surface and reports the remaining daily allowance", () => {
    const s = buildAiQuotaStatus({
      tier: "free_launch", dailyLimit: 200, usedToday: 3, usedThisMonth: 10, planEnforced: false,
      calls: [
        { agent_code: "interview", operation: "interview_question" },
        { agent_code: "cv_writer", operation: "chat" },
        { agent_code: "3f1c", operation: "assistant_message" },
      ],
    });
    expect(s.remainingToday).toBe(197);
    expect(s.bySurface).toMatchObject({ interview: 1, cv: 1, assistant: 1, manager: 0 });
    expect(s.limitReached).toBe(false);
    expect(s.planEnforced).toBe(false);
  });
  it("reports the limit as reached at the daily limit, never a negative remainder", () => {
    const s = buildAiQuotaStatus({ tier: "free_launch", dailyLimit: 200, usedToday: 250, usedThisMonth: 250, planEnforced: false, calls: [] });
    expect(s.remainingToday).toBe(0);
    expect(s.limitReached).toBe(true);
  });
  it("recognises the gateway limit error and maps manager chat", () => {
    expect(isDailyLimitError("Daily AI limit reached (200/day)")).toBe(true);
    expect(isDailyLimitError("network error")).toBe(false);
    expect(surfaceForCall("senior_accountant", "workforce_chat")).toBe("manager");
  });
});

describe("Country entitlement is one shared gate", () => {
  it("unlocks every published pack during the free launch", () => {
    const e = entitlementFromPrimary("EG");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_TASKS).toHaveLength(147);
    for (const p of COUNTRY_PACKS) expect(countryAccess(e, p.code).allowed).toBe(true);
    expect(entitledSimulationProfile(e, "SA")).toMatchObject({ locked: false });
  });
  it("locks non-primary packs and their tax injection once paid plans are on", () => {
    const e = entitlementFromPrimary("EG");
    expect(entitledSimulationProfile(e, "EG", true).locked).toBe(false);
    expect(entitledSimulationProfile(e, "SA", true)).toEqual({ locked: true, profile: null });
    expect(entitledSimulationProfile({ primaryCountryCode: "EG", addonCountryCodes: ["SA"] }, "SA", true).locked).toBe(false);
  });
});
