import { it, expect, describe } from "vitest";
import {
  ACCOUNTS,
  accountBalanceCents,
  createSeedState,
  createPurchaseOrder,
  createPurchaseOrderItems,
  openItems,
  postGoodsReceipt,
  postMiro,
  postDocument,
  money,
  reverseDocument,
  settings,
  type SapState,
} from "../../src/lib/sap-posting";
import {
  createSalesOrder,
  postBilling,
  postDelivery,
  postInvoice,
  postPayment,
  stock,
} from "../../src/lib/sap-transactions";
import { financialStatements, monthlyBalances } from "../../src/lib/sap-reports";
import { saveLedger } from "../../src/lib/sap-storage";

const date = "2026-12-16";
const empty = (country = "AE"): SapState => ({
  companyCode: "1000",
  country,
  documents: [],
  purchaseOrders: [],
  closedPeriods: ["2026-10"],
  counters: {},
});
const vendorId = "V100001",
  customerId = "C200001";
const po = {
  poDate: "2026-11-01",
  vendorId,
  material: "M",
  quantity: 10,
  unitPriceCents: 1000,
  taxCode: "V1",
};
function received() {
  const { state, purchaseOrder } = createPurchaseOrder(empty(), po);
  const poNumber = purchaseOrder.poNumber;
  const first = postGoodsReceipt(state, { poNumber, quantity: 3, postingDate: "2026-11-20" });
  const second = postGoodsReceipt(first.state, { poNumber, quantity: 7, postingDate: date });
  return { state: second.state, poNumber };
}
const invoice = {
  invoiceDate: date,
  postingDate: date,
  quantity: 5,
  unitPriceCents: 1000,
  reference: "R1",
};
const payment = { documentDate: date, postingDate: date, bankAccount: "1020", reference: "bank" };
function rejects(state: SapState, run: () => unknown, match: RegExp) {
  const before = structuredClone(state);
  expect(run).toThrow(match);
  expect(state).toStrictEqual(before);
}

describe("MIRO and atomicity", () => {
  it("matches across two receipts and leaves only the unconsumed credit open", () => {
    const { state, poNumber } = received();
    const a = postMiro(state, { poNumber, ...invoice });
    expect(
      openItems(a.state, { account: "2015", status: "open" }).map((i) => i.signedCents),
    ).toEqual([-5000]);
    const b = postMiro(a.state, { poNumber, ...invoice, reference: "R2", unitPriceCents: 950 });
    expect(openItems(b.state, { account: "2015", status: "open" })).toHaveLength(0);
    expect(accountBalanceCents(b.state, "2015")).toBe(0);
    expect(accountBalanceCents(b.state, "5090")).toBe(-250);
    expect(b.document.paymentBlock).toBeUndefined();
    expect(state.purchaseOrders[0].invoicedQty).toBe(0);
  });
  it("rolls back after allocating the first receipt when the second is future dated", () => {
    const { state, poNumber } = received();
    rejects(
      state,
      () => postMiro(state, { ...invoice, poNumber, postingDate: "2026-12-01" }),
      /Insufficient unmatched/,
    );
    expect(postMiro(state, { ...invoice, poNumber }).document.docNumber).toBe("5100000001");
  });
  it.each([
    [{ quantity: 1.2 }, /quantity/],
    [{ quantity: 11 }, /exceeds/],
    [{ unitPriceCents: NaN }, /price/],
    [{ postingDate: "2026-10-02" }, /not open/],
    [{ invoiceDate: "2026-02-30" }, /invoice date/],
    [{ taxCode: "A1" }, /input tax/],
    [{ taxCode: "V2" }, /input tax/],
    [{ reference: "   " }, /Reference/],
    [{ grossCents: 5200 }, /gross/],
  ] as const)("rejects invalid invoice %j without mutation", (change, pattern) => {
    const { state, poNumber } = received();
    rejects(state, () => postMiro(state, { ...invoice, poNumber, ...change }), pattern);
  });
  it("fails the whole order on an invalid second line, blocks excessive receipts and duplicate references", () => {
    const state = empty();
    rejects(
      state,
      () => createPurchaseOrderItems(state, po, [po, { ...po, quantity: 0 }]),
      /quantity/,
    );
    const r = received();
    rejects(
      r.state,
      () => postGoodsReceipt(r.state, { poNumber: r.poNumber, quantity: 1, postingDate: date }),
      /Over-delivery/,
    );
    const a = postMiro(r.state, { ...invoice, poNumber: r.poNumber });
    rejects(
      a.state,
      () => postMiro(a.state, { ...invoice, poNumber: r.poNumber, reference: " r1 " }),
      /Duplicate/,
    );
  });
  it("does not release or pay a blocked invoice via manual payment", () => {
    const { state, poNumber } = received();
    const a = postMiro(state, { ...invoice, poNumber, unitPriceCents: 1100 });
    rejects(
      a.state,
      () =>
        postPayment(a.state, "vendor", {
          ...payment,
          partyId: vendorId,
          amountCents: 5775,
          documents: [a.document.docNumber],
        }),
      /blocked/,
    );
  });
  it("preserves the saved version on quota failure and rejects stale tabs", async () => {
    const state = createSeedState(date);
    const saved = JSON.stringify(state);
    const next = postMiro(state, { ...invoice, poNumber: state.purchaseOrders[0].poNumber }).state;
    const locks = {
      request: async (_key: string, run: () => string) => run(),
    } as unknown as LockManager;
    let raw = saved;
    const storage = {
      getItem: () => raw,
      setItem: () => {
        throw new Error("quota");
      },
    };
    await expect(saveLedger("book", saved, next, storage, locks)).rejects.toThrow("quota");
    expect(raw).toBe(saved);
    raw = "another version";
    await expect(saveLedger("book", saved, next, storage, locks)).rejects.toThrow("another tab");
    expect(raw).toBe("another version");
  });
});

