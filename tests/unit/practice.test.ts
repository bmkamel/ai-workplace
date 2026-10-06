import { describe, it, expect } from "vitest";
import { BANK_DRILL, adjustedBalances, scoreOrder, scoreEntries, CLOSE_STEPS, CLOSE_ENTRIES } from "../../src/data/practice";

describe("bank reconciliation drill", () => {
  it("balances at 49,500 on both sides when every item is placed correctly", () => {
    const r = adjustedBalances(BANK_DRILL.items.map((i) => ({ amount: i.amount, side: i.answer })), BANK_DRILL.bankBalance, BANK_DRILL.bookBalance);
    expect(r).toEqual({ bank: 49500, books: 49500, balanced: true });
  });
  it("does not balance when the cheque is put on the wrong side", () => {
    const items = BANK_DRILL.items.map((i) => ({ amount: i.amount, side: i.id === "chq" ? ("less_books" as const) : i.answer }));
    expect(adjustedBalances(items, BANK_DRILL.bankBalance, BANK_DRILL.bookBalance).balanced).toBe(false);
  });
});

describe("month-end close drill", () => {
  it("scores all 7 steps when in the correct order", () => {
    expect(scoreOrder(CLOSE_STEPS.map((s) => s.id))).toBe(7);
  });
  it("scores depreciation entry only with Dr depreciation expense / Cr accumulated depreciation", () => {
    expect(scoreEntries({ e4: { debit: "dep_exp", credit: "acc_dep" } })).toBe(1);
    expect(scoreEntries({ e4: { debit: "acc_dep", credit: "dep_exp" } })).toBe(0);
    expect(CLOSE_ENTRIES).toHaveLength(4);
  });
});
