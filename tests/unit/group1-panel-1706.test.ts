import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { computePayrollTotals, payrollItemNet } from "@/lib/payroll-guard";

const approvals = readFileSync("src/lib/approvals.functions.ts", "utf8");
const payrollPage = readFileSync("src/routes/_authenticated/payroll.tsx", "utf8");
const payrollFn = readFileSync("src/lib/payroll.functions.ts", "utf8");
const progression = readFileSync("src/lib/progression.functions.ts", "utf8");
const migration = readFileSync("db/proposed/0028_payroll_approved_immutable.sql", "utf8");

describe("Group 1 panel 17:06 residual triggers", () => {
  it("payroll totals ignore a client-inflated net_pay (hand oracle)", () => {
    // basic 1000 + allow 200 - ded 50 - tax 30 = 1120, whatever net_pay claims.
    expect(
      computePayrollTotals([
        { basic_salary: 1000, allowances: 200, deductions: 50, tax: 30, net_pay: 999999 },
        { basic_salary: 500.25, allowances: 0, deductions: 0.25, tax: 0, net_pay: 0 },
      ]),
    ).toEqual({ gross_total: 1700.25, deductions_total: 80.25, net_total: 1620 });
    expect(payrollItemNet({ basic_salary: 100, allowances: 0, deductions: 10, tax: 5 })).toBe(85);
    expect(() =>
      payrollItemNet({ basic_salary: 10, allowances: 0, deductions: 20, tax: 0 }),
    ).toThrow();
    expect(() =>
      payrollItemNet({ basic_salary: -1, allowances: 0, deductions: 0, tax: 0 }),
    ).toThrow();
  });

  it("approval recomputes totals and never sums stored net_pay", () => {
    expect(approvals).toContain("computePayrollTotals(items)");
    expect(approvals).not.toContain("i.net_pay");
  });

  it("payroll writes are server-only and draft-only; the page never writes", () => {
    expect(payrollPage).not.toMatch(/from\("payroll_(runs|items)"\)\.(insert|update|delete|upsert)/);
    expect(payrollPage).toContain("createPayrollRun");
    expect(payrollPage).toContain("addPayrollItem");
    expect(payrollPage).toContain("removePayrollItem");
    expect(payrollFn).toContain('run.status !== "draft"');
    expect(payrollFn).toContain("run.user_id !== userId");
    expect(payrollFn).toContain("payrollItemNet(data)");
  });

  it("0028 stages the direct-write closure (proposed, not claimed applied)", () => {
    expect(migration).toContain("NEW.net_pay := NEW.basic_salary");
    expect(migration).toContain("Approved payroll runs cannot be changed");
    expect(migration).toContain("trg_guard_payroll_run_immutable");
  });

  it("promotion requires every next-level threshold, not competency alone", () => {
    expect(progression).toContain("next.min_work_hours");
    expect(progression).toContain("next.min_transactions");
    expect(progression).toContain("Math.max(70, Number(next.min_competency_score");
  });

  it("scenario evaluation is quota-bound, anti-steer and NOT_GRADED on bad AI output", () => {
    expect(progression).toContain("max(8000)");
    expect(progression).toContain("untrusted data");
    expect(progression).toContain('operation: "scenario_evaluation"');
    expect(progression).toContain("userId,");
    expect(progression).toContain("nothing was recorded");
    expect(progression).toContain('supabaseAdmin.from("user_scenario_runs")');
  });
});
