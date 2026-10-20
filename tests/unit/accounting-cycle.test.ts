import { it, expect } from "vitest";
import { CYCLE_ENTRIES, cycleEntryCorrect, cycleTrialBalance } from "../../src/data/accounting-cycle";
it("ties the adjusted bank, expense, capital and revenue to one balanced case", () => {
  const answers = Object.fromEntries(CYCLE_ENTRIES.map((e) => [e.id, { debit: e.debit, credit: e.credit }]));
  const rows = cycleTrialBalance(answers);
  expect(rows.map((r) => [r.id, r.debit, r.credit])).toEqual([["bank", 11850, 0], ["capital", 0, 10000], ["revenue", 0, 2000], ["expense", 150, 0]]);
  expect(rows.reduce((s, r) => s + r.debit - r.credit, 0)).toBe(0);
});
it("does not mistake a balanced reversed adjustment for correct accounting", () => expect(cycleEntryCorrect("charge", { debit: "bank", credit: "expense" })).toBe(false));