import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  SPAIN_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("Spain country pack (fifth Europe pack)", () => {
  it("resolves by code and aliases, after Germany, the United Kingdom, France and the Netherlands", () => {
    expect(getCountryPack("ES")?.code).toBe("ES");
    expect(getCountryPack("esp")?.currency.code).toBe("EUR");
    expect(getCountryPack("إسبانيا")?.code).toBe("ES");
    expect(COUNTRY_PACK_ORDER[22]).toBe("ES");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_PACKS[22].code).toBe("ES");
    expect(EUROPE_PACKS.map((p) => p.code)).toEqual(["DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
  });

  it("carries IVA 21%, review date, official sources and filing calendar", () => {
    expect(SPAIN_PACK.simulation?.vatRatePercent).toBe(21);
    expect(SPAIN_PACK.simulation?.vatInForce).toBe(true);
    expect(SPAIN_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(SPAIN_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(SPAIN_PACK.simulation?.corporateTaxRatePercent).toBe(25);
    expect(SPAIN_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(SPAIN_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(SPAIN_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(SPAIN_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(SPAIN_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order, formal Arabic only", () => {
    expect(SPAIN_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporation-tax",
      "payroll-social",
      "labour-end-of-service",
      "e-invoicing",
      "language-workplace",
    ]);
    for (const section of SPAIN_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = SPAIN_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 21% IVA into simulators (net 10,000 -> tax 2,100)", () => {
    const tax = simulationTaxForInvoice("ES", 10000);
    expect(tax).toMatchObject({
      ratePercent: 21,
      tax: 2100,
      gross: 12100,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with Spanish answers", () => {
    expect(COUNTRY_TASK_PARAMS.ES.employerSocialPercent).toBe(30.65);
    expect(COUNTRY_TASK_PARAMS.ES.employeeSocialPercent).toBe(6.5);
    const tasks = getCountryTasks("ES");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // 3,000 EUR salary x 30.65% employer Seguridad Social (before AT/EP)
    expect(tasks[0].expectedAnswer).toBe(919.5);
    expect(tasks[0].sourceSectionId).toBe("payroll-social");
    // 30,000 EUR net invoice (10x example salary) x 21% IVA to input account 1150
    expect(tasks[1].expectedAnswer).toBe(6300);
    // Unfair dismissal: 33 days per year (1.1 months) x 4 years x 3,000
    expect(tasks[2].expectedAnswer).toBe(13200);
    expect(tasks[2].sourceSectionId).toBe("labour-end-of-service");
    // Modelo 303 first quarter filed by 20 April
    expect(tasks[3].expectedAnswer).toBe(20);
    expect(gradeCountryTask("country-es-invoice-tax", 6300)?.correct).toBe(true);
    expect(gradeCountryTask("country-es-invoice-tax", 6000)?.correct).toBe(false);
  });
});
