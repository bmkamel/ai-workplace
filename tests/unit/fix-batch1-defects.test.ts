import { describe, expect, it } from "vitest";
import { planInventoryIssue } from "../../src/lib/inventory-valuation";
import { computeMargins, isCostOfSalesAccount } from "../../src/lib/financial-ratios";
import { goodsReceiptJournal, grirClearingDebit } from "../../src/lib/erp-grir";

const layers = [
  { id: "a", remaining_qty: 10, unit_cost: 100 },
  { id: "b", remaining_qty: 10, unit_cost: 200 },
];

describe("inventory valuation (IAS 2)", () => {
  it("rejects LIFO — prohibited under IFRS/IAS 2", () => {
    expect(() => planInventoryIssue(layers, 5, "LIFO")).toThrow(/IAS 2/);
  });

  it("FIFO costs from the oldest layer first", () => {
    const { cogs, updates } = planInventoryIssue(layers, 15, "FIFO");
    expect(cogs).toBe(10 * 100 + 5 * 200);
    expect(updates).toEqual([
      { id: "a", remaining: 0, unitCost: 100 },
      { id: "b", remaining: 5, unitCost: 200 },
    ]);
  });

  it("weighted average leaves remaining stock valued at the average", () => {
    const { cogs, updates } = planInventoryIssue(layers, 10, "AVG");
    const avg = (10 * 100 + 10 * 200) / 20; // 150
    expect(cogs).toBe(10 * avg);
    const remainingValue = updates.reduce((s, u) => s + u.remaining * u.unitCost, 0);
    const remainingQty = updates.reduce((s, u) => s + u.remaining, 0);
    expect(remainingQty).toBeCloseTo(10);
    expect(remainingValue).toBeCloseTo(10 * avg);
    // Not the old FIFO-deduction distortion (which left 10 @ 200 = 2000).
    expect(remainingValue).not.toBeCloseTo(2000);
  });

  it("throws on insufficient quantity", () => {
    expect(() => planInventoryIssue(layers, 21, "FIFO")).toThrow(/Insufficient/);
    expect(() => planInventoryIssue(layers, 21, "AVG")).toThrow(/Insufficient/);
  });
});

describe("profit margins", () => {
  it("gross margin uses cost of sales only, net uses all expenses", () => {
    const m = computeMargins({ revenue: 1000, costOfSales: 600, totalExpense: 900 });
    expect(m.grossMarginPct).toBe(40);
    expect(m.netMarginPct).toBe(10);
    expect(m.grossMarginPct).not.toBe(m.netMarginPct);
  });

  it("identifies cost-of-sales accounts (50xx) only", () => {
    expect(isCostOfSalesAccount("5010")).toBe(true);
    expect(isCostOfSalesAccount("5020")).toBe(true);
    expect(isCostOfSalesAccount("6010")).toBe(false);
    expect(isCostOfSalesAccount("1200")).toBe(false);
  });
});

describe("GR/IR clearing", () => {
  it("MIGO credits GR/IR clearing 2015, not AP 2010", () => {
    const j = goodsReceiptJournal(5000);
    expect(j).toContainEqual({ account_code: "1200", debit: 5000, credit: 0 });
    expect(j).toContainEqual({ account_code: "2015", debit: 0, credit: 5000 });
    expect(j.some((l) => l.account_code === "2010")).toBe(false);
  });

  it("invoice against a PO debits GR/IR for the net; plain FB60 does not", () => {
    expect(grirClearingDebit(true, 5000)).toBe(5000);
    expect(grirClearingDebit(false, 5000)).toBe(0);
  });
});
