import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  GERMANY_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("Germany country pack (first Europe pack)", () => {
  it("resolves by code and aliases, after the 18 Arab packs", () => {
    expect(getCountryPack("DE")?.code).toBe("DE");
    expect(getCountryPack("deutschland")?.currency.code).toBe("EUR");
    expect(getCountryPack("ألمانيا")?.code).toBe("DE");
    expect(COUNTRY_PACK_ORDER[18]).toBe("DE");
    expect(COUNTRY_PACKS).toHaveLength(19);
    expect(COUNTRY_PACKS[18].code).toBe("DE");
    expect(EUROPE_PACKS).toEqual([GERMANY_PACK]);
  });

  it("carries VAT 19%, review date, official sources and filing calendar", () => {
    expect(GERMANY_PACK.simulation?.vatRatePercent).toBe(19);
    expect(GERMANY_PACK.simulation?.vatInForce).toBe(true);
    expect(GERMANY_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(GERMANY_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(GERMANY_PACK.simulation?.corporateTaxRatePercent).toBe(15.825);
    expect(GERMANY_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(GERMANY_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(GERMANY_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(GERMANY_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(GERMANY_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order", () => {
    expect(GERMANY_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporate-trade-tax",
      "payroll-social",
      "labour-end-of-service",
      "e-invoicing",
      "language-workplace",
    ]);
    for (const section of GERMANY_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = GERMANY_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 19% VAT into simulators (net 10,000 -> tax 1,900)", () => {
    const tax = simulationTaxForInvoice("DE", 10000);
    expect(tax).toMatchObject({
      ratePercent: 19,
      tax: 1900,
      gross: 11900,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with German answers", () => {
    expect(COUNTRY_TASK_PARAMS.DE.employerSocialPercent).toBe(21.15);
    const tasks = getCountryTasks("DE");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // 4,000 EUR salary x 21.15% employer social share (2026, avg health add-on)
    expect(tasks[0].expectedAnswer).toBe(846);
    expect(tasks[0].sourceSectionId).toBe("payroll-social");
    // 40,000 EUR net invoice x 19% VAT to input account 1150
    expect(tasks[1].expectedAnswer).toBe(7600);
    // Section 1a KSchG offer: 4,000 x 0.5 month/year x 4 years
    expect(tasks[2].expectedAnswer).toBe(8000);
    expect(tasks[2].sourceSectionId).toBe("labour-end-of-service");
    // Advance VAT return due by the 10th day after period end
    expect(tasks[3].expectedAnswer).toBe(10);
    expect(gradeCountryTask("country-de-invoice-tax", 7600)?.correct).toBe(true);
    expect(gradeCountryTask("country-de-invoice-tax", 1400)?.correct).toBe(false);
  });
});
