// BMK SAP-style training simulator — atomic posting engine (original code).
//
// Independent training simulation for company code 1000 "BMK Trading LLC"
// (fictional seed data). Transaction codes and field labels are functional
// identifiers used nominatively for training interoperability; this is not
// affiliated with, endorsed by, or certified by SAP SE.
//
// Design: every posting is validated completely (balance to the cent,
// posting period, duplicate invoice, reconciliation-account protection,
// cost-center field status, tax-code generation) BEFORE anything is
// committed. `postDocument` works on a deep copy and only returns the new
// state on success, so a failed posting can never leave a partial document
// behind — the same all-or-nothing guarantee a database transaction gives.
// Amounts are integer cents everywhere; no floating-point money.

export const COMPANY_CODE = "1000";
export const COMPANY_NAME = "BMK Trading LLC (training company)";
export const SAP_DISCLAIMER =
  "BMK Career Simulation is an independent training simulator. It is not affiliated with, endorsed by, or certified by SAP SE. SAP, and the names of SAP products/services mentioned, are trademarks of SAP SE. Screens are original simulations of common accounting workflows for education.";

export type DocType = "SA" | "KR" | "KZ" | "KG" | "DR" | "DZ" | "DG" | "RE" | "WE" | "WL" | "RV" | "AB" | "ZP";

// Document number ranges per document type (fiscal-year dependent).
export const DOC_NUMBER_RANGES: Record<DocType, number> = {
  SA: 1000000000, AB: 1000000000, KR: 1900000000, KG: 1700000000,
  KZ: 1500000000, DR: 1800000000, DG: 1600000000, DZ: 1400000000,
  RE: 5100000000, WE: 5000000000, WL: 4900000000, RV: 9000000000, ZP: 2000000000,
};

export type TaxCode = { code: string; ratePct: number; direction: "input" | "output"; account: string; label: string };
export const TAX_CODES: Record<string, TaxCode> = {
  V1: { code: "V1", ratePct: 5, direction: "input", account: "1150", label: "UAE input VAT 5%" },
  A1: { code: "A1", ratePct: 5, direction: "output", account: "2050", label: "UAE output VAT 5%" },
  V2: { code: "V2", ratePct: 15, direction: "input", account: "1150", label: "Saudi input VAT 15%" },
  A2: { code: "A2", ratePct: 15, direction: "output", account: "2050", label: "Saudi output VAT 15%" },
  V0: { code: "V0", ratePct: 0, direction: "input", account: "1150", label: "Input VAT 0%" },
  A0: { code: "A0", ratePct: 0, direction: "output", account: "2050", label: "Output VAT 0%" },
};

export type AccountInfo = {
  code: string; name: string; type: "asset" | "liability" | "equity" | "revenue" | "expense";
  reconciliation?: "vendor" | "customer"; openItem?: boolean; costCenterRequired?: boolean;
};
// Training chart of accounts anchor (subset used by the simulator screens;
// codes match the platform COA — 1010 is Cash on Hand there, so bank is
// 1020 and bank clearing 1015; price difference 5090, GR/IR 2015).
export const ACCOUNTS: Record<string, AccountInfo> = {
  "1010": { code: "1010", name: "Cash on Hand", type: "asset" },
  "1015": { code: "1015", name: "Bank Clearing", type: "asset", openItem: true },
  "1020": { code: "1020", name: "Cash at Bank - Current", type: "asset" },
  "1100": { code: "1100", name: "Accounts Receivable (recon)", type: "asset", reconciliation: "customer", openItem: true },
  "1150": { code: "1150", name: "VAT Receivable (Input)", type: "asset" },
  "1200": { code: "1200", name: "Inventory", type: "asset" },
  "1500": { code: "1500", name: "Property, Plant & Equipment", type: "asset" },
  "2010": { code: "2010", name: "Accounts Payable (recon)", type: "liability", reconciliation: "vendor", openItem: true },
  "2015": { code: "2015", name: "GR/IR Clearing", type: "liability", openItem: true },
  "2020": { code: "2020", name: "Accrued Expenses", type: "liability" },
  "2050": { code: "2050", name: "VAT Payable (Output)", type: "liability" },
  "2100": { code: "2100", name: "Short-term Bank Loans", type: "liability" },
  "3010": { code: "3010", name: "Share Capital", type: "equity" },
  "4010": { code: "4010", name: "Sales Revenue", type: "revenue" },
  "5010": { code: "5010", name: "Cost of Goods Sold", type: "expense", costCenterRequired: true },
  "5090": { code: "5090", name: "GR/IR Price Difference", type: "expense", costCenterRequired: true },
  "6010": { code: "6010", name: "Salaries & Wages", type: "expense", costCenterRequired: true },
  "6020": { code: "6020", name: "Rent Expense", type: "expense", costCenterRequired: true },
  "6040": { code: "6040", name: "Utilities", type: "expense", costCenterRequired: true },
  "6090": { code: "6090", name: "Bank Charges", type: "expense", costCenterRequired: true },
  "6200": { code: "6200", name: "Other Expenses", type: "expense", costCenterRequired: true },
};