const rent = {
  partyId: vendorId,
  reference: "Rent",
  invoiceDate: date,
  postingDate: date,
  grossCents: 105000,
  items: [{ account: "6020", amountCents: 100000, costCenter: "1000", taxCode: "V1" }],
};
describe("FI and country packs", () => {
  it.each([
    ["EG", 14, 2],
    ["SA", 15, 2],
    ["AE", 5, 2],
    ["KW", 0, 3],
    ["QA", 0, 2],
    ["OM", 5, 3],
    ["BH", 10, 3],
  ] as const)("injects %s rates and minor units", (country, rate, decimals) => {
    const s = empty(country);
    const cfg = settings(s);
    const net = money("1000", s);
    expect(net).toBe(1000 * 10 ** decimals);
    const tax = (net * rate) / 100;
    const a = postInvoice(s, "vendor", {
      ...rent,
      grossCents: net + tax,
      items: [{ ...rent.items[0], amountCents: net, taxCode: cfg.input }],
    });
    const b = postInvoice(a.state, "customer", {
      ...rent,
      partyId: customerId,
      grossCents: net + tax,
      items: [{ account: "4010", amountCents: net, taxCode: cfg.output }],
    });
    expect(accountBalanceCents(b.state, "1150")).toBe(tax);
    expect(accountBalanceCents(b.state, "2050")).toBe(-tax || 0);
    expect(accountBalanceCents(b.state, "2100")).toBe(0);
    expect(b.document.currency).toBe(cfg.currency);
    expect(b.document.lines.length).toBe(tax ? 3 : 2);
    expect(() => money("12.0001", s)).toThrow();
    expect(() => money("1abc", s)).toThrow();
  });
  it("rounds baisa at half a minor unit", () => {
    const state = empty("OM");
    const r = postInvoice(state, "vendor", {
      ...rent,
      grossCents: 11,
      items: [{ ...rent.items[0], taxCode: "V4", amountCents: money("0.010", state) }],
    });
    expect(accountBalanceCents(r.state, "1150")).toBe(1);
  });
  it("accepts a manual 1150 once, never doubles auto VAT, rejects missing account", () => {
    const state = empty();
    const a = postInvoice(state, "vendor", {
      ...rent,
      items: [...rent.items, { account: "1150", amountCents: 5000 }],
    });
    expect(a.document.lines.map((l) => [l.account, l.amountCents])).toEqual([
      ["6020", 100000],
      ["1150", 5000],
      ["2010", 105000],
    ]);
    const vat = ACCOUNTS["1150"];
    try {
      delete ACCOUNTS["1150"];
      rejects(state, () => postInvoice(state, "vendor", rent), /1150/);
    } finally {
      ACCOUNTS["1150"] = vat;
    }
  });
  it("rejects wrong vendor, wrong total, duplicate selection, re-payment, and reversing a cleared invoice", () => {
    const { state, document } = postInvoice(empty(), "vendor", rent);
    const number = document.docNumber;
    const input = { ...payment, documents: [number], amountCents: 105000, partyId: vendorId };
    rejects(state, () => postPayment(state, "vendor", { ...input, partyId: "V100002" }), /partner/);
    rejects(state, () => postPayment(state, "vendor", { ...input, amountCents: 1 }), /Unassigned/);
    rejects(
      state,
      () => postPayment(state, "vendor", { ...input, documents: [number, number] }),
      /distinct/,
    );
    const { state: paid } = postPayment(state, "vendor", { ...input, postingDate: "2026-12-17" });
    expect(accountBalanceCents(paid, "2010")).toBe(0);
    expect(openItems(paid, { vendorId, status: "open", keyDate: date })).toHaveLength(1);
    rejects(paid, () => postPayment(paid, "vendor", input), /cleared/);
    rejects(paid, () => reverseDocument(paid, number, { reversalDate: date }), /clearing/);
  });
  it("keeps year rollovers and SA/AB links unambiguous", () => {
    const journal = {
      docType: "SA" as const,
      postingDate: date,
      lines: [
        { account: "1020", dc: "D" as const, amountCents: 500 },
        { account: "3010", dc: "C" as const, amountCents: 500 },
      ],
    };
    const a = postDocument(empty(), journal);
    const b = postDocument(a.state, { ...journal, postingDate: "2027-01-01" });
    const c = reverseDocument(b.state, a.document.docNumber, { reversalDate: "2027-01-02" });
    expect(new Set(c.state.documents.map((d) => d.docNumber)).size).toBe(3);
    expect(monthlyBalances(c.state, "1020", 2027)).toMatchObject({ opening: 500 });
    expect(monthlyBalances(c.state, "1020", 2027).months[0].balance).toEqual(500);
  });
});

