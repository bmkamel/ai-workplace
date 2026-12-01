import { describe, expect, it } from "vitest";
import {
  assertBalanced,
  buildDocumentLines,
  postJournal,
  taxCents,
  toCents,
} from "@/lib/journal-posting";

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const V = "00000000-0000-0000-0000-00000000000c";
const C = "00000000-0000-0000-0000-00000000000d";

const sum = (ls: { debit: number; credit: number }[], k: "debit" | "credit") =>
  ls.reduce((s, l) => s + toCents(l[k]), 0);

describe("buildDocumentLines", () => {
  it("purchase: Dr expense + Dr input VAT, Cr AP gross", () => {
    const lines = buildDocumentLines({
      kind: "purchase",
      baseLines: [{ account_id: A, netCents: 10000, description: "Expense" }],
      taxCents: 1500,
      counterAccountId: C,
      vatAccountId: V,
      counterDescription: "AP",
      taxDescription: "Input VAT",
    });
    expect(lines).toEqual([
      { account_id: A, debit: 100, credit: 0, line_description: "Expense" },
      { account_id: V, debit: 15, credit: 0, line_description: "Input VAT" },
      { account_id: C, debit: 0, credit: 115, line_description: "AP" },
    ]);
  });

  it("sale: Dr AR gross, Cr revenue + Cr output VAT", () => {
    const lines = buildDocumentLines({
      kind: "sale",
      baseLines: [{ account_id: A, netCents: 10000, description: "Revenue" }],
      taxCents: 500,
      counterAccountId: C,
      vatAccountId: V,
      counterDescription: "AR",
      taxDescription: "Output VAT",
    });
    expect(lines[0]).toEqual({ account_id: C, debit: 105, credit: 0, line_description: "AR" });
    expect(sum(lines, "debit")).toBe(sum(lines, "credit"));
  });

  it("omits the tax line when tax is zero and needs no VAT account", () => {
    const lines = buildDocumentLines({
      kind: "purchase",
      baseLines: [{ account_id: A, netCents: 1, description: null }],
      taxCents: 0,
      counterAccountId: C,
      vatAccountId: null,
      counterDescription: "AP",
      taxDescription: "VAT",
    });
    expect(lines).toHaveLength(2);
  });

  it("refuses tax without a VAT account instead of silently unbalancing", () => {
    expect(() =>
      buildDocumentLines({
        kind: "purchase",
        baseLines: [{ account_id: A, netCents: 100, description: null }],
        taxCents: 15,
        counterAccountId: C,
        vatAccountId: null,
        counterDescription: "AP",
        taxDescription: "VAT",
      }),
    ).toThrow(/VAT account missing/);
  });

  it("stays balanced for multi-line documents with fractional tax rates (cent rounding)", () => {
    const base = [
      { account_id: A, netCents: 3333, description: "a" },
      { account_id: B, netCents: 6667, description: "b" },
      { account_id: A, netCents: 1, description: "c" },
    ];
    const tax = base.reduce((s, l) => s + taxCents(l.netCents, 7.5), 0);
    const lines = buildDocumentLines({
      kind: "purchase",
      baseLines: base,
      taxCents: tax,
      counterAccountId: C,
      vatAccountId: V,
      counterDescription: "AP",
      taxDescription: "VAT",
    });
    expect(sum(lines, "debit")).toBe(sum(lines, "credit"));
    for (const l of lines) expect(Math.round(l.debit * 100)).toBeCloseTo(l.debit * 100, 6);
  });

  it("float sums that used to drift by a cent now balance exactly", () => {
    // 0.1 + 0.2 style drift: 19.99 * 15% = 2.9985 → 300 cents
    const lines = buildDocumentLines({
      kind: "sale",
      baseLines: [{ account_id: A, netCents: 1999, description: null }],
      taxCents: taxCents(1999, 15),
      counterAccountId: C,
      vatAccountId: V,
      counterDescription: "AR",
      taxDescription: "VAT",
    });
    expect(lines[0].debit).toBe(22.99);
    expect(() => assertBalanced(lines)).not.toThrow();
  });
});

describe("assertBalanced", () => {
  it("rejects unbalanced, two-sided, zero and sub-cent lines", () => {
    expect(() =>
      assertBalanced([
        { account_id: A, debit: 1, credit: 0, line_description: null },
        { account_id: B, debit: 0, credit: 2, line_description: null },
      ]),
    ).toThrow(/Unbalanced/);
    expect(() =>
      assertBalanced([
        { account_id: A, debit: 1, credit: 1, line_description: null },
        { account_id: B, debit: 0, credit: 0, line_description: null },
      ]),
    ).toThrow(/one positive side/);
    expect(() =>
      assertBalanced([
        { account_id: A, debit: 1.005, credit: 0, line_description: null },
        { account_id: B, debit: 0, credit: 1.005, line_description: null },
      ]),
    ).toThrow(/two decimal/);
    expect(() =>
      assertBalanced([{ account_id: A, debit: 1, credit: 0, line_description: null }]),
    ).toThrow(/two lines/);
  });
});

describe("postJournal", () => {
  it("calls the atomic RPC once with validated lines and never on invalid input", async () => {
    const calls: unknown[] = [];
    const client = {
      rpc: async (fn: string, p: Record<string, unknown>) => {
        calls.push([fn, p]);
        return { data: [{ id: "x", entry_no: 7 }], error: null };
      },
    };
    const ok = await postJournal(client, {
      entry_date: "2026-12-01",
      description: " Test ",
      lines: [
        { account_id: A, debit: 10, credit: 0, line_description: null },
        { account_id: B, debit: 0, credit: 10, line_description: null },
      ],
    });
    expect(ok).toEqual({ id: "x", entry_no: 7, totalCents: 1000 });
    expect(calls).toHaveLength(1);
    expect((calls[0] as [string, { p_description: string }])[0]).toBe("erp_post_journal_entry");
    expect((calls[0] as [string, { p_description: string }])[1].p_description).toBe("Test");
    await expect(
      postJournal(client, {
        entry_date: "2026-12-01",
        description: "Bad",
        lines: [
          { account_id: A, debit: 10, credit: 0, line_description: null },
          { account_id: B, debit: 0, credit: 9, line_description: null },
        ],
      }),
    ).rejects.toThrow(/Unbalanced/);
    expect(calls).toHaveLength(1);
  });

  it("surfaces database rejections (ownership, auth) as errors", async () => {
    const client = {
      rpc: async () => ({
        data: null,
        error: { message: "Account not found or not owned by you" },
      }),
    };
    await expect(
      postJournal(client, {
        entry_date: "2026-12-01",
        description: "X",
        lines: [
          { account_id: A, debit: 1, credit: 0, line_description: null },
          { account_id: B, debit: 0, credit: 1, line_description: null },
        ],
      }),
    ).rejects.toThrow(/not owned/);
  });
});