export type Party = { id: string; code: string; name: string; paymentTermsDays: number };
// Fictional seed master data — never real companies.
export const SEED_VENDORS: Party[] = [
  { id: "V100001", code: "V100001", name: "Desert Falcon Trading LLC", paymentTermsDays: 30 },
  { id: "V100002", code: "V100002", name: "Palm Oasis Supplies LLC", paymentTermsDays: 45 },
  { id: "V100003", code: "V100003", name: "North Dune Logistics LLC", paymentTermsDays: 30 },
];
export const SEED_CUSTOMERS: Party[] = [
  { id: "C200001", code: "C200001", name: "Coral Bay Retail LLC", paymentTermsDays: 30 },
  { id: "C200002", code: "C200002", name: "Sahara Gate Hotels LLC", paymentTermsDays: 45 },
];

export type LineKind = "gl" | "vendor" | "customer" | "asset";
export type PostingLineInput = {
  kind?: LineKind;
  account: string; // GL account code; for vendor/customer lines the recon account
  dc: "D" | "C";
  amountCents: number;
  taxCode?: string;
  costCenter?: string;
  vendorId?: string;
  customerId?: string;
  dueDate?: string;
  assignment?: string;
  text?: string;
};

export type DocumentLine = Required<Pick<PostingLineInput, "account" | "dc" | "amountCents">> & {
  kind: LineKind;
  postingKey: string;
  taxCode?: string;
  costCenter?: string;
  vendorId?: string;
  customerId?: string;
  dueDate?: string;
  assignment?: string;
  text?: string;
  taxGenerated?: boolean;
  openItem: boolean;
  cleared: boolean;
  clearingDocNumber?: string;
  clearingDate?: string;
};

export type SapDocument = {
  companyCode: string;
  docType: DocType;
  docNumber: string;
  fiscalYear: number;
  postingDate: string;
  documentDate: string;
  reference?: string;
  currency: string;
  headerText?: string;
  status: "posted" | "parked" | "reversed";
  paymentBlock?: string; // e.g. "R" = blocked for payment (tolerance variance)
  reversalOf?: string;
  reversedBy?: string;
  source?: { poNumber?: string; grDocNumber?: string; invoiceDocNumber?: string };
  lines: DocumentLine[];
};

export type PurchaseOrder = {
  poNumber: string; vendorId: string; poDate: string; currency: string;
  material: string; quantity: number; unitPriceCents: number; taxCode: string;
  receivedQty: number; invoicedQty: number; invoicedNetCents: number;
  grDocNumbers: string[]; invoiceDocNumbers: string[];
};

export type SapState = {
  companyCode: string;
  documents: SapDocument[];
  purchaseOrders: PurchaseOrder[];
  closedPeriods: string[]; // "YYYY-MM"
  counters: Record<string, number>; // `${docType}/${fiscalYear}` -> last sequence
};

export class PostingError extends Error {}

