import { describe, expect, it } from "vitest";
import {
  SIM_SYSTEMS, emptySimState, getSimScreen, guidedProgress, isBalanced,
  aging, openBalance, postSimDocument, trialBalance, vatPosition, type SimState, type SimSystemId,
} from "../../src/lib/erp-simulators";

const post = (s: SimState, system: SimSystemId, screenSuffix: string, over: Record<string, unknown> = {}) => {
  const screen = SIM_SYSTEMS.find((x) => x.id === system)!.screens.find((x) => x.id.endsWith(screenSuffix))!;
  return postSimDocument(s, {
    system, screenId: screen.id, party: "Almarai", ref: `REF-${screenSuffix}`,
    date: "2026-12-10", dueDate: "2026-12-25", amount: 1000, taxRate: 14, ...over,
  } as never);
};
const ok = (r: ReturnType<typeof post>) => { if (!r.ok) throw new Error(r.error); return r; };

describe("ERP simulator catalogs (#40-#46)", () => {
  it("covers the 7 non-SAP systems mapped to issues 40-46", () => {
    expect(SIM_SYSTEMS.map((s) => [s.id, s.issue])).toEqual([
      ["oracle", 40], ["netsuite", 41], ["odoo", 42], ["dynamics", 43],
      ["workday", 44], ["quickbooks", 45], ["sage", 46],
    ]);
  });
  it("each system has >=8 faithful screens with unique codes, fields, workflow, errors", () => {
    for (const sys of SIM_SYSTEMS) {
      expect(sys.screens.length, sys.id).toBeGreaterThanOrEqual(8);
      expect(new Set(sys.screens.map((s) => s.code)).size).toBe(sys.screens.length);
      for (const s of sys.screens) {
        expect(s.fields.length, s.id).toBeGreaterThanOrEqual(2);
        expect(s.workflow.length, s.id).toBeGreaterThanOrEqual(2);
        expect(s.errors.length, s.id).toBeGreaterThanOrEqual(1);
        expect(s.title.ar.length, s.id).toBeGreaterThan(2);
      }
      const kinds = new Set(sys.screens.map((s) => s.kind));
      for (const k of ["vendor-invoice", "customer-invoice", "payment-out", "payment-in", "journal", "bank-rec", "period-close", "report"])
        expect(kinds.has(k as never), `${sys.id}:${k}`).toBe(true);
    }
  });
  it("native terminology: Workday worktags, Odoo account.move, Dynamics voucher/dimensions, Sage nominal", () => {
    const text = JSON.stringify(SIM_SYSTEMS);
    for (const term of ["Worktags", "account.move", "voucher", "Financial dimensions", "Nominal", "Saved Search", "Free text invoice", "Close the books", "Register Payment", "Settlement"])
      expect(text).toContain(term);
  });
});

