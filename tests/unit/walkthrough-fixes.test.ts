import { describe, it, expect } from "vitest";
import { vendorInvoiceJournal, vendorInvoiceTotals, certificateRecipientName, isEmailLike } from "../../src/lib/erp-vat";

describe("FB60 vendor invoice VAT", () => {
  it("rent 1000 + 5% balances Dr expense + Dr Input VAT = Cr vendor 1050", () => {
    const r = vendorInvoiceJournal([{ account_code: "6200", amount: 1000, tax_rate: 5 }]);
    expect(r).toMatchObject({ net: 1000, tax: 50, gross: 1050, balanced: true });
    expect(r.journal).toEqual([
      { account_code: "6200", debit: 1000, credit: 0 },
      { account_code: "1150", debit: 50, credit: 0 },
      { account_code: "2010", debit: 0, credit: 1050 },
    ]);
  });
  it("manual VAT line overrides auto tax, never double-counts", () => {
    const r = vendorInvoiceTotals([
      { account_code: "6200", amount: 1000, tax_rate: 5 },
      { account_code: "1150", amount: 50 },
    ]);
    expect(r).toMatchObject({ net: 1000, tax: 50, gross: 1050 });
  });
  it("no tax stays balanced", () => {
    expect(vendorInvoiceJournal([{ account_code: "6200", amount: 500 }]).balanced).toBe(true);
  });
});

describe("certificate recipient", () => {
  it("uses full name, never email", () => {
    expect(certificateRecipientName("Bassem Kamel")).toBe("Bassem Kamel");
    expect(certificateRecipientName("")).toBe("BMK Learner");
    expect(certificateRecipientName(null)).toBe("BMK Learner");
    expect(isEmailLike("a@b.com")).toBe(true);
    expect(isEmailLike("Bassem Kamel")).toBe(false);
  });
});