export const toCents = (amount: number): number => {
  if (!Number.isFinite(amount)) throw new PostingError("Invalid amount");
  const cents = Math.round(amount * 100);
  if (Math.abs(amount * 100 - cents) > 0.001) throw new PostingError("Amounts must use at most two decimal places");
  return cents;
};
export const fmt = (cents: number): string =>
  (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function postingKeyFor(kind: LineKind, dc: "D" | "C"): string {
  if (kind === "vendor") return dc === "C" ? "31" : "21";
  if (kind === "customer") return dc === "D" ? "01" : "11";
  if (kind === "asset") return dc === "D" ? "70" : "75";
  return dc === "D" ? "40" : "50";
}

const periodOf = (date: string) => date.slice(0, 7);
const fiscalYearOf = (date: string) => Number(date.slice(0, 4));
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type PostInput = {
  docType: DocType;
  postingDate: string;
  documentDate?: string;
  reference?: string;
  currency?: string;
  headerText?: string;
  calculateTax?: boolean; // generate VAT lines from tax codes on GL lines
  paymentBlock?: string;
  source?: SapDocument["source"];
  lines: PostingLineInput[];
};

/** Expand tax-code lines into generated VAT lines (1150 input / 2050 output).
 *  Tax is never typed onto the VAT account and never lands on 2100. */
export function generateTaxLines(lines: PostingLineInput[]): PostingLineInput[] {
  const out: PostingLineInput[] = [];
  for (const l of lines) {
    out.push(l);
    if (!l.taxCode) continue;
    const tax = TAX_CODES[l.taxCode];
    if (!tax) throw new PostingError(`Tax code ${l.taxCode} is not defined in company code ${COMPANY_CODE}`);
    if (tax.ratePct === 0) continue;
    const taxCents = Math.round((l.amountCents * tax.ratePct) / 100);
    if (taxCents === 0) continue;
    out.push({
      kind: "gl", account: tax.account,
      dc: tax.direction === "input" ? "D" : "C",
      amountCents: taxCents, text: `VAT ${tax.code} (${tax.ratePct}%)`,
    });
  }
  return out;
}

function validateAndBuild(state: SapState, input: PostInput, opts: { parked: boolean }): DocumentLine[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.postingDate)) throw new PostingError("Invalid posting date");
  if (!opts.parked && state.closedPeriods.includes(periodOf(input.postingDate))) {
    throw new PostingError(
      `Posting period ${periodOf(input.postingDate).slice(5)} ${fiscalYearOf(input.postingDate)} is not open (OB52)`,
    );
  }
  const rawLines = input.calculateTax ? generateTaxLines(input.lines) : input.lines;
  if (rawLines.length < 2) throw new PostingError("A document needs at least two line items");

  const lines: DocumentLine[] = rawLines.map((l) => {
    const acct = ACCOUNTS[l.account];
    if (!acct) throw new PostingError(`Account ${l.account} does not exist in company code ${COMPANY_CODE}`);
    if (!Number.isInteger(l.amountCents) || l.amountCents <= 0) {
      throw new PostingError("Line amounts must be positive (use a credit memo / reversal for negative postings)");
    }
    const kind: LineKind = l.kind ?? "gl";
    if (acct.reconciliation && kind === "gl") {
      throw new PostingError(
        `Account ${l.account} is a reconciliation account — direct posting not possible (post via the ${acct.reconciliation} subledger)`,
      );
    }
    if (kind === "vendor" && acct.reconciliation !== "vendor") throw new PostingError("Vendor line must use the AP reconciliation account 2010");
    if (kind === "customer" && acct.reconciliation !== "customer") throw new PostingError("Customer line must use the AR reconciliation account 1100");
    if (kind === "vendor" && !l.vendorId) throw new PostingError("Vendor is required on a vendor line");
    if (kind === "customer" && !l.customerId) throw new PostingError("Customer is required on a customer line");
    if (acct.costCenterRequired && l.dc === "D" && !l.costCenter) {
      throw new PostingError(`Cost center is required for account ${l.account} (${acct.name})`);
    }
    return {
      ...l, kind,
      postingKey: postingKeyFor(kind, l.dc),
      taxGenerated: l.text?.startsWith("VAT ") && (l.account === "1150" || l.account === "2050") ? true : undefined,
      openItem: Boolean(acct.openItem) && !opts.parked,
      cleared: false,
    };
  });

  const debit = lines.filter((l) => l.dc === "D").reduce((s, l) => s + l.amountCents, 0);
  const credit = lines.filter((l) => l.dc === "C").reduce((s, l) => s + l.amountCents, 0);
  if (debit !== credit) {
    throw new PostingError(
      `Balance in transaction currency is not zero (debit ${fmt(debit)} / credit ${fmt(credit)}, difference ${fmt(Math.abs(debit - credit))})`,
    );
  }

  // Duplicate-invoice check: same vendor + reference + gross + document date.
  if ((input.docType === "KR" || input.docType === "RE") && input.reference) {
    const vendorLine = lines.find((l) => l.kind === "vendor");
    const docDate = input.documentDate ?? input.postingDate;
    const dup = state.documents.some((d) =>
      d.status !== "parked" && (d.docType === "KR" || d.docType === "RE") &&
      d.reference === input.reference && d.documentDate === docDate &&
      d.lines.some((l) => l.kind === "vendor" && l.vendorId === vendorLine?.vendorId && l.amountCents === vendorLine?.amountCents),
    );
    if (dup) throw new PostingError(`Duplicate invoice: vendor + reference ${input.reference} + amount already posted`);
  }
  return lines;
}

