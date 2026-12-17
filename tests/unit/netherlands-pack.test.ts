import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  NETHERLANDS_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("Netherlands country pack (fourth Europe pack)", () => {
  it("resolves by code and aliases, after Germany, the United Kingdom and France", () => {
    expect(getCountryPack("NL")?.code).toBe("NL");
    expect(getCountryPack("nld")?.currency.code).toBe("EUR");
    expect(getCountryPack("هولندا")?.code).toBe("NL");
    expect(COUNTRY_PACK_ORDER[21]).toBe("NL");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_PACKS[21].code).toBe("NL");
    expect(EUROPE_PACKS.map((p) => p.code)).toEqual(["DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
  });

  it("carries btw 21%, review date, official sources and filing calendar", () => {
    expect(NETHERLANDS_PACK.simulation?.vatRatePercent).toBe(21);
    expect(NETHERLANDS_PACK.simulation?.vatInForce).toBe(true);
    expect(NETHERLANDS_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(NETHERLANDS_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(NETHERLANDS_PACK.simulation?.corporateTaxRatePercent).toBe(25.8);
    expect(NETHERLANDS_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(NETHERLANDS_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(NETHERLANDS_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(NETHERLANDS_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(NETHERLANDS_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order, formal Arabic only", () => {
    expect(NETHERLANDS_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporation-tax",
      "payroll-social",
      "labour-end-of-service",
      "e-invoicing",
      "language-workplace",
    ]);
    for (const section of NETHERLANDS_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = NETHERLANDS_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 21% btw into simulators (net 10,000 -> tax 2,100)", () => {
    const tax = simulationTaxForInvoice("NL", 10000);
    expect(tax).toMatchObject({
      ratePercent: 21,
      tax: 2100,
      gross: 12100,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with Dutch answers", () => {
    expect(COUNTRY_TASK_PARAMS.NL.employerSocialPercent).toBe(20);
    const tasks = getCountryTasks("NL");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // 4,000 EUR salary x ~20% employer WW/WIA/Zvw (training rate)
    expect(tasks[0].expectedAnswer).toBe(800);
    expect(tasks[0].sourceSectionId).toBe("payroll-social");
    // 40,000 EUR net invoice x 21% btw to input account 1150
    expect(tasks[1].expectedAnswer).toBe(8400);
    // Transition payment: one third of a month per year x 4 years x 4,000
    expect(tasks[2].expectedAnswer).toBe(5333.33);
    expect(tasks[2].sourceSectionId).toBe("labour-end-of-service");
    // Quarterly btw return by the last day of the month after the quarter
    expect(tasks[3].expectedAnswer).toBe(30);
    expect(gradeCountryTask("country-nl-invoice-tax", 8400)?.correct).toBe(true);
    expect(gradeCountryTask("country-nl-invoice-tax", 8000)?.correct).toBe(false);
  });
});