describe("balanced postings in every system", () => {
  it.each(SIM_SYSTEMS.map((s) => s.id))("%s vendor+customer invoices balance on 1150/2050/1100/2010, never 2100", (system) => {
    let s = emptySimState();
    const vendorScreen = SIM_SYSTEMS.find((x) => x.id === system)!.screens.find((x) => x.kind === "vendor-invoice")!;
    const custScreen = SIM_SYSTEMS.find((x) => x.id === system)!.screens.find((x) => x.kind === "customer-invoice")!;
    s = ok(post(s, system, vendorScreen.id.replace(`${system}-`, ""))).state;
    s = ok(post(s, system, custScreen.id.replace(`${system}-`, ""), { ref: "CUST-1", amount: 2000 })).state;
    for (const d of s.docs) { expect(isBalanced(d.lines)).toBe(true); expect(d.lines.some((l) => l.account === "2100")).toBe(false); }
    expect(s.docs[0].lines).toContainEqual(expect.objectContaining({ account: "1150", debitCents: 14000 }));
    expect(s.docs[0].lines).toContainEqual(expect.objectContaining({ account: "2010", creditCents: 114000 }));
    expect(s.docs[1].lines).toContainEqual(expect.objectContaining({ account: "1100", debitCents: 228000 }));
    expect(s.docs[1].lines).toContainEqual(expect.objectContaining({ account: "2050", creditCents: 28000 }));
    const tb = trialBalance(s, system);
    expect(tb.debitCents).toBe(tb.creditCents);
    expect(vatPosition(s, system).netCents).toBe(14000);
  });
  it("full cycle: invoice → pay → customer → collect → bank rec → close, guided 6/6", () => {
    let s = emptySimState();
    s = ok(post(s, "oracle", "ap-invoice")).state;
    s = ok(post(s, "oracle", "ap-payment", { amount: 1140, taxRate: 0 })).state;
    expect(openBalance(s, "oracle", "Almarai", "vendor-invoice")).toBe(0);
    s = ok(post(s, "oracle", "ar-invoice", { ref: "AR-1", amount: 2000 })).state;
    s = ok(post(s, "oracle", "ar-receipt", { ref: "RC-1", amount: 2280, taxRate: 0 })).state;
    s = ok(post(s, "oracle", "bank-rec", { ref: "STMT-12", amount: 1140 })).state;
    s = ok(post(s, "oracle", "period-close", { ref: "2026-12", amount: 1 })).state;
    expect(guidedProgress(s, "oracle")).toMatchObject({ done: 6, total: 6 });
    const blocked = post(s, "oracle", "ap-invoice", { ref: "LATE-1" });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.error).toContain("closed");
  });
  it("rejects duplicates, overpayment, control-account and 2100 postings, missing party", () => {
    let s = ok(post(emptySimState(), "odoo", "vendor-bill")).state;
    expect(post(s, "odoo", "vendor-bill").ok).toBe(false); // duplicate ref+party
    expect(post(s, "odoo", "register-payment", { ref: "PAY-9", amount: 99999 }).ok).toBe(false);
    expect(post(s, "odoo", "journal", { ref: "JE-1", account: "2010" }).ok).toBe(false);
    expect(post(s, "odoo", "vendor-bill", { ref: "B-2", account: "2100" }).ok).toBe(false);
    expect(post(s, "odoo", "vendor-bill", { ref: "B-3", party: "" }).ok).toBe(false);
    expect(post(s, "odoo", "vendor-bill", { ref: "B-4", amount: 0 }).ok).toBe(false);
  });
  it("F-A/F-B/F-C: impossible date, control free account and duplicate journal ref rejected locally", () => {
    // F-A: 2026-02-30 / 2026-13-01 / 2026-00-00 are not calendar dates.
    for (const date of ["2026-02-30", "2026-13-01", "2026-00-00", "2026-04-31"])
      expect(post(emptySimState(), "odoo", "vendor-bill", { ref: `D-${date}`, date }).ok, date).toBe(false);
    expect(post(emptySimState(), "odoo", "vendor-bill", { ref: "D-LEAP", date: "2028-02-29" }).ok).toBe(true);
    expect(post(emptySimState(), "odoo", "vendor-bill", { ref: "D-DUE", dueDate: "2026-02-30" }).ok).toBe(false);
    // F-B: expense/revenue leg on a control account, any screen.
    expect(post(emptySimState(), "odoo", "vendor-bill", { ref: "B-2050", account: "2050" }).ok).toBe(false);
    expect(post(emptySimState(), "odoo", "customer-invoice", { ref: "C-1150", account: "1150" }).ok).toBe(false);
    expect(post(emptySimState(), "odoo", "journal", { ref: "JE-2051", account: "2051" }).ok).toBe(false);
    // F-C: same journal reference twice (no party on the screen).
    const s1 = ok(post(emptySimState(), "odoo", "journal", { ref: "J-1", party: "" })).state;
    expect(post(s1, "odoo", "journal", { ref: "J-1", party: "" }).ok).toBe(false);
    expect(post(s1, "odoo", "journal", { ref: "J-2", party: "" }).ok).toBe(true);
  });
  it("VAT return settles net VAT (Odoo/QuickBooks/Sage) and Dynamics depreciation posts 6030/1501", () => {
    let s = emptySimState();
    s = ok(post(s, "sage", "sales-invoice", { amount: 1000 })).state;
    s = ok(post(s, "sage", "purchase-invoice", { ref: "PI-1", amount: 500 })).state;
    expect(vatPosition(s, "sage").netCents).toBe(7000);
    s = ok(post(s, "sage", "vat-return", { ref: "VAT-2026-12", amount: 1, taxRate: 0 })).state;
    expect(vatPosition(s, "sage").netCents).toBe(0);
    expect(getSimScreen("quickbooks", "quickbooks-tax-centre")?.kind).toBe("vat-return");
    const dep = ok(post(emptySimState(), "dynamics", "fixed-assets", { ref: "FA-12", amount: 250, party: "" }));
    expect(dep.doc.lines).toEqual([
      expect.objectContaining({ account: "6030", debitCents: 25000 }),
      expect.objectContaining({ account: "1501", creditCents: 25000 }),
    ]);
  });
  it("zero-VAT country (KW/QA style) posts no VAT lines and stays balanced", () => {
    const r = ok(post(emptySimState(), "netsuite", "bill", { taxRate: 0 }));
    expect(r.doc.taxCents).toBe(0);
    expect(r.doc.lines.some((l) => l.account === "1150")).toBe(false);
    expect(isBalanced(r.doc.lines)).toBe(true);
  });
  it("IR-04 aging allocates partial settlements FIFO and respects as-of cutoff", () => {
    let s = emptySimState();
    s = ok(post(s, "sage", "sales-invoice", { ref: "SI-1", amount: 1000, date: "2026-11-01", dueDate: "2026-11-15" })).state;
    s = ok(post(s, "sage", "sales-invoice", { ref: "SI-2", amount: 500, date: "2026-12-01", dueDate: "2026-12-20" })).state;
    // gross SI-1 = 1140, SI-2 = 570; pay 1140+200 partial on SI-2
    s = ok(post(s, "sage", "receipt", { ref: "RC-1", amount: 1340, date: "2026-12-05" })).state;
    const a = aging(s, "sage", "2026-12-10");
    const total = Object.values(a).reduce((x, r) => x + r.arCents, 0);
    expect(total).toBe(37000); // only SI-2 remainder, SI-1 fully settled
    expect(aging(s, "sage", "2026-11-10")["current"]?.arCents ?? Object.values(aging(s, "sage", "2026-11-10"))[0].arCents).toBe(114000);
  });
  it("IR-05 VAT return is period-specific, clears both controls, refuses repeat", () => {
    let s = emptySimState();
    s = ok(post(s, "sage", "sales-invoice", { ref: "SI-11", amount: 1000, date: "2026-11-10" })).state;
    s = ok(post(s, "sage", "sales-invoice", { ref: "SI-12", amount: 1000, date: "2026-12-10" })).state;
    s = ok(post(s, "sage", "purchase-invoice", { ref: "PI-12", amount: 500, date: "2026-12-10" })).state;
    const r = ok(post(s, "sage", "vat-return", { ref: "VAT-2026-12", amount: 1, date: "2026-12-31" }));
    s = r.state;
    expect(r.doc.netCents).toBe(7000); // Dec only: 140-70, Nov excluded
    expect(r.doc.lines).toEqual(expect.arrayContaining([
      expect.objectContaining({ account: "2050", debitCents: 14000 }),
      expect.objectContaining({ account: "1150", creditCents: 7000 }),
      expect.objectContaining({ account: "2051", creditCents: 7000 }),
    ]));
    expect(vatPosition(s, "sage", "2026-12").netCents).toBe(0);
    expect(vatPosition(s, "sage", "2026-11").netCents).toBe(14000);
    expect(post(s, "sage", "vat-return", { ref: "VAT-2026-12B", amount: 1, date: "2026-12-31" }).ok).toBe(false);
  });
});
