import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  EUROPE_PACKS,
  UNITED_KINGDOM_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASK_PARAMS, getCountryTasks, gradeCountryTask } from "../../src/data/country-tasks";

describe("United Kingdom country pack (second Europe pack)", () => {
  it("resolves by code and aliases, after Germany in rollout order", () => {
    expect(getCountryPack("GB")?.code).toBe("GB");
    expect(getCountryPack("uk")?.currency.code).toBe("GBP");
    expect(getCountryPack("بريطانيا")?.code).toBe("GB");
    expect(COUNTRY_PACK_ORDER[19]).toBe("GB");
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_PACKS[19].code).toBe("GB");
    expect(EUROPE_PACKS.map((p) => p.code)).toEqual(["DE", "GB", "FR", "NL", "ES", "IT", "IE"]);
  });

  it("carries VAT 20%, review date, official sources and filing calendar", () => {
    expect(UNITED_KINGDOM_PACK.simulation?.vatRatePercent).toBe(20);
    expect(UNITED_KINGDOM_PACK.simulation?.vatInForce).toBe(true);
    expect(UNITED_KINGDOM_PACK.simulation?.inputVatAccount).toBe("1150");
    expect(UNITED_KINGDOM_PACK.simulation?.outputVatAccount).toBe("2050");
    expect(UNITED_KINGDOM_PACK.simulation?.corporateTaxRatePercent).toBe(25);
    expect(UNITED_KINGDOM_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(UNITED_KINGDOM_PACK.sources.length).toBeGreaterThanOrEqual(5);
    expect(UNITED_KINGDOM_PACK.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
    expect(UNITED_KINGDOM_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(UNITED_KINGDOM_PACK.coaNotes.length).toBeGreaterThanOrEqual(3);
  });

  it("has the deep-pack sections in task-builder order, formal Arabic only", () => {
    expect(UNITED_KINGDOM_PACK.sections.map((s) => s.id)).toEqual([
      "vat",
      "corporation-tax",
      "payroll-nics",
      "labour-redundancy",
      "e-invoicing-mtd",
      "language-workplace",
    ]);
    for (const section of UNITED_KINGDOM_PACK.sections) {
      expect(section.points.length).toBeGreaterThanOrEqual(2);
      for (const point of section.points) {
        expect(point.ar.length).toBeGreaterThan(0);
        expect(point.en.length).toBeGreaterThan(0);
      }
    }
    const allAr = UNITED_KINGDOM_PACK.sections.flatMap((s) => s.points.map((p) => p.ar)).join(" ");
    expect(allAr).toContain("مساعدك الذكي");
    expect(allAr).not.toContain("يا زميلي");
  });

  it("injects 20% VAT into simulators (net 10,000 -> tax 2,000)", () => {
    const tax = simulationTaxForInvoice("GB", 10000);
    expect(tax).toMatchObject({
      ratePercent: 20,
      tax: 2000,
      gross: 12000,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
  });

  it("generates four assessed tasks with UK answers above NIC thresholds", () => {
    expect(COUNTRY_TASK_PARAMS.GB.employerSocialPercent).toBe(15);
    expect(COUNTRY_TASK_PARAMS.GB.employerThresholdMonthly).toBe(417);
    const tasks = getCountryTasks("GB");
    expect(tasks.map((t) => t.kind)).toEqual([
      "payroll-social",
      "invoice-tax",
      "end-of-service",
      "filing-deadline",
    ]);
    // (4,000 - 417) GBP x 15% employer NICs; the threshold is not charged
    expect(tasks[0].expectedAnswer).toBe(537.45);
    expect(tasks[0].scenario.en).toContain("417");
    expect(tasks[0].sourceSectionId).toBe("payroll-nics");
    // 40,000 GBP net invoice x 20% VAT to input account 1150
    expect(tasks[1].expectedAnswer).toBe(8000);
    // Statutory redundancy: 751 GBP weekly cap x 1 week/year x 4 years
    expect(tasks[2].expectedAnswer).toBe(3004);
    expect(tasks[2].sourceSectionId).toBe("labour-redundancy");
    // VAT return due one month and 7 days after period end
    expect(tasks[3].expectedAnswer).toBe(37);
    expect(gradeCountryTask("country-gb-invoice-tax", 8000)?.correct).toBe(true);
    expect(gradeCountryTask("country-gb-invoice-tax", 7600)?.correct).toBe(false);
  });
});