function nextDocNumber(state: SapState, docType: DocType, fiscalYear: number): string {
  const key = `${docType}/${fiscalYear}`;
  const seq = (state.counters[key] ?? 0) + 1;
  state.counters[key] = seq;
  return String(DOC_NUMBER_RANGES[docType] + seq);
}

function commit(state: SapState, input: PostInput, parked: boolean): { state: SapState; document: SapDocument } {
  const next: SapState = JSON.parse(JSON.stringify(state)) as SapState;
  const lines = validateAndBuild(next, input, { parked }); // throws -> nothing committed
  const fiscalYear = fiscalYearOf(input.postingDate);
  const document: SapDocument = {
    companyCode: COMPANY_CODE,
    docType: input.docType,
    docNumber: nextDocNumber(next, input.docType, fiscalYear),
    fiscalYear,
    postingDate: input.postingDate,
    documentDate: input.documentDate ?? input.postingDate,
    reference: input.reference,
    currency: input.currency ?? "AED",
    headerText: input.headerText,
    status: parked ? "parked" : "posted",
    paymentBlock: input.paymentBlock,
    source: input.source,
    lines,
  };
  next.documents.push(document);
  return { state: next, document };
}

/** Simulate: exact Dr/Cr lines incl. generated tax, without committing. */
export function simulate(state: SapState, input: PostInput): DocumentLine[] {
  return validateAndBuild(state, input, { parked: false });
}

/** Atomic post: either the whole document exists in the returned state or
 *  a PostingError is thrown and the caller's state is untouched. */
export function postDocument(state: SapState, input: PostInput) {
  return commit(state, input, false);
}

/** Park (FV50-style): numbered document, no open items, period may be closed. */
export function parkDocument(state: SapState, input: PostInput) {
  return commit(state, input, true);
}

/** Post a parked document (FBV0-style): full validation runs again now. */
export function postParkedDocument(state: SapState, docNumber: string, postingDate?: string) {
  const next: SapState = JSON.parse(JSON.stringify(state)) as SapState;
  const doc = next.documents.find((d) => d.docNumber === docNumber && d.status === "parked");
  if (!doc) throw new PostingError(`Parked document ${docNumber} not found`);
  const date = postingDate ?? doc.postingDate;
  const lines = validateAndBuild(next, {
    docType: doc.docType, postingDate: date, documentDate: doc.documentDate,
    reference: doc.reference, currency: doc.currency, headerText: doc.headerText,
    lines: doc.lines.map(({ postingKey: _pk, openItem: _oi, cleared: _c, taxGenerated: _tg, ...l }) => l),
  }, { parked: false });
  doc.lines = lines;
  doc.postingDate = date;
  doc.fiscalYear = fiscalYearOf(date);
  doc.status = "posted";
  return { state: next, document: doc };
}

/** FB08 reversal: mirror document (doc type AB), both sides linked, the
 *  original's open items are cleared by the reversal document. */
export function reverseDocument(
  state: SapState, docNumber: string,
  opts: { reversalDate: string; reason?: "01" | "02" },
) {
  const next: SapState = JSON.parse(JSON.stringify(state)) as SapState;
  const original = next.documents.find((d) => d.docNumber === docNumber);
  if (!original) throw new PostingError(`Document ${docNumber} not found in company code ${COMPANY_CODE}`);
  if (original.status === "parked") throw new PostingError("A parked document cannot be reversed — post or delete it first");
  if (original.status === "reversed") throw new PostingError(`Document ${docNumber} has already been reversed by ${original.reversedBy}`);
  if (original.reversalOf) throw new PostingError("A reversal document cannot itself be reversed");

  const { state: after, document: reversal } = postDocument(next, {
    docType: "AB",
    postingDate: opts.reversalDate,
    documentDate: opts.reversalDate,
    reference: original.reference,
    currency: original.currency,
    headerText: `Reversal of ${original.docNumber} (reason ${opts.reason ?? "01"})`,
    source: original.source,
    lines: original.lines.map((l) => ({
      kind: l.kind, account: l.account, dc: l.dc === "D" ? "C" : "D",
      amountCents: l.amountCents, costCenter: l.costCenter,
      vendorId: l.vendorId, customerId: l.customerId, text: l.text,
    })),
  });
  const orig = after.documents.find((d) => d.docNumber === docNumber)!;
  const rev = after.documents.find((d) => d.docNumber === reversal.docNumber)!;
  orig.status = "reversed";
  orig.reversedBy = rev.docNumber;
  rev.reversalOf = orig.docNumber;
  for (const l of orig.lines) {
    if (l.openItem && !l.cleared) { l.cleared = true; l.clearingDocNumber = rev.docNumber; l.clearingDate = opts.reversalDate; }
  }
  for (const l of rev.lines) {
    if (l.openItem) { l.cleared = true; l.clearingDocNumber = orig.docNumber; l.clearingDate = opts.reversalDate; }
  }
  return { state: after, document: rev };
}

