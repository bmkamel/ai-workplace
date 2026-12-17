import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  FRANCE_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("France country pack (third Europe pack)", () => {
  it("resolves by code and aliases, after Germany and the United Kingdom", () => {
    expect(getCountryPack("FR")?.code).toBe("FR");
    expect(getCountryPack("fra")?.currency.code).toBe("EUR");
    expect(getCountryPack("فرنسا")?.code).toBe("FR");
    expect(COUNTRY_PACK_ORDER[20]).toBe("FR");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_PACKS[20].code).toBe("FR");
    expect(EUROPE_PACKS.map((p) => p.code)).toEqual(["DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
  });

  it("carries TVA 20%, review date, official sources and filing calendar", () => {
    expect(FRANCE_PACK.simulation?.vatRatePercent).toBe(20);
    expect(FRANCE_PACK.simulation?.vatInForce).toBe(true);
    expect(FRANCE_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(FRANCE_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(FRANCE_PACK.simulation?.corporateTaxRatePercent).toBe(25);
    expect(FRANCE_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(FRANCE_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(FRANCE_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(FRANCE_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(FRANCE_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order, formal Arabic only", () => {
    expect(FRANCE_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporation-tax",
      "payroll-social",
      "labour-end-of-service",
      "e-invoicing",
      "language-workplace",
    ]);
    for (const section of FRANCE_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = FRANCE_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 20% TVA into simulators (net 10,000 -> tax 2,000)", () => {
    const tax = simulationTaxForInvoice("FR", 10000);
    expect(tax).toMatchObject({
      ratePercent: 20,
      tax: 2000,
      gross: 12000,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with French answers", () => {
    expect(COUNTRY_TASK_PARAMS.FR.employerSocialPercent).toBe(42);
    const tasks = getCountryTasks("FR");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // 3,000 EUR gross x ~42% employer contributions (training rate)
    expect(tasks[0].expectedAnswer).toBe(1260);
    expect(tasks[0].sourceSectionId).toBe("payroll-social");
    // 30,000 EUR net invoice x 20% TVA to input account 1150
    expect(tasks[1].expectedAnswer).toBe(6000);
    // Statutory dismissal indemnity: quarter month/year x 4 years x 3,000
    expect(tasks[2].expectedAnswer).toBe(3000);
    expect(tasks[2].sourceSectionId).toBe("labour-end-of-service");
    // DSN due by the 15th of the following month under 50 staff
    expect(tasks[3].expectedAnswer).toBe(15);
    expect(gradeCountryTask("country-fr-invoice-tax", 6000)?.correct).toBe(true);
    expect(gradeCountryTask("country-fr-invoice-tax", 5700)?.correct).toBe(false);
  });
});
