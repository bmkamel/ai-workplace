import { it, expect } from "vitest";
import { JournalInput } from "../../src/lib/journal-validation";
const base = { entry_date: "2026-10-20", description: "Training journal", lines: [
  { account_id: "11111111-1111-4111-8111-111111111111", debit: 100, credit: 0 },
  { account_id: "22222222-2222-4222-8222-222222222222", debit: 0, credit: 100 },
] };
it("accepts a balanced journal in cents", () => expect(JournalInput.safeParse(base).success).toBe(true));
it("rejects a one-cent imbalance", () => expect(JournalInput.safeParse({ ...base, lines: [base.lines[0], { ...base.lines[1], credit: 99.99 }] }).success).toBe(false));
it("rejects both sides on the same line", () => expect(JournalInput.safeParse({ ...base, lines: base.lines.map((l) => ({ ...l, debit: 100, credit: 100 })) }).success).toBe(false));
it("rejects impossible dates", () => expect(JournalInput.safeParse({ ...base, entry_date: "2026-02-30" }).success).toBe(false));
it("rejects nonfinite amounts", () => expect(JournalInput.safeParse({ ...base, lines: [{ ...base.lines[0], debit: Infinity }, base.lines[1]] }).success).toBe(false));
it("rejects fractions below the currency cent", () => expect(JournalInput.safeParse({ ...base, lines: base.lines.map((l) => ({ ...l, debit: l.debit ? 100.001 : 0, credit: l.credit ? 100.001 : 0 })) }).success).toBe(false));