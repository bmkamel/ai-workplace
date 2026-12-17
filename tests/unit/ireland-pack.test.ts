import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  IRELAND_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("Ireland country pack (seventh Europe pack)", () => {
  it("resolves by code and aliases, after Germany, the United Kingdom, France, the Netherlands, Spain and Italy", () => {
    expect(getCountryPack("IE")?.code).toBe("IE");
    expect(getCountryPack("irl")?.currency.code).toBe("EUR");
    expect(getCountryPack("أيرلندا")?.code).toBe("IE");
    expect(COUNTRY_PACK_ORDER[24]).toBe("IE");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_PACKS[24].code).toBe("IE");
    expect(EUROPE_PACKS.map((p) => p.code)).toEqual(["DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
  });

  it("carries VAT 23%, review date, official sources and filing calendar", () => {
    expect(IRELAND_PACK.simulation?.vatRatePercent).toBe(23);
    expect(IRELAND_PACK.simulation?.vatInForce).toBe(true);
    expect(IRELAND_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(IRELAND_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(IRELAND_PACK.simulation?.corporateTaxRatePercent).toBe(12.5);
    expect(IRELAND_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(IRELAND_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(IRELAND_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(IRELAND_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(IRELAND_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order, formal Arabic only", () => {
    expect(IRELAND_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporation-tax",
      "payroll-social",
      "labour-end-of-service",
      "e-invoicing",
      "language-workplace",
    ]);
    for (const section of IRELAND_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = IRELAND_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 23% VAT into simulators (net 10,000 -> tax 2,300)", () => {
    const tax = simulationTaxForInvoice("IE", 10000);
    expect(tax).toMatchObject({
      ratePercent: 23,
      tax: 2300,
      gross: 12300,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with Irish answers", () => {
    expect(COUNTRY_TASK_PARAMS.IE.employerSocialPercent).toBe(12.9);
    expect(COUNTRY_TASK_PARAMS.IE.employeeSocialPercent).toBe(5.85);
    const tasks = getCountryTasks("IE");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // 4,000 EUR salary x 12.9% (Class A employer PRSI 11.40% from Oct 2026
    // above EUR 552/week + MyFutureFund employer 1.5%)
    expect(tasks[0].expectedAnswer).toBe(516);
    expect(tasks[0].sourceSectionId).toBe("payroll-social");
    // 40,000 EUR net invoice (10x example salary) x 23% VAT to input account 1150
    expect(tasks[1].expectedAnswer).toBe(9200);
    // Statutory redundancy: 4 years x 2 weeks x EUR 600 cap + 1 bonus week
    expect(tasks[2].expectedAnswer).toBe(5400);
    expect(tasks[2].sourceSectionId).toBe("labour-end-of-service");
    // Bi-monthly VAT3 filed and paid by the 19th of the following month
    expect(tasks[3].expectedAnswer).toBe(19);
    expect(gradeCountryTask("country-ie-invoice-tax", 9200)?.correct).toBe(true);
    expect(gradeCountryTask("country-ie-invoice-tax", 8800)?.correct).toBe(false);
  });
});
