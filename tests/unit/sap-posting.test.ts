import { describe, expect, it } from "vitest";
import {
  accountBalanceCents, createPurchaseOrder, createSeedState, documentFlow,
  openItems, parkDocument, paymentProposal, postDocument, postGoodsReceipt,
  postMiro, postParkedDocument, releasePaymentBlock, reverseDocument,
  runPaymentProgram, simulate, toCents, type SapState,
} from "../../src/lib/sap-posting";

const TODAY = "2026-12-16";
const empty = (): SapState => ({ companyCode: "1000", documents: [], purchaseOrders: [], closedPeriods: ["2026-11"], counters: {} });

describe("atomic posting engine", () => {
  it("posts a balanced FB50 document with doc type/number/year and posting keys", () => {
    const { state, document } = postDocument(empty(), {
      docType: "SA", postingDate: TODAY, reference: "ACC-1",
      lines: [
        { account: "6020", dc: "D", amountCents: toCents(12000), costCenter: "1000", text: "Rent accrual" },
        { account: "2020", dc: "C", amountCents: toCents(12000), text: "Accrued liabilities" },
      ],
    });
    expect(document.docNumber).toBe("1000000001");
    expect(document.fiscalYear).toBe(2026);
    expect(document.companyCode).toBe("1000");
    expect(document.lines.map((l) => l.postingKey)).toEqual(["40", "50"]);
    expect(state.documents).toHaveLength(1);
  });

  it("rejects imbalance to the cent and leaves state untouched (atomicity)", () => {
    const before = empty();
    expect(() => postDocument(before, {
      docType: "SA", postingDate: TODAY,
      lines: [
        { account: "6020", dc: "D", amountCents: 10001, costCenter: "1000" },
        { account: "2020", dc: "C", amountCents: 10000 },
      ],
    })).toThrow(/Balance in transaction currency is not zero/);
    expect(before.documents).toHaveLength(0);
  });

  it("blocks posting into a closed period (OB52) but allows parking", () => {
    const input = {
      docType: "SA" as const, postingDate: "2026-11-15",
      lines: [
        { account: "6020", dc: "D" as const, amountCents: 10000, costCenter: "1000" },
        { account: "2020", dc: "C" as const, amountCents: 10000 },
      ],
    };
    expect(() => postDocument(empty(), input)).toThrow(/Posting period 11 2026 is not open/);
    const parked = parkDocument(empty(), input);
    expect(parked.document.status).toBe("parked");
    expect(openItems(parked.state)).toHaveLength(0);
    // Posting the parked doc into the closed period still fails...
    expect(() => postParkedDocument(parked.state, parked.document.docNumber)).toThrow(/not open/);
    // ...but posting it with a date in an open period succeeds.
    const posted = postParkedDocument(parked.state, parked.document.docNumber, TODAY);
    expect(posted.document.status).toBe("posted");
  });

  it("protects reconciliation accounts and requires cost center on P&L", () => {
    expect(() => postDocument(empty(), {
      docType: "SA", postingDate: TODAY,
      lines: [
        { account: "2010", dc: "D", amountCents: 10000 },
        { account: "1020", dc: "C", amountCents: 10000 },
      ],
    })).toThrow(/reconciliation account/);
    expect(() => postDocument(empty(), {
      docType: "SA", postingDate: TODAY,
      lines: [
        { account: "6020", dc: "D", amountCents: 10000 },
        { account: "2020", dc: "C", amountCents: 10000 },
      ],
    })).toThrow(/Cost center is required/);
  });

  it("generates VAT from tax codes to 1150/2050, never 2100", () => {
    const lines = simulate(empty(), {
      docType: "KR", postingDate: TODAY, reference: "INV-1", calculateTax: true,
      lines: [
        { account: "6040", dc: "D", amountCents: toCents(5000), taxCode: "V1", costCenter: "1000" },
        { kind: "vendor", account: "2010", dc: "C", amountCents: toCents(5250), vendorId: "V100001" },
      ],
    });
    expect(lines).toContainEqual(expect.objectContaining({ account: "1150", dc: "D", amountCents: 25000 }));
    expect(lines.some((l) => l.account === "2100")).toBe(false);
    expect(lines.find((l) => l.kind === "vendor")?.postingKey).toBe("31");

    const saudi = simulate(empty(), {
      docType: "DR", postingDate: TODAY, calculateTax: true,
      lines: [
        { kind: "customer", account: "1100", dc: "D", amountCents: toCents(11500), customerId: "C200001" },
        { account: "4010", dc: "C", amountCents: toCents(10000), taxCode: "A2" },
      ],
    });
    expect(saudi).toContainEqual(expect.objectContaining({ account: "2050", dc: "C", amountCents: 150000 }));
    expect(saudi.find((l) => l.kind === "customer")?.postingKey).toBe("01");
  });

  it("duplicate vendor invoice (vendor+reference+amount+date) is blocked", () => {
    const input = {
      docType: "KR" as const, postingDate: TODAY, documentDate: TODAY, reference: "INV-DUP", calculateTax: true,
      lines: [
        { account: "6040", dc: "D" as const, amountCents: 500000, taxCode: "V1", costCenter: "1000" },
        { kind: "vendor" as const, account: "2010", dc: "C" as const, amountCents: 525000, vendorId: "V100001" },
      ],
    };
    const { state } = postDocument(empty(), input);
    expect(() => postDocument(state, input)).toThrow(/Duplicate invoice/);
    // Same reference, different vendor: allowed.
    const other = { ...input, lines: [input.lines[0], { ...input.lines[1], vendorId: "V100002" }] };
    expect(postDocument(state, other).document.docType).toBe("KR");
  });

  it("FB08 reversal mirrors, links both documents and clears open items", () => {
    const { state, document } = postDocument(empty(), {
      docType: "KR", postingDate: TODAY, reference: "INV-REV", calculateTax: true,
      lines: [
        { account: "6040", dc: "D", amountCents: 500000, taxCode: "V1", costCenter: "1000" },
        { kind: "vendor", account: "2010", dc: "C", amountCents: 525000, vendorId: "V100001" },
      ],
    });
    expect(openItems(state, { status: "open" })).toHaveLength(1);
    const rev = reverseDocument(state, document.docNumber, { reversalDate: TODAY, reason: "01" });
    expect(rev.document.docType).toBe("AB");
    expect(rev.document.reversalOf).toBe(document.docNumber);
    expect(rev.state.documents.find((d) => d.docNumber === document.docNumber)?.status).toBe("reversed");
    expect(accountBalanceCents(rev.state, "2010")).toBe(0);
    expect(openItems(rev.state, { status: "open" })).toHaveLength(0);
    expect(() => reverseDocument(rev.state, document.docNumber, { reversalDate: TODAY })).toThrow(/already been reversed/);
  });
});

