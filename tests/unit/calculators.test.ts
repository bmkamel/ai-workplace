import { describe, it, expect } from "vitest";
import { straightLine, decliningBalance, vat, loanPayment } from "@/lib/calculators";

describe("calculators", () => {
  it("straight-line 100,000 cost, 10,000 residual, 5 years = 18,000/yr", () => {
    const rows = straightLine(100000, 10000, 5);
    expect(rows[0].expense).toBe(18000);
    expect(rows[4].bookValue).toBe(10000);
  });
  it("declining balance ends exactly at residual", () => {
    const rows = decliningBalance(100000, 10000, 5);
    expect(rows[0].expense).toBe(40000);
    expect(rows[4].bookValue).toBe(10000);
  });
  it("VAT 5% added to 1,000 = 1,050; extracted from 1,150 at 15% = 150", () => {
    expect(vat(1000, 5, "add").gross).toBe(1050);
    expect(vat(1150, 15, "extract").tax).toBe(150);
  });
  it("zero-interest loan splits evenly", () => {
    expect(loanPayment(12000, 0, 12).payment).toBe(1000);
  });
});

import { previousMonthRange } from "@/lib/growth-public.functions";
describe("monthly challenge", () => {
  it("distinction covers the whole previous month", () => {
    const r = previousMonthRange(new Date("2026-10-06T14:00:00Z"));
    expect(r.label).toBe("2026-09");
    expect(r.start).toBe("2026-09-01T00:00:00.000Z");
    expect(r.end).toBe("2026-10-01T00:00:00.000Z");
  });
});