// ---------- Procure-to-pay: ME21N (no posting) -> MIGO (WE) -> MIRO (RE) ----------

export function createPurchaseOrder(
  state: SapState,
  input: { vendorId: string; poDate: string; material: string; quantity: number; unitPriceCents: number; taxCode: string; currency?: string },
) {
  if (input.quantity <= 0 || input.unitPriceCents < 0) throw new PostingError("PO quantity/price invalid");
  if (!TAX_CODES[input.taxCode]) throw new PostingError(`Tax code ${input.taxCode} is not defined`);
  const next: SapState = JSON.parse(JSON.stringify(state)) as SapState;
  const po: PurchaseOrder = {
    poNumber: `4500${String(next.purchaseOrders.length + 1).padStart(6, "0")}`,
    vendorId: input.vendorId, poDate: input.poDate, currency: input.currency ?? "AED",
    material: input.material, quantity: input.quantity, unitPriceCents: input.unitPriceCents,
    taxCode: input.taxCode, receivedQty: 0, invoicedQty: 0, invoicedNetCents: 0,
    grDocNumbers: [], invoiceDocNumbers: [],
  };
  next.purchaseOrders.push(po);
  return { state: next, purchaseOrder: po };
}

/** MIGO goods receipt (movement 101): Dr Inventory 1200 / Cr GR/IR 2015.
 *  AP (2010) is NOT touched at goods receipt — no double liability. */
export function postGoodsReceipt(
  state: SapState,
  input: { poNumber: string; quantity: number; postingDate: string; deliveryNote?: string },
) {
  const po = state.purchaseOrders.find((p) => p.poNumber === input.poNumber);
  if (!po) throw new PostingError(`Purchase order ${input.poNumber} not found`);
  if (input.quantity <= 0) throw new PostingError("Goods receipt quantity must be positive");
  if (po.receivedQty + input.quantity > po.quantity) {
    throw new PostingError(`Over-delivery: PO ${po.poNumber} ordered ${po.quantity}, already received ${po.receivedQty}`);
  }
  const amountCents = Math.round(input.quantity * po.unitPriceCents);
  const { state: after, document } = postDocument(state, {
    docType: "WE", postingDate: input.postingDate, reference: input.deliveryNote,
    currency: po.currency, headerText: `Goods receipt PO ${po.poNumber}`,
    source: { poNumber: po.poNumber },
    lines: [
      { account: "1200", dc: "D", amountCents, text: po.material, assignment: po.poNumber },
      { account: "2015", dc: "C", amountCents, text: "GR/IR Clearing", assignment: po.poNumber },
    ],
  });
  const poAfter = after.purchaseOrders.find((p) => p.poNumber === po.poNumber)!;
  poAfter.receivedQty += input.quantity;
  poAfter.grDocNumbers.push(document.docNumber);
  return { state: after, document };
}

export type MiroInput = {
  poNumber: string;
  invoiceDate: string;
  postingDate: string;
  reference: string;
  quantity: number;
  unitPriceCents: number; // invoiced price
  taxCode?: string;
  dueDate?: string;
};
export type MiroMatch = {
  expectedNetCents: number; invoicedNetCents: number; varianceCents: number;
  taxCents: number; grossCents: number; withinTolerance: boolean; paymentBlock?: string;
  warnings: string[];
};

/** Three-way match preview (PO price/qty vs GR qty vs invoice). */
export function miroMatch(state: SapState, input: MiroInput): MiroMatch {
  const po = state.purchaseOrders.find((p) => p.poNumber === input.poNumber);
  if (!po) throw new PostingError(`Purchase order ${input.poNumber} not found`);
  const tax = TAX_CODES[input.taxCode ?? po.taxCode];
  if (!tax || tax.direction !== "input") throw new PostingError("MIRO needs an input tax code (e.g. V1/V2)");
  const expectedNetCents = Math.round(input.quantity * po.unitPriceCents);
  const invoicedNetCents = Math.round(input.quantity * input.unitPriceCents);
  const varianceCents = invoicedNetCents - expectedNetCents;
  const taxCents = Math.round((invoicedNetCents * tax.ratePct) / 100);
  // Tolerance key PP (price variance): 5% of expected value, min 1.00.
  const toleranceCents = Math.max(100, Math.round(expectedNetCents * 0.05));
  const withinTolerance = Math.abs(varianceCents) <= toleranceCents;
  const warnings: string[] = [];
  if (!withinTolerance) warnings.push(`Price variance ${fmt(varianceCents)} exceeds tolerance — document will be blocked for payment (release via MRBR)`);
  return {
    expectedNetCents, invoicedNetCents, varianceCents, taxCents,
    grossCents: invoicedNetCents + taxCents, withinTolerance,
    paymentBlock: withinTolerance ? undefined : "R", warnings,
  };
}

