import { describe, expect, it } from "vitest";
import { parseSapLedger, resolveSapCountry } from "@/lib/sap-ledger";
import { sanitizeInvoiceDraftItems } from "@/lib/sap-draft";
import { createSeedState } from "@/lib/sap-posting";

const codes = ["EG", "SA", "AE", "KW", "QA", "OM", "BH"];

describe("resolveSapCountry", () => {
  it("honours an explicit SA choice, never lands on BH", () => {
    expect(resolveSapCountry("SA", "AE", codes)).toBe("SA");
    expect(resolveSapCountry("ae", "EG", codes)).toBe("AE");
  });
  it("falls back to primary, then first pack, for invalid session values", () => {
    expect(resolveSapCountry("XX", "AE", codes)).toBe("AE");
    expect(resolveSapCountry(null, null, codes)).toBe("EG");
    expect(resolveSapCountry(null, null, [])).toBeNull();
  });
});

describe("parseSapLedger recovery without reset", () => {
  it("seeds the requested country when nothing is stored", () => {
    const r = parseSapLedger(null, "SA");
    expect(r.state.country).toBe("SA");
    expect(r.repaired).toBe(false);
  });
  it("repairs corrupt JSON instead of dead-ending", () => {
    const r = parseSapLedger("{not json", "AE");
    expect(r.state.country).toBe("AE");
    expect(r.repaired).toBe(true);
  });
  it("rejects a ledger contaminated by another country (old figures)", () => {
    const bh = createSeedState(undefined, "BH");
    const r = parseSapLedger(JSON.stringify(bh), "AE");
    expect(r.state.country).toBe("AE");
    expect(r.reason).toBe("country-mismatch");
    // AE seed figures, not the BH ledger's documents
    expect(r.state.documents).toEqual(createSeedState(undefined, "AE").documents);
  });
  it("preserves valid documents/orders while filling missing fields", () => {
    const ae = createSeedState(undefined, "AE");
    const stored = JSON.stringify({
      country: "AE",
      documents: [...ae.documents, { bogus: true }],
      purchaseOrders: ae.purchaseOrders,
    });
    const r = parseSapLedger(stored, "AE");
    expect(r.repaired).toBe(true);
    expect(r.state.documents).toHaveLength(ae.documents.length);
    expect(r.state.purchaseOrders).toHaveLength(ae.purchaseOrders.length);
    expect(Array.isArray(r.state.closedPeriods)).toBe(true);
    expect(r.state.counters).toEqual({});
  });
});

describe("sanitizeInvoiceDraftItems", () => {
  const blank = { account: "6020", amount: "", text: "", taxCode: "V1", costCenter: "1000" };
  it("keeps learner figures but replaces foreign tax codes/accounts", () => {
    const items = sanitizeInvoiceDraftItems(
      [{ account: "9999", amount: "1000", text: "rent", taxCode: "V2", costCenter: "1000" }],
      { validAccounts: ["6020", "1150"], validTaxCodes: ["V0", "V1"], blank },
    );
    expect(items[0]).toEqual({
      account: "6020",
      amount: "1000",
      text: "rent",
      taxCode: "V1",
      costCenter: "1000",
    });
  });
  it("falls back to one blank line for empty/corrupt drafts", () => {
    expect(
      sanitizeInvoiceDraftItems(null, { validAccounts: [], validTaxCodes: [], blank }),
    ).toEqual([blank]);
    expect(sanitizeInvoiceDraftItems([], { validAccounts: [], validTaxCodes: [], blank })).toEqual([
      blank,
    ]);
  });
});
