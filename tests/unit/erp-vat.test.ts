import { describe, it, expect } from "vitest";
import {
  buildGoodsReceiptJournal, buildSimpleInvoiceJournal, buildVendorInvoiceJournal,
  computeVendorInvoice, MissingControlAccountError, REQUIRED_CONTROL_CODES,
} from "../../src/lib/erp-vat";
import { DEFAULT_COA } from "../../src/lib/erp-coa";

const ids = { "1100": "ar", "1150": "vin", "1200": "inv", "2010": "ap", "2015": "grir", "2050": "vout" } as const;
const dr = (ls: { debit: number }[]) => Math.round(ls.reduce((s, l) => s + l.debit, 0) * 100);
const cr = (ls: { credit: number }[]) => Math.round(ls.reduce((s, l) => s + l.credit, 0) * 100);

describe("ERP VAT and control accounts", () => {
  it("FB60: expense 1000 + 5% balances as Dr 1000 + Dr Input VAT 50 = Cr vendor 1050", () => {
    const j = buildVendorInvoiceJournal([{ accountId: "rent", accountCode: "6020", amount: 1000, taxRate: 5 }], ids);
    expect(j.lines).toEqual([
      { account_id: "rent", account_code: "6020", debit: 1000, credit: 0, line_description: null },
      { account_id: "vin", account_code: "1150", debit: 50, credit: 0, line_description: "Input VAT" },
      { account_id: "ap", account_code: "2010", debit: 0, credit: 1050, line_description: "Accounts Payable" },
    ]);
    expect(dr(j.lines)).toBe(cr(j.lines));
  });
  it("FB60: a manual 1150 line overrides the automatic tax and is never double-counted", () => {
    const lines = [
      { accountId: "rent", accountCode: "6020", amount: 1000, taxRate: 5 },
      { accountId: "vin", accountCode: "1150", amount: 50, taxRate: 0 },
    ];
    expect(computeVendorInvoice(lines)).toEqual({ netCents: 100000, taxCents: 5000, grossCents: 105000, manualVat: true });
    const j = buildVendorInvoiceJournal(lines, ids);
    expect(j.lines.filter((l) => l.account_id === "vin")).toHaveLength(1);
    expect(j.lines.at(-1)).toMatchObject({ account_id: "ap", credit: 1050 });
  });
  it("fails before posting when a taxed purchase has no Input VAT account", () => {
    expect(() => buildVendorInvoiceJournal([{ accountId: "rent", accountCode: "6020", amount: 1000, taxRate: 5 }], { "2010": "ap" }))
      .toThrow(MissingControlAccountError);
    expect(() => buildSimpleInvoiceJournal({ kind: "purchase", lineAccountId: "x", amount: 100, tax: 15 }, { "2010": "ap" }))
      .toThrow(/1150/);
  });
  it("purchase tax posts to 1150 and the payable to 2010", () => {
    const j = buildSimpleInvoiceJournal({ kind: "purchase", lineAccountId: "exp", amount: 200, tax: 30 }, ids);
    expect(j.lines.map((l) => [l.account_id, l.debit, l.credit])).toEqual([["exp", 200, 0], ["vin", 30, 0], ["ap", 0, 230]]);
  });
  it("sales tax posts to 2050 and the receivable to 1100, never 1200 or 2100", () => {
    const j = buildSimpleInvoiceJournal({ kind: "sale", lineAccountId: "rev", amount: 200, tax: 30 }, ids);
    expect(j.lines.map((l) => [l.account_id, l.account_code, l.debit, l.credit])).toEqual([
      ["ar", "1100", 230, 0], ["rev", null, 0, 200], ["vout", "2050", 0, 30],
    ]);
    expect(() => buildSimpleInvoiceJournal({ kind: "sale", lineAccountId: "rev", amount: 200, tax: 30 }, { "1100": "ar" })).toThrow(/2050/);
    expect(() => buildSimpleInvoiceJournal({ kind: "sale", lineAccountId: "rev", amount: 200, tax: 0 }, {})).toThrow(/1100/);
  });
  it("an untaxed invoice does not need a VAT account", () => {
    const j = buildSimpleInvoiceJournal({ kind: "purchase", lineAccountId: "exp", amount: 99.99, tax: 0 }, { "2010": "ap" });
    expect(j.lines).toHaveLength(2);
  });
  it("goods receipt credits GR/IR 2015, never suppliers 2010, and fails clearly without 2015", () => {
    const j = buildGoodsReceiptJournal(500, ids);
    expect(j.lines.map((l) => [l.account_code, l.debit, l.credit])).toEqual([["1200", 500, 0], ["2015", 0, 500]]);
    expect(() => buildGoodsReceiptJournal(500, { "1200": "inv", "2010": "ap" })).toThrow(/2015/);
  });
  it("the starter chart contains every control account, with the right types", () => {
    const byCode = new Map(DEFAULT_COA.map((a) => [a.code, a]));
    for (const c of REQUIRED_CONTROL_CODES) expect(byCode.has(c)).toBe(true);
    expect(byCode.get("2015")?.type).toBe("liability");
    expect(byCode.get("1150")?.type).toBe("asset");
    expect(byCode.get("2050")?.type).toBe("liability");
    expect(new Set(DEFAULT_COA.map((a) => a.code)).size).toBe(DEFAULT_COA.length);
  });
});