/** MIRO logistics invoice verification (doc type RE):
 *  Dr GR/IR 2015 (expected value) +/- Dr/Cr price difference 5090,
 *  Dr Input VAT 1150 (generated from tax code), Cr Vendor 2010 (gross).
 *  Qty above goods-received qty is a hard error (GR-based IV); price
 *  variance beyond tolerance posts but blocks the item for payment. */
export function postMiro(state: SapState, input: MiroInput) {
  const po = state.purchaseOrders.find((p) => p.poNumber === input.poNumber);
  if (!po) throw new PostingError(`Purchase order ${input.poNumber} not found`);
  if (!input.reference?.trim()) throw new PostingError("Reference (vendor invoice number) is required for the duplicate check");
  if (input.quantity <= 0) throw new PostingError("Invoice quantity must be positive");
  const openGrQty = po.receivedQty - po.invoicedQty;
  if (input.quantity > openGrQty) {
    throw new PostingError(
      `Invoice quantity ${input.quantity} exceeds goods-received quantity not yet invoiced (${openGrQty}) — GR-based invoice verification`,
    );
  }
  const m = miroMatch(state, input);
  const vendor = SEED_VENDORS.find((v) => v.id === po.vendorId);
  const lines: PostingLineInput[] = [
    { account: "2015", dc: "D", amountCents: m.expectedNetCents, text: "GR/IR Clearing", assignment: po.poNumber },
  ];
  if (m.varianceCents > 0) lines.push({ account: "5090", dc: "D", amountCents: m.varianceCents, costCenter: "1000", text: "Price difference" });
  if (m.varianceCents < 0) lines.push({ account: "5090", dc: "C", amountCents: -m.varianceCents, text: "Price difference" });
  if (m.taxCents > 0) lines.push({ account: "1150", dc: "D", amountCents: m.taxCents, text: `VAT ${input.taxCode ?? po.taxCode}` });
  lines.push({
    kind: "vendor", account: "2010", dc: "C", amountCents: m.grossCents, vendorId: po.vendorId,
    dueDate: input.dueDate ?? addDays(input.invoiceDate, vendor?.paymentTermsDays ?? 30),
    text: `Vendor invoice ${input.reference}`, assignment: po.poNumber,
  });
  const { state: after, document } = postDocument(state, {
    docType: "RE", postingDate: input.postingDate, documentDate: input.invoiceDate,
    reference: input.reference, currency: po.currency,
    headerText: `Invoice verification PO ${po.poNumber}`,
    paymentBlock: m.paymentBlock,
    source: { poNumber: po.poNumber, grDocNumber: po.grDocNumbers[po.grDocNumbers.length - 1] },
    lines,
  });
  const poAfter = after.purchaseOrders.find((p) => p.poNumber === po.poNumber)!;
  poAfter.invoicedQty += input.quantity;
  poAfter.invoicedNetCents += m.invoicedNetCents;
  poAfter.invoiceDocNumbers.push(document.docNumber);
  // Clear the GR/IR open item(s) of this PO up to the expected value.
  let remaining = m.expectedNetCents;
  for (const d of after.documents) {
    if (remaining <= 0) break;
    if (d.docType !== "WE" || d.source?.poNumber !== po.poNumber) continue;
    for (const l of d.lines) {
      if (l.account === "2015" && l.openItem && !l.cleared && l.amountCents <= remaining) {
        l.cleared = true; l.clearingDocNumber = document.docNumber; l.clearingDate = input.postingDate;
        remaining -= l.amountCents;
      }
    }
  }
  if (remaining === 0) {
    const doc = after.documents.find((d) => d.docNumber === document.docNumber)!;
    for (const l of doc.lines) if (l.account === "2015") { l.cleared = true; l.clearingDocNumber = po.grDocNumbers[0]; l.clearingDate = input.postingDate; }
  }
  return { state: after, document, match: m };
}