describe("order to cash and statements", () => {
  const order = {
    orderDate: date,
    customerId,
    deliveryDate: date,
    customerReference: "SO",
    taxCode: "A1",
    quantity: 11,
    unitPriceCents: 1500,
    material: "M",
  };
  const delivery = { postingDate: date, shippingPoint: "1000", quantity: 4, picked: 4 };
  it("posts COGS at cost, bills delivered units only, collects AR and reconciles F.01", () => {
    const r = received();
    const a = createSalesOrder(r.state, order);
    const b = postDelivery(a.state, { ...delivery, orderNumber: a.order.orderNumber });
    expect(stock(b.state, "M")).toMatchObject({ quantity: 6, value: 6000 });
    const c = postBilling(b.state, b.delivery.deliveryNumber, date);
    expect(accountBalanceCents(c.state, "1100")).toBe(6300);
    expect(accountBalanceCents(c.state, "2050")).toBe(-300);
    rejects(c.state, () => postBilling(c.state, b.delivery.deliveryNumber, date), /already billed/);
    const d = postPayment(c.state, "customer", {
      ...payment,
      partyId: customerId,
      documents: [c.document.docNumber],
      amountCents: 6300,
    });
    expect(accountBalanceCents(d.state, "1100")).toBe(0);
    expect(accountBalanceCents(d.state, "1020")).toBe(6300);
    expect(financialStatements(d.state, "2026-01-01", date)).toMatchObject({
      profit: 2000,
      difference: 0,
      assets: 12300,
    });
    expect(financialStatements(d.state, "2027-01-01", "2027-02-01")).toMatchObject({
      profit: 0,
      broughtForward: 2000,
      difference: 0,
    });
    expect(monthlyBalances(d.state, "1100", 2026).months[11]).toMatchObject({
      debit: 6300,
      credit: 6300,
      balance: 0,
    });
  });
  it("never consumes stock or allocates a delivery on failed picking, overselling or closed period", () => {
    const a = createSalesOrder(received().state, order);
    const input = { ...delivery, orderNumber: a.order.orderNumber };
    rejects(a.state, () => postDelivery(a.state, { ...input, picked: 1 }), /picking/);
    rejects(a.state, () => postDelivery(a.state, { ...input, picked: 11, quantity: 11 }), /stock/);
    a.state.closedPeriods.push("2026-12");
    rejects(a.state, () => postDelivery(a.state, input), /not open/);
  });
});