describe("MIRO three-way match", () => {
  function p2p() {
    let s = empty();
    const po = createPurchaseOrder(s, {
      vendorId: "V100001", poDate: "2026-12-09", material: "Training laptops (fictional)",
      quantity: 100, unitPriceCents: 5000, taxCode: "V1",
    });
    s = po.state;
    const gr = postGoodsReceipt(s, { poNumber: po.purchaseOrder.poNumber, quantity: 100, postingDate: "2026-12-11" });
    return { state: gr.state, poNumber: po.purchaseOrder.poNumber, grDoc: gr.document };
  }

  it("MIGO credits GR/IR 2015 only — AP unchanged, no double liability", () => {
    const { state, grDoc } = p2p();
    expect(grDoc.docType).toBe("WE");
    expect(accountBalanceCents(state, "1200")).toBe(500000);
    expect(accountBalanceCents(state, "2015")).toBe(-500000);
    expect(accountBalanceCents(state, "2010")).toBe(0);
  });

  it("clean MIRO: Dr 2015 + Dr 1150 / Cr 2010 gross, GR/IR nets to zero", () => {
    const { state, poNumber } = p2p();
    const { state: after, document, match } = postMiro(state, {
      poNumber, invoiceDate: TODAY, postingDate: TODAY, reference: "INV-PO-1",
      quantity: 100, unitPriceCents: 5000, taxCode: "V1",
    });
    expect(document.docType).toBe("RE");
    expect(match).toMatchObject({ expectedNetCents: 500000, taxCents: 25000, grossCents: 525000, withinTolerance: true });
    expect(document.lines).toContainEqual(expect.objectContaining({ account: "2015", dc: "D", amountCents: 500000 }));
    expect(document.lines).toContainEqual(expect.objectContaining({ account: "1150", dc: "D", amountCents: 25000 }));
    expect(document.lines).toContainEqual(expect.objectContaining({ account: "2010", dc: "C", amountCents: 525000, postingKey: "31" }));
    expect(accountBalanceCents(after, "2015")).toBe(0);
    expect(accountBalanceCents(after, "2010")).toBe(-525000);
    expect(documentFlow(after, document.docNumber).map((d) => d.docType)).toEqual(["WE", "RE"]);
  });

  it("invoice qty above GR qty is a hard error (GR-based IV)", () => {
    const { state, poNumber } = p2p();
    expect(() => postMiro(state, {
      poNumber, invoiceDate: TODAY, postingDate: TODAY, reference: "INV-QTY",
      quantity: 101, unitPriceCents: 5000,
    })).toThrow(/exceeds goods-received/);
  });

  it("price variance beyond tolerance posts blocked for payment; F110 excludes it until MRBR release", () => {
    const { state, poNumber } = p2p();
    const { state: after, document, match } = postMiro(state, {
      poNumber, invoiceDate: TODAY, postingDate: TODAY, reference: "INV-VAR",
      quantity: 100, unitPriceCents: 5500, taxCode: "V1", dueDate: TODAY, // +10% price
    });
    expect(match.withinTolerance).toBe(false);
    expect(document.paymentBlock).toBe("R");
    expect(document.lines).toContainEqual(expect.objectContaining({ account: "5090", dc: "D", amountCents: 50000 }));
    const proposal = paymentProposal(after, TODAY);
    expect(proposal.payable).toHaveLength(0);
    expect(proposal.exceptions[0].reason).toMatch(/Blocked for payment/);
    const released = releasePaymentBlock(after, document.docNumber).state;
    const run = runPaymentProgram(released, TODAY);
    expect(run.paymentDocs[0].docType).toBe("ZP");
    expect(accountBalanceCents(run.state, "2010")).toBe(0);
    expect(accountBalanceCents(run.state, "1015")).toBe(-577500);
    expect(openItems(run.state, { vendorId: "V100001", status: "open" })).toHaveLength(0);
  });

  it("duplicate MIRO reference is blocked", () => {
    const { state, poNumber } = p2p();
    const input = { poNumber, invoiceDate: TODAY, postingDate: TODAY, reference: "INV-DUP-PO", quantity: 50, unitPriceCents: 5000 };
    const { state: after } = postMiro(state, input);
    expect(() => postMiro(after, input)).toThrow(/Duplicate invoice/);
  });
});

describe("seed scenario + F110/FBL", () => {
  it("seed: PO+GR open GR/IR, KR due vendor item, DR customer item", () => {
    const s = createSeedState(TODAY);
    expect(s.purchaseOrders[0].poNumber).toBe("4500000001");
    expect(accountBalanceCents(s, "2015")).toBe(-500000);
    expect(openItems(s, { vendorId: "V100002", status: "open" })).toHaveLength(1);
    expect(openItems(s, { customerId: "C200001", status: "open" })[0].amountCents).toBe(1050000);
    const proposal = paymentProposal(s, TODAY);
    expect(proposal.payable.map((i) => i.vendorId)).toEqual(["V100002"]);
    const run = runPaymentProgram(s, TODAY);
    expect(run.paymentDocs).toHaveLength(1);
    expect(openItems(run.state, { vendorId: "V100002", status: "open" })).toHaveLength(0);
  });
});
