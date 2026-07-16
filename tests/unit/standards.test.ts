import { describe, it, expect } from "vitest";

/** Statement of Financial Position balance check: A = L + E. */
function balanceSheetBalances(assets: number, liabilities: number, equity: number): boolean {
  return Math.abs(assets - (liabilities + equity)) < 0.01;
}

/** Retained earnings roll-forward: RE_end = RE_start + Net Income - Dividends. */
function retainedEarnings(start: number, netIncome: number, dividends: number): number {
  return start + netIncome - dividends;
}

describe("IFRS aggregation rules", () => {
  it("BS balances when A = L + E", () => {
    expect(balanceSheetBalances(500000, 200000, 300000)).toBe(true);
  });

  it("BS fails when unbalanced", () => {
    expect(balanceSheetBalances(500000, 200000, 250000)).toBe(false);
  });

  it("Retained earnings rolls forward correctly", () => {
    expect(retainedEarnings(100000, 50000, 20000)).toBe(130000);
  });
});
