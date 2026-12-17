import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  ITALY_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("Italy country pack (sixth Europe pack)", () => {
  it("resolves by code and aliases, after Germany, the United Kingdom, France, the Netherlands and Spain", () => {
    expect(getCountryPack("IT")?.code).toBe("IT");
    expect(getCountryPack("ita")?.currency.code).toBe("EUR");
    expect(getCountryPack("إيطاليا")?.code).toBe("IT");
    expect(COUNTRY_PACK_ORDER[23]).toBe("IT");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_PACKS[23].code).toBe("IT");
    expect(EUROPE_PACKS.map((p) => p.code)).toEqual(["DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
  });

  it("carries IVA 22%, review date, official sources and filing calendar", () => {
    expect(ITALY_PACK.simulation?.vatRatePercent).toBe(22);
    expect(ITALY_PACK.simulation?.vatInForce).toBe(true);
    expect(ITALY_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(ITALY_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(ITALY_PACK.simulation?.corporateTaxRatePercent).toBe(24);
    expect(ITALY_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(ITALY_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(ITALY_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(ITALY_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(ITALY_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order, formal Arabic only", () => {
    expect(ITALY_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporation-tax",
      "payroll-social",
      "labour-end-of-service",
      "e-invoicing",
      "language-workplace",
    ]);
    for (const section of ITALY_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = ITALY_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 22% IVA into simulators (net 10,000 -> tax 2,200)", () => {
    const tax = simulationTaxForInvoice("IT", 10000);
    expect(tax).toMatchObject({
      ratePercent: 22,
      tax: 2200,
      gross: 12200,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with Italian answers", () => {
    expect(COUNTRY_TASK_PARAMS.IT.employerSocialPercent).toBe(30.11);
    expect(COUNTRY_TASK_PARAMS.IT.employeeSocialPercent).toBe(9.19);
    const tasks = getCountryTasks("IT");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // 3,000 EUR salary x 30.11% employer INPS (commerce/services, before INAIL)
    expect(tasks[0].expectedAnswer).toBe(903.3);
    expect(tasks[0].sourceSectionId).toBe("payroll-social");
    // 30,000 EUR net invoice (10x example salary) x 22% IVA to input account 1150
    expect(tasks[1].expectedAnswer).toBe(6600);
    // TFR: annual pay / 13.5 per year = 12/13.5 months x 4 years x 3,000
    expect(tasks[2].expectedAnswer).toBe(10666.67);
    expect(tasks[2].sourceSectionId).toBe("labour-end-of-service");
    // INPS/IRPEF paid via F24 by the 16th of the following month
    expect(tasks[3].expectedAnswer).toBe(16);
    expect(gradeCountryTask("country-it-invoice-tax", 6600)?.correct).toBe(true);
    expect(gradeCountryTask("country-it-invoice-tax", 6300)?.correct).toBe(false);
  });
});
