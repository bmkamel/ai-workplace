import { describe, it, expect } from "vitest";
import { computePayslip, computeEndOfService, type Employee } from "@/lib/payroll-engine";

const emp: Employee = {
  id: "e1", name_en: "Ahmed", name_ar: "أحمد",
  basic_salary: 10000, housing_allowance: 2500, transport_allowance: 500, other_allowances: 0,
  gosi_rate_employee: 9.75, gosi_rate_employer: 11.75, start_date: "2020-01-01",
};

describe("Payroll Engine", () => {
  it("computes KSA payslip with GOSI", () => {
    const p = computePayslip(emp);
    expect(p.gross_salary).toBe(13000);
    expect(p.gosi_employee).toBe(1218.75);
    expect(p.gosi_employer).toBe(1468.75);
    expect(p.net_salary).toBe(11781.25);
    expect(p.total_cost).toBe(14468.75);
  });

  it("end of service: 8 years = 5*(10k/3) + 3*(10k/2)", () => {
    const eos = computeEndOfService(10000, 8);
    expect(eos).toBeCloseTo(16666.67 + 15000, 1);
  });

  it("end of service: 0 years = 0", () => {
    expect(computeEndOfService(10000, 0)).toBe(0);
  });
});