/** MRBR-style release of a payment block after investigation. */
export function releasePaymentBlock(state: SapState, docNumber: string) {
  const next: SapState = JSON.parse(JSON.stringify(state)) as SapState;
  const doc = next.documents.find((d) => d.docNumber === docNumber);
  if (!doc) throw new PostingError(`Document ${docNumber} not found`);
  delete doc.paymentBlock;
  return { state: next, document: doc };
}

// ---------- Open items, FBL1N/FBL5N, F110 ----------

export type OpenItem = {
  docNumber: string; docType: DocType; fiscalYear: number; postingDate: string;
  account: string; dc: "D" | "C"; amountCents: number; signedCents: number;
  vendorId?: string; customerId?: string; dueDate?: string; reference?: string;
  cleared: boolean; clearingDocNumber?: string; paymentBlock?: string; text?: string;
};

export function openItems(state: SapState, filter: { vendorId?: string; customerId?: string; account?: string; status?: "open" | "cleared" | "all" } = {}): OpenItem[] {
  const items: OpenItem[] = [];
  for (const d of state.documents) {
    if (d.status === "parked") continue;
    for (const l of d.lines) {
      if (!l.openItem) continue;
      if (filter.vendorId && l.vendorId !== filter.vendorId) continue;
      if (filter.customerId && l.customerId !== filter.customerId) continue;
      if (filter.account && l.account !== filter.account) continue;
      if (filter.status === "open" && l.cleared) continue;
      if (filter.status === "cleared" && !l.cleared) continue;
      items.push({
        docNumber: d.docNumber, docType: d.docType, fiscalYear: d.fiscalYear, postingDate: d.postingDate,
        account: l.account, dc: l.dc, amountCents: l.amountCents,
        signedCents: l.dc === "D" ? l.amountCents : -l.amountCents,
        vendorId: l.vendorId, customerId: l.customerId, dueDate: l.dueDate,
        reference: d.reference, cleared: l.cleared, clearingDocNumber: l.clearingDocNumber,
        paymentBlock: d.paymentBlock, text: l.text,
      });
    }
  }
  return items.sort((a, b) => a.postingDate.localeCompare(b.postingDate) || a.docNumber.localeCompare(b.docNumber));
}

export type PaymentProposal = {
  payable: OpenItem[]; exceptions: Array<{ item: OpenItem; reason: string }>;
};

/** F110 proposal: due, unblocked vendor credit open items; everything else
 *  is listed as an exception with its reason (never silently dropped). */
export function paymentProposal(state: SapState, runDate: string): PaymentProposal {
  const payable: OpenItem[] = [];
  const exceptions: PaymentProposal["exceptions"] = [];
  for (const item of openItems(state, { status: "open" })) {
    if (!item.vendorId || item.dc !== "C") continue;
    if (item.paymentBlock) exceptions.push({ item, reason: `Blocked for payment (${item.paymentBlock}) — release in MRBR first` });
    else if (item.dueDate && item.dueDate > runDate) exceptions.push({ item, reason: `Not due until ${item.dueDate}` });
    else payable.push(item);
  }
  return { payable, exceptions };
}

/** F110 payment run: one ZP document per vendor, Dr Vendor 2010 /
 *  Cr Bank Clearing 1015, clearing the paid open items. */
export function runPaymentProgram(state: SapState, runDate: string) {
  const proposal = paymentProposal(state, runDate);
  if (proposal.payable.length === 0) throw new PostingError("Payment proposal contains no payable items");
  let current = state;
  const paymentDocs: SapDocument[] = [];
  const byVendor = new Map<string, OpenItem[]>();
  for (const item of proposal.payable) {
    const list = byVendor.get(item.vendorId!) ?? [];
    list.push(item); byVendor.set(item.vendorId!, list);
  }
  for (const [vendorId, items] of byVendor) {
    const total = items.reduce((s, i) => s + i.amountCents, 0);
    const { state: after, document } = postDocument(current, {
      docType: "ZP", postingDate: runDate, currency: "AED",
      headerText: `Payment run ${runDate} vendor ${vendorId}`,
      lines: [
        { kind: "vendor", account: "2010", dc: "D", amountCents: total, vendorId, text: "Vendor payment" },
        { account: "1015", dc: "C", amountCents: total, text: "Bank clearing" },
      ],
    });
    current = after;
    paymentDocs.push(document);
    for (const d of current.documents) {
      for (const l of d.lines) {
        if (l.openItem && !l.cleared && items.some((i) => i.docNumber === d.docNumber && i.amountCents === l.amountCents && l.vendorId === vendorId)) {
          l.cleared = true; l.clearingDocNumber = document.docNumber; l.clearingDate = runDate;
        }
      }
    }
    const zp = current.documents.find((d) => d.docNumber === document.docNumber)!;
    for (const l of zp.lines) if (l.openItem) { l.cleared = true; l.clearingDocNumber = items[0].docNumber; l.clearingDate = runDate; }
  }
  return { state: current, paymentDocs, proposal };
}

