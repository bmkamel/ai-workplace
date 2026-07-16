import { describe, it, expect } from "vitest";

type Line = { debit: number; credit: number };

/** Core accounting invariant used across all posting server functions. */
function isBalanced(lines: Line[]): boolean {
  const dr = lines.reduce((s, l) => s + l.debit, 0);
  const cr = lines.reduce((s, l) => s + l.credit, 0);
  return Math.abs(dr - cr) < 0.005;
}

describe("Double-entry invariant", () => {
  it("passes on a balanced sales invoice with VAT", () => {
    // AR 1150, Sales 1000, VAT Output 150
    expect(isBalanced([
      { debit: 1150, credit: 0 },
      { debit: 0, credit: 1000 },
      { debit: 0, credit: 150 },
    ])).toBe(true);
  });

  it("fails when debit != credit", () => {
    expect(isBalanced([
      { debit: 1000, credit: 0 },
      { debit: 0, credit: 999 },
    ])).toBe(false);
  });

  it("passes on 4-line payroll entry", () => {
    // Salary expense 10000, Cash 8500, Income tax payable 1000, Social sec 500
    expect(isBalanced([
      { debit: 10000, credit: 0 },
      { debit: 0, credit: 8500 },
      { debit: 0, credit: 1000 },
      { debit: 0, credit: 500 },
    ])).toBe(true);
  });

  it("handles rounding tolerance under half a cent", () => {
    expect(isBalanced([
      { debit: 100.001, credit: 0 },
      { debit: 0, credit: 100 },
    ])).toBe(true);
  });
});
