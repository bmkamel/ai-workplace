/**
 * Payroll totals are always recomputed from the item components.
 * A stored/client-supplied `net_pay` is never trusted: the panel
 * 2026-12-19 17:06 "inflate approved payroll totals" warning was real
 * because approval summed the client-written net_pay column.
 */
export interface PayrollItemAmounts {
  basic_salary: number;
  allowances: number;
  deductions: number;
  tax: number;
  net_pay?: number;
}

export const PAYROLL_AMOUNT_MAX = 10_000_000;

const cents = (n: number) => Math.round(n * 100);

export function payrollItemNet(item: PayrollItemAmounts): number {
  const parts = [item.basic_salary, item.allowances, item.deductions, item.tax];
  if (!parts.every((n) => Number.isFinite(n) && n >= 0 && n <= PAYROLL_AMOUNT_MAX)) {
    throw new Error("Invalid payroll amounts / مبالغ كشف الرواتب غير صالحة");
  }
  const netCents =
    cents(item.basic_salary) + cents(item.allowances) - cents(item.deductions) - cents(item.tax);
  if (netCents < 0) {
    throw new Error("Payroll net cannot be negative / لا يمكن أن يكون صافي الراتب سالباً");
  }
  return netCents / 100;
}

export function computePayrollTotals(items: PayrollItemAmounts[]) {
  if (!items.length) throw new Error("Run has no employees / لا يوجد موظفون في الكشف");
  let grossCents = 0;
  let dedCents = 0;
  let netCents = 0;
  for (const item of items) {
    const net = payrollItemNet(item);
    grossCents += cents(item.basic_salary) + cents(item.allowances);
    dedCents += cents(item.deductions) + cents(item.tax);
    netCents += cents(net);
  }
  return {
    gross_total: grossCents / 100,
    deductions_total: dedCents / 100,
    net_total: netCents / 100,
  };
}
