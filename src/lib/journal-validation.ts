import { z } from "zod";

const amount = z
  .number()
  .finite()
  .nonnegative()
  .max(1e12)
  .refine(
    (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.0001,
    "Amounts must use at most two decimal places",
  );
export const JournalInput = z
  .object({
    entry_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((v) => {
        const parsed = new Date(`${v}T00:00:00Z`);
        return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === v;
      }, "Invalid accounting date"),
    description: z.string().trim().min(2).max(2000),
    lines: z
      .array(
        z
          .object({
            account_id: z.string().uuid(),
            debit: amount,
            credit: amount,
            line_description: z.string().max(1000).optional(),
          })
          .refine(
            (l) => (l.debit > 0 && l.credit === 0) || (l.credit > 0 && l.debit === 0),
            "Each line must have exactly one positive side",
          ),
      )
      .min(2)
      .max(100),
  })
  .superRefine((data, ctx) => {
    const { debit, credit } = journalTotals(
      data.lines.map((l) => ({
        debit: Math.round(l.debit * 100),
        credit: Math.round(l.credit * 100),
      })),
    );
    if (debit !== credit)
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Unbalanced journal entry",
        path: ["lines"],
      });
  });
// Shared by UUID-backed journals and the simulator's code-based chart.
// Callers convert to integer minor units at the currency's precision.
export function journalTotals(lines: { debit: number; credit: number }[]) {
  return {
    debit: lines.reduce((sum, line) => sum + line.debit, 0),
    credit: lines.reduce((sum, line) => sum + line.credit, 0),
  };
}