/** Document flow chain for FB03: PO -> GR (WE) -> invoice (RE/KR) -> payment. */
export function documentFlow(state: SapState, docNumber: string): SapDocument[] {
  const doc = state.documents.find((d) => d.docNumber === docNumber);
  if (!doc) return [];
  const poNumber = doc.source?.poNumber;
  const chain = new Map<string, SapDocument>();
  chain.set(doc.docNumber, doc);
  if (poNumber) {
    for (const d of state.documents) if (d.source?.poNumber === poNumber) chain.set(d.docNumber, d);
  }
  for (const d of state.documents) {
    for (const l of d.lines) {
      if (l.clearingDocNumber && chain.has(l.clearingDocNumber)) chain.set(d.docNumber, d);
      if (chain.has(d.docNumber) && l.clearingDocNumber) {
        const clearing = state.documents.find((x) => x.docNumber === l.clearingDocNumber);
        if (clearing) chain.set(clearing.docNumber, clearing);
      }
    }
  }
  if (doc.reversedBy) { const r = state.documents.find((d) => d.docNumber === doc.reversedBy); if (r) chain.set(r.docNumber, r); }
  if (doc.reversalOf) { const r = state.documents.find((d) => d.docNumber === doc.reversalOf); if (r) chain.set(r.docNumber, r); }
  return [...chain.values()].sort((a, b) => a.postingDate.localeCompare(b.postingDate) || a.docNumber.localeCompare(b.docNumber));
}

/** Account balance from posted documents (parked excluded). */
export function accountBalanceCents(state: SapState, account: string): number {
  let bal = 0;
  for (const d of state.documents) {
    if (d.status === "parked") continue;
    for (const l of d.lines) if (l.account === account) bal += l.dc === "D" ? l.amountCents : -l.amountCents;
  }
  return bal;
}

// ---------- Fictional seed scenario (company code 1000) ----------

export function createSeedState(today = new Date().toISOString().slice(0, 10)): SapState {
  let state: SapState = {
    companyCode: COMPANY_CODE, documents: [], purchaseOrders: [],
    // OB52 example: the period two months ago is closed.
    closedPeriods: [periodOf(addDays(today, -62))],
    counters: {},
  };
  // ME21N: PO 100 units @ 50.00, tax code V1 (UAE 5%).
  let r = createPurchaseOrder(state, {
    vendorId: "V100001", poDate: addDays(today, -7), material: "Training laptops (fictional)",
    quantity: 100, unitPriceCents: 5000, taxCode: "V1",
  });
  state = r.state;
  // MIGO: full goods receipt -> Dr 1200 / Cr 2015 = 5,000.00, AP untouched.
  state = postGoodsReceipt(state, { poNumber: r.purchaseOrder.poNumber, quantity: 100, postingDate: addDays(today, -5), deliveryNote: "DN-1001" }).state;
  // FB60-style non-PO vendor invoice (KR), due soon: rent 5,000 + 5% VAT.
  state = postDocument(state, {
    docType: "KR", postingDate: addDays(today, -3), documentDate: addDays(today, -3),
    reference: "INV-RENT-001", headerText: "Office rent (non-PO)", calculateTax: true,
    lines: [
      { account: "6020", dc: "D", amountCents: 500000, taxCode: "V1", costCenter: "1000", text: "Office rent" },
      { kind: "vendor", account: "2010", dc: "C", amountCents: 525000, vendorId: "V100002", dueDate: addDays(today, -1), text: "Vendor invoice INV-RENT-001" },
    ],
  }).state;
  // FB70-style customer invoice (DR): service sale 10,000 + 5% VAT.
  state = postDocument(state, {
    docType: "DR", postingDate: addDays(today, -2), documentDate: addDays(today, -2),
    reference: "INV-SALE-001", headerText: "Training services", calculateTax: true,
    lines: [
      { kind: "customer", account: "1100", dc: "D", amountCents: 1050000, customerId: "C200001", dueDate: addDays(today, 28), text: "Customer invoice" },
      { account: "4010", dc: "C", amountCents: 1000000, taxCode: "A1", text: "Sales revenue" },
    ],
  }).state;
  return state;
}
