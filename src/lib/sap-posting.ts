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
// The historical *Cents fields store integer minor units (including fils/baisa).
import { COUNTRY_PACK_META, getCountryPackMeta } from "../data/country-pack-meta";
import { journalTotals } from "./journal-validation";

export const COMPANY_CODE = "1000";
export const COMPANY_NAME = "BMK Trading LLC (training company)";
export const SAP_DISCLAIMER =
  "BMK Career Simulation is an independent training simulator. It is not affiliated with, endorsed by, or certified by SAP SE. SAP, and the names of SAP products/services mentioned, are trademarks of SAP SE. Screens are original simulations of common accounting workflows for education.";

export type DocType =
  | "SA"
  | "KR"
  | "KZ"
  | "KG"
  | "DR"
  | "DZ"
  | "DG"
  | "RE"
  | "WE"
  | "WL"
  | "RV"
  | "AB"
  | "ZP";

// Document number ranges per document type (fiscal-year dependent).
export const DOC_NUMBER_RANGES: Record<DocType, number> = {
  SA: 1000000000,
  AB: 1000000000,
  KR: 1900000000,
  KG: 1700000000,
  KZ: 1500000000,
  DR: 1800000000,
  DG: 1600000000,
  DZ: 1400000000,
  RE: 5100000000,
  WE: 5000000000,
  WL: 4900000000,
  RV: 9000000000,
  ZP: 2000000000,
};

export type TaxCode = {
  code: string;
  ratePct: number;
  direction: "input" | "output";
  account: string;
  label: string;
};
// Keep the existing V1/A1 and V2/A2 training codes. Rates and accounts
// come from the pack, including the distinction between zero and no VAT.
// EVERY VAT pack needs a suffix: packs missing here used to collapse onto
// one shared "Vundefined" code carrying the last pack's rate, so their seed
// ledger threw "Balance ... is not zero" and FB60 dead-ended on
// "ledger could not be loaded" (MA/GB/DE/TN and 10 more, 2026-12-19).
// Legacy 1-5 are preserved (stored documents/drafts reference them); the
// rest are assigned once and must never be renumbered. A guard test asserts
// every VAT pack has a unique suffix.
const suffix: Record<string, string> = {
  AE: "1",
  SA: "2",
  EG: "3",
  OM: "4",
  BH: "5",
  JO: "6",
  LB: "7",
  YE: "8",
  PS: "9",
  TN: "A",
  DZ: "B",
  MA: "C",
  SD: "D",
  DE: "E",
  GB: "F",
  FR: "G",
  NL: "H",
  ES: "J",
  IT: "K",
  IE: "L",
};
export const TAX_CODES: Record<string, TaxCode> = {
  V0: { code: "V0", direction: "input", ratePct: 0, account: "1150", label: "Input 0%" },
  A0: { code: "A0", direction: "output", ratePct: 0, account: "2050", label: "Output 0%" },
};
for (const pack of COUNTRY_PACK_META) {
  const profile = pack.simulation;
  if (!profile?.vatInForce || !suffix[pack.code]) continue;
  for (const direction of ["input", "output"] as const) {
    const code = (direction === "input" ? "V" : "A") + suffix[pack.code];
    const account = direction === "input" ? profile.inputVatAccount : profile.outputVatAccount;
    TAX_CODES[code] = {
      code,
      direction,
      account: account ?? "",
      ratePct: profile.vatRatePercent,
      label: pack.code + " " + direction + " VAT " + profile.vatRatePercent + "%",
    };
  }
}

export function settings(state: Pick<SapState, "country">) {
  const pack = getCountryPackMeta(state.country ?? "AE");
  if (!pack?.simulation) throw new PostingError("Unknown simulation country");
  const { currencyDecimals: decimals, vatInForce, vatRatePercent } = pack.simulation;
  if (vatInForce && !suffix[pack.code])
    throw new PostingError("No tax code assigned for simulation country " + pack.code);
  const id = vatInForce ? suffix[pack.code] : "0";
  return {
    country: pack.code,
    currency: pack.currency.code,
    decimals,
    factor: 10 ** decimals,
    input: "V" + id,
    output: "A" + id,
    vatInForce,
    vatRatePercent,
  };
}

export function taxChoices(state: SapState, direction?: TaxCode["direction"]) {
  const cfg = settings(state);
  return Object.values(TAX_CODES).filter(
    (t) =>
      (!direction || t.direction === direction) &&
      (!state.country || !t.ratePct || t.code === cfg.input || t.code === cfg.output),
  );
}
export function taxFor(state: SapState, code: string, direction: TaxCode["direction"]) {
  const tax = taxChoices(state, direction).find((t) => t.code === code);
  if (!tax) throw new PostingError("Invalid " + direction + " tax code " + code);
  const account = direction === "input" ? "1150" : "2050";
  if (tax.ratePct && (tax.account !== account || !ACCOUNTS[account]))
    throw new PostingError("Missing or incorrect VAT account " + account);
  return tax;
}

export type AccountInfo = {
  code: string;
  name: string;
  type: "asset" | "liability" | "equity" | "revenue" | "expense";
  reconciliation?: "vendor" | "customer";
  openItem?: boolean;
  costCenterRequired?: boolean;
};
// Training chart of accounts anchor (subset used by the simulator screens;
// codes match the platform COA — 1010 is Cash on Hand there, so bank is
// 1020 and bank clearing 1015; price difference 5090, GR/IR 2015).
export const ACCOUNTS: Record<string, AccountInfo> = {
  "1010": { code: "1010", name: "Cash on Hand", type: "asset" },
  "1015": { code: "1015", name: "Bank Clearing", type: "asset", openItem: true },
  "1020": { code: "1020", name: "Cash at Bank - Current", type: "asset" },
  "1100": {
    code: "1100",
    name: "Accounts Receivable (recon)",
    type: "asset",
    reconciliation: "customer",
    openItem: true,
  },
  "1150": { code: "1150", name: "VAT Receivable (Input)", type: "asset" },
  "1200": { code: "1200", name: "Inventory", type: "asset" },
  "1500": { code: "1500", name: "Property, Plant & Equipment", type: "asset" },
  "2010": {
    code: "2010",
    name: "Accounts Payable (recon)",
    type: "liability",
    reconciliation: "vendor",
    openItem: true,
  },
  "2015": { code: "2015", name: "GR/IR Clearing", type: "liability", openItem: true },
  "2020": { code: "2020", name: "Accrued Expenses", type: "liability" },
  "2050": { code: "2050", name: "VAT Payable (Output)", type: "liability" },
  "2100": { code: "2100", name: "Short-term Bank Loans", type: "liability" },
  "3010": { code: "3010", name: "Share Capital", type: "equity" },
  "4010": { code: "4010", name: "Sales Revenue", type: "revenue" },
  "5010": { code: "5010", name: "Cost of Goods Sold", type: "expense", costCenterRequired: true },
  "5090": {
    code: "5090",
    name: "GR/IR Price Difference",
    type: "expense",
    costCenterRequired: true,
  },
  "6010": { code: "6010", name: "Salaries & Wages", type: "expense", costCenterRequired: true },
  "6020": { code: "6020", name: "Rent Expense", type: "expense", costCenterRequired: true },
  "6040": { code: "6040", name: "Utilities", type: "expense", costCenterRequired: true },
  "6090": { code: "6090", name: "Bank Charges", type: "expense", costCenterRequired: true },
  "6200": { code: "6200", name: "Other Expenses", type: "expense", costCenterRequired: true },
};

export type Party = { id: string; code: string; name: string; paymentTermsDays: number; country?: string };
// Fictional seed master data — never real companies.
export const SEED_VENDORS: Party[] = [
  { id: "V100001", code: "V100001", name: "Desert Falcon Trading LLC", paymentTermsDays: 30, country: "AE" },
  { id: "V100002", code: "V100002", name: "Palm Oasis Supplies LLC", paymentTermsDays: 45, country: "AE" },
  { id: "V100003", code: "V100003", name: "North Dune Logistics LLC", paymentTermsDays: 30, country: "AE" },
  { id: "V100011", code: "V100011", name: "Nile Delta Trading Co.", paymentTermsDays: 30, country: "EG" },
  { id: "V100012", code: "V100012", name: "Cairo Office Supplies Co.", paymentTermsDays: 45, country: "EG" },
  { id: "V100021", code: "V100021", name: "Riyadh Falcon Trading Co.", paymentTermsDays: 30, country: "SA" },
  { id: "V100022", code: "V100022", name: "Jeddah Oasis Supplies Co.", paymentTermsDays: 45, country: "SA" },
];
export const SEED_CUSTOMERS: Party[] = [
  { id: "C200001", code: "C200001", name: "Coral Bay Retail LLC", paymentTermsDays: 30, country: "AE" },
  { id: "C200002", code: "C200002", name: "Sahara Gate Hotels LLC", paymentTermsDays: 45, country: "AE" },
  { id: "C200011", code: "C200011", name: "Alexandria Retail Co.", paymentTermsDays: 30, country: "EG" },
  { id: "C200021", code: "C200021", name: "Dammam Retail Co.", paymentTermsDays: 30, country: "SA" },
];
// Every other pack gets fictional local master data too. Without it,
// parties() fell back to foreign AE/EG/SA parties under e.g. MA/GB/DE/TN
// (and the seed scenario posted against another country's vendor).
for (const pack of COUNTRY_PACK_META) {
  if (!SEED_VENDORS.some((p) => p.country === pack.code)) {
    SEED_VENDORS.push(
      {
        id: `V${pack.code}001`,
        code: `V${pack.code}001`,
        name: `${pack.code} Training Supplies Co. (fictional)`,
        paymentTermsDays: 30,
        country: pack.code,
      },
      {
        id: `V${pack.code}002`,
        code: `V${pack.code}002`,
        name: `${pack.code} Training Logistics Co. (fictional)`,
        paymentTermsDays: 45,
        country: pack.code,
      },
    );
  }
  if (!SEED_CUSTOMERS.some((p) => p.country === pack.code)) {
    SEED_CUSTOMERS.push(
      {
        id: `C${pack.code}001`,
        code: `C${pack.code}001`,
        name: `${pack.code} Training Retail Co. (fictional)`,
        paymentTermsDays: 30,
        country: pack.code,
      },
      {
        id: `C${pack.code}002`,
        code: `C${pack.code}002`,
        name: `${pack.code} Training Services Co. (fictional)`,
        paymentTermsDays: 45,
        country: pack.code,
      },
    );
  }
}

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
  // Remaining credit on a partially matched GR. The original line never changes value.
  remainingCents?: number;
  matches?: { date: string; document: string; amountCents: number }[];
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
  source?: {
    poNumber?: string;
    grDocNumber?: string;
    invoiceDocNumber?: string;
    orderNumber?: string;
    deliveryNumber?: string;
    quantity?: number;
  };
  lines: DocumentLine[];
};

export type PurchaseOrder = {
  poNumber: string;
  vendorId: string;
  poDate: string;
  currency: string;
  material: string;
  quantity: number;
  unitPriceCents: number;
  taxCode: string;
  notes?: string;
  deliveryDate?: string;
  receivedQty: number;
  invoicedQty: number;
  invoicedNetCents: number;
  grDocNumbers: string[];
  invoiceDocNumbers: string[];
};

export type SalesOrder = {
  orderNumber: string;
  orderDate: string;
  customerId: string;
  material: string;
  quantity: number;
  unitPriceCents: number;
  taxCode: string;
  customerReference: string;
  deliveryDate: string;
};
export type Delivery = {
  deliveryNumber: string;
  orderNumber: string;
  quantity: number;
  postingDate: string;
  issueDocNumber: string;
  billingDocNumber?: string;
};
export type SapState = {
  country?: string;
  vendors?: Party[];
  customers?: Party[];
  salesOrders?: SalesOrder[];
  deliveries?: Delivery[];
  companyCode: string;
  documents: SapDocument[];
  purchaseOrders: PurchaseOrder[];
  closedPeriods: string[]; // "YYYY-MM"
  counters: Record<string, number>; // `${docType}/${fiscalYear}` -> last sequence
};

export class PostingError extends Error {}

export function checkDate(value: string, label = "posting date") {
  const d = new Date(value + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(d.getTime()) ||
    d.toISOString().slice(0, 10) !== value
  )
    throw new PostingError("Invalid " + label);
}
export function positive(n: number, label: string) {
  if (!Number.isSafeInteger(n) || n <= 0)
    throw new PostingError(label + " must be a positive whole number");
  return n;
}
export function percent(amount: number, rate: number) {
  if (!Number.isSafeInteger(amount * rate)) throw new PostingError("Invalid tax base or overflow");
  return Math.round((amount * rate) / 100);
}
export function toCents(amount: number, decimals = 2) {
  const n = amount * 10 ** decimals;
  if (!Number.isSafeInteger(Math.round(n)) || Math.abs(n - Math.round(n)) > 0.00001)
    throw new PostingError("Invalid amount, use at most " + decimals + " decimal places");
  return Math.round(n);
}
export function units(value: string) {
  if (!/^\d+$/.test(value.trim())) throw new PostingError("Enter a whole number of units");
  return positive(Number(value), "Units");
}
export function money(value: string, state: SapState) {
  const { decimals, factor } = settings(state);
  const [whole, fraction = ""] = value.trim().split(".");
  if (!/^\d+(?:\.\d+)?$/.test(value.trim()) || fraction.length > decimals)
    throw new PostingError("Enter an amount with up to " + decimals + " decimals");
  return positive(
    Number(whole) * factor + Number(fraction.padEnd(decimals, "0")),
    "Amount in minor units",
  );
}
export const fmt = (amount: number, decimals = 2): string =>
  (amount / 10 ** decimals).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export function parties(state: SapState, kind: "vendor" | "customer") {
  const all = kind === "vendor" ? (state.vendors ?? SEED_VENDORS) : (state.customers ?? SEED_CUSTOMERS);
  // Master data follows the simulation country (live defect: Egypt
  // onboarding still offered UAE vendors in FB60).
  const country = state.country ?? "AE";
  const local = all.filter((p) => p.country === country);
  // Unknown-country parties (legacy DB rows merged without country, stale
  // localStorage ledgers) must not leak into every country once local
  // master data exists; they appear only as a last-resort fallback.
  if (local.length) return local;
  // Stale merged ledgers: DB rows overwrote seed parties with country=null,
  // so no local party remains and unknown-country fallback leaked foreign
  // vendors under Egypt before reset. Seed master data for the simulation
  // country is the honest fallback; unknown rows never leak when it exists.
  const seed = (kind === "vendor" ? SEED_VENDORS : SEED_CUSTOMERS).filter((p) => p.country === country);
  if (seed.length) return seed;
  return all.filter((p) => !p.country).length ? all.filter((p) => !p.country) : all;
}
export function partyFor(state: SapState, kind: "vendor" | "customer", id?: string) {
  const all = kind === "vendor" ? (state.vendors ?? SEED_VENDORS) : (state.customers ?? SEED_CUSTOMERS);
  const party = all.find((p) => p.id === id);
  if (!party) throw new PostingError("Unknown " + kind + " " + (id ?? ""));
  return party;
}

export function postingKeyFor(kind: LineKind, dc: "D" | "C", docType?: DocType): string {
  if (kind === "vendor" && dc === "D" && (docType === "KZ" || docType === "ZP")) return "25";
  if (kind === "customer" && dc === "C" && docType === "DZ") return "15";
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

/** A manual VAT line replaces automatic VAT for that direction (FB60). */
export function generateTaxLines(lines: PostingLineInput[], state: SapState): PostingLineInput[] {
  const out: PostingLineInput[] = [];
  for (const l of lines) {
    out.push(l);
    if (!l.taxCode) continue;
    if ((l.kind && l.kind !== "gl") || ["1150", "2050", "2100"].includes(l.account))
      throw new PostingError("Tax codes require a taxable G/L base");
    const tax = taxFor(state, l.taxCode, l.dc === "D" ? "input" : "output");
    if (lines.some((x) => x.account === tax.account)) continue;
    const amountCents = percent(l.amountCents, tax.ratePct);
    if (amountCents)
      out.push({
        account: tax.account,
        dc: l.dc,
        amountCents,
        text: "VAT " + tax.code + " (" + tax.ratePct + "%)",
      });
  }
  return out;
}

function validateAndBuild(
  state: SapState,
  input: PostInput,
  opts: { parked: boolean },
): DocumentLine[] {
  checkDate(input.postingDate);
  checkDate(input.documentDate ?? input.postingDate, "document date");
  if (state.companyCode !== COMPANY_CODE || !Object.hasOwn(DOC_NUMBER_RANGES, input.docType))
    throw new PostingError("Invalid company or document type");
  const cfg = settings(state);
  if (input.currency && input.currency !== cfg.currency)
    throw new PostingError("Company currency must be " + cfg.currency);
  if (!opts.parked && state.closedPeriods.includes(periodOf(input.postingDate))) {
    throw new PostingError(
      `Posting period ${periodOf(input.postingDate).slice(5)} ${fiscalYearOf(input.postingDate)} is not open (OB52)`,
    );
  }
  const rawLines = input.calculateTax ? generateTaxLines(input.lines, state) : input.lines;
  if (rawLines.length < 2) throw new PostingError("A document needs at least two line items");

  const lines: DocumentLine[] = rawLines.map((l) => {
    const acct = ACCOUNTS[l.account];
    if (!acct || !Object.hasOwn(ACCOUNTS, l.account))
      throw new PostingError(`Account ${l.account} does not exist in company code ${COMPANY_CODE}`);
    if (!Number.isSafeInteger(l.amountCents) || l.amountCents <= 0) {
      throw new PostingError(
        "Line amounts must be positive (use a credit memo / reversal for negative postings)",
      );
    }
    const kind: LineKind = l.kind ?? "gl";
    if (!["D", "C"].includes(l.dc) || !["gl", "asset", "vendor", "customer"].includes(kind))
      throw new PostingError("Invalid debit/credit or line kind");
    if (l.dueDate !== undefined) checkDate(l.dueDate, "due date");
    if (l.taxCode) taxFor(state, l.taxCode, l.dc === "D" ? "input" : "output");
    if (["1150", "2050"].includes(l.account) && !cfg.vatInForce)
      throw new PostingError("VAT is not in force");
    if (acct.reconciliation && kind !== acct.reconciliation) {
      throw new PostingError(
        `Account ${l.account} is a reconciliation account — direct posting not possible (post via the ${acct.reconciliation} subledger)`,
      );
    }
    if (kind === "vendor" && acct.reconciliation !== "vendor")
      throw new PostingError("Vendor line must use the AP reconciliation account 2010");
    if (kind === "customer" && acct.reconciliation !== "customer")
      throw new PostingError("Customer line must use the AR reconciliation account 1100");
    if (kind === "vendor") partyFor(state, kind, l.vendorId);
    if (kind === "customer") partyFor(state, kind, l.customerId);
    if ((kind !== "vendor" && l.vendorId) || (kind !== "customer" && l.customerId))
      throw new PostingError("Invalid subledger assignment");
    if (input.docType === "SA" && (kind !== "gl" || ["1200", "2015"].includes(l.account)))
      throw new PostingError("Use the subledger or logistics transaction for this account");
    if (acct.costCenterRequired && !l.costCenter?.trim()) {
      throw new PostingError(`Cost center is required for account ${l.account} (${acct.name})`);
    }
    return {
      ...l,
      kind,
      postingKey: postingKeyFor(kind, l.dc, input.docType),
      taxGenerated:
        l.text?.startsWith("VAT ") && (l.account === "1150" || l.account === "2050")
          ? true
          : undefined,
      openItem: Boolean(acct.openItem) && !opts.parked,
      cleared: false,
    };
  });

  const { debit, credit } = journalTotals(
    lines.map((l) => ({
      debit: l.dc === "D" ? l.amountCents : 0,
      credit: l.dc === "C" ? l.amountCents : 0,
    })),
  );
  if (!Number.isSafeInteger(debit) || !Number.isSafeInteger(credit))
    throw new PostingError("Document amount overflow");
  if (debit !== credit) {
    throw new PostingError(
      `Balance in transaction currency is not zero (debit ${fmt(debit, cfg.decimals)} / credit ${fmt(credit, cfg.decimals)}, difference ${fmt(Math.abs(debit - credit), cfg.decimals)})`,
    );
  }

  // Duplicate-invoice check: same vendor + reference + gross + document date.
  if ((input.docType === "KR" || input.docType === "RE") && input.reference) {
    const vendorLine = lines.find((l) => l.kind === "vendor");
    const docDate = input.documentDate ?? input.postingDate;
    const dup = state.documents.some(
      (d) =>
        d.status === "posted" &&
        (d.docType === "KR" || d.docType === "RE") &&
        d.reference?.trim().toUpperCase() === input.reference?.trim().toUpperCase() &&
        d.documentDate === docDate &&
        d.lines.some(
          (l) =>
            l.kind === "vendor" &&
            l.vendorId === vendorLine?.vendorId &&
            l.amountCents === vendorLine?.amountCents,
        ),
    );
    if (dup)
      throw new PostingError(
        `Duplicate invoice: vendor + reference ${input.reference} + amount already posted`,
      );
  }
  if (
    input.docType === "DR" &&
    input.reference &&
    state.documents.some(
      (d) =>
        d.status === "posted" &&
        d.docType === "DR" &&
        d.reference?.trim().toUpperCase() === input.reference?.trim().toUpperCase() &&
        d.documentDate === (input.documentDate ?? input.postingDate) &&
        d.lines.some(
          (l) =>
            l.customerId &&
            lines.some(
              (other) => other.customerId === l.customerId && other.amountCents === l.amountCents,
            ),
        ),
    )
  )
    throw new PostingError("Duplicate customer invoice");
  return lines;
}

function nextDocNumber(state: SapState, docType: DocType, fiscalYear: number): string {
  const key = `${docType}/${fiscalYear}`;
  // FB03 and clearing references use the number alone, including across years
  // and the shared SA/AB interval.
  let seq = (state.counters[key] ?? 0) + 1;
  const used = new Set(state.documents.map((d) => d.docNumber));
  while (used.has(String(DOC_NUMBER_RANGES[docType] + seq))) seq++;
  state.counters[key] = seq;
  return String(DOC_NUMBER_RANGES[docType] + seq);
}

function commit(
  state: SapState,
  input: PostInput,
  parked: boolean,
): { state: SapState; document: SapDocument } {
  const next = structuredClone(state);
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
    currency: input.currency ?? settings(state).currency,
    headerText: input.headerText,
    status: parked ? "parked" : "posted",
    paymentBlock: input.paymentBlock,
    source: input.source && { ...input.source },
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
  const next = structuredClone(state);
  const doc = next.documents.find((d) => d.docNumber === docNumber && d.status === "parked");
  if (!doc) throw new PostingError(`Parked document ${docNumber} not found`);
  const date = postingDate ?? doc.postingDate;
  const lines = validateAndBuild(
    next,
    {
      docType: doc.docType,
      postingDate: date,
      documentDate: doc.documentDate,
      reference: doc.reference,
      currency: doc.currency,
      headerText: doc.headerText,
      lines: doc.lines.map(
        ({ postingKey: _pk, openItem: _oi, cleared: _c, taxGenerated: _tg, ...l }) => l,
      ),
    },
    { parked: false },
  );
  doc.lines = lines;
  doc.postingDate = date;
  doc.fiscalYear = fiscalYearOf(date);
  doc.status = "posted";
  return { state: next, document: doc };
}

/** FB08 reversal: mirror document (doc type AB), both sides linked, the
 *  original's open items are cleared by the reversal document. */
export function reverseDocument(
  state: SapState,
  docNumber: string,
  opts: { reversalDate: string; reason?: "01" | "02" },
) {
  const next = structuredClone(state);
  const original = next.documents.find((d) => d.docNumber === docNumber);
  if (!original)
    throw new PostingError(`Document ${docNumber} not found in company code ${COMPANY_CODE}`);
  if (original.status === "parked")
    throw new PostingError("A parked document cannot be reversed — post or delete it first");
  if (original.status === "reversed")
    throw new PostingError(
      `Document ${docNumber} has already been reversed by ${original.reversedBy}`,
    );
  if (original.reversalOf) throw new PostingError("A reversal document cannot itself be reversed");

  if (
    original.lines.some((l) => l.cleared) ||
    original.source?.poNumber ||
    original.source?.deliveryNumber
  )
    throw new PostingError("Reset clearing or reverse the logistics chain before FB08");
  if (opts.reversalDate < original.postingDate) throw new PostingError("Reversal precedes posting");
  const { state: after, document: reversal } = postDocument(next, {
    docType: "AB",
    postingDate: opts.reversalDate,
    documentDate: opts.reversalDate,
    reference: original.reference,
    currency: original.currency,
    headerText: `Reversal of ${original.docNumber} (reason ${opts.reason ?? "01"})`,
    source: original.source,
    lines: original.lines.map((l) => ({
      kind: l.kind,
      account: l.account,
      dc: l.dc === "D" ? "C" : "D",
      amountCents: l.amountCents,
      costCenter: l.costCenter,
      vendorId: l.vendorId,
      customerId: l.customerId,
      text: l.text,
    })),
  });
  const orig = after.documents.find((d) => d.docNumber === docNumber)!;
  const rev = after.documents.find((d) => d.docNumber === reversal.docNumber)!;
  orig.status = "reversed";
  orig.reversedBy = rev.docNumber;
  rev.reversalOf = orig.docNumber;
  for (const l of orig.lines) {
    if (l.openItem && !l.cleared) {
      l.cleared = true;
      l.clearingDocNumber = rev.docNumber;
      l.clearingDate = opts.reversalDate;
    }
  }
  for (const l of rev.lines) {
    if (l.openItem) {
      l.cleared = true;
      l.clearingDocNumber = orig.docNumber;
      l.clearingDate = opts.reversalDate;
    }
  }
  return { state: after, document: rev };
}

// ---------- Procure-to-pay: ME21N (no posting) -> MIGO (WE) -> MIRO (RE) ----------

type OrderInput = Pick<
  PurchaseOrder,
  | "vendorId"
  | "poDate"
  | "material"
  | "quantity"
  | "unitPriceCents"
  | "taxCode"
  | "notes"
  | "deliveryDate"
> & { currency?: string };
export function createPurchaseOrder(state: SapState, input: OrderInput) {
  partyFor(state, "vendor", input.vendorId);
  checkDate(input.poDate, "PO date");
  if (input.deliveryDate !== undefined) {
    checkDate(input.deliveryDate, "delivery date");
    if (input.deliveryDate < input.poDate) throw new PostingError("Delivery precedes order");
  }
  if (!input.material.trim()) throw new PostingError("Material is required");
  if (input.currency && input.currency !== settings(state).currency)
    throw new PostingError("Incorrect PO currency");
  positive(input.quantity, "PO quantity");
  positive(input.unitPriceCents, "PO price");
  positive(input.quantity * input.unitPriceCents, "PO value");
  taxFor(state, input.taxCode, "input");
  const next = structuredClone(state);
  const po: PurchaseOrder = {
    poNumber: `4500${String(next.purchaseOrders.length + 1).padStart(6, "0")}`,
    vendorId: input.vendorId,
    poDate: input.poDate,
    currency: input.currency ?? settings(state).currency,
    material: input.material.trim(),
    notes: input.notes,
    deliveryDate: input.deliveryDate,
    quantity: input.quantity,
    unitPriceCents: input.unitPriceCents,
    taxCode: input.taxCode,
    receivedQty: 0,
    invoicedQty: 0,
    invoicedNetCents: 0,
    grDocNumbers: [],
    invoiceDocNumbers: [],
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
  positive(input.quantity, "Goods receipt quantity");
  if (input.postingDate < po.poDate) throw new PostingError("Receipt precedes order");
  if (
    input.deliveryNote?.trim() &&
    state.documents.some(
      (d) =>
        d.docType === "WE" &&
        d.source?.poNumber === po.poNumber &&
        d.reference === input.deliveryNote?.trim(),
    )
  )
    throw new PostingError("Duplicate delivery note for this PO");
  if (po.receivedQty + input.quantity > po.quantity) {
    throw new PostingError(
      `Over-delivery: PO ${po.poNumber} ordered ${po.quantity}, already received ${po.receivedQty}`,
    );
  }
  const issued = state.deliveries?.some(
    (delivery) =>
      delivery.postingDate > input.postingDate &&
      state.salesOrders?.some(
        (order) => order.orderNumber === delivery.orderNumber && order.material === po.material,
      ),
  );
  if (issued) throw new PostingError("Receipt precedes a valued goods issue for this material");
  const amountCents = input.quantity * po.unitPriceCents;
  const { state: after, document } = postDocument(state, {
    docType: "WE",
    postingDate: input.postingDate,
    reference: input.deliveryNote?.trim(),
    currency: po.currency,
    headerText: `Goods receipt PO ${po.poNumber}`,
    source: { poNumber: po.poNumber, quantity: input.quantity },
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
  grossCents?: number;
  postingDate: string;
  reference: string;
  quantity: number;
  unitPriceCents: number; // invoiced price
  taxCode?: string;
  dueDate?: string;
};
export type MiroMatch = {
  expectedNetCents: number;
  invoicedNetCents: number;
  varianceCents: number;
  taxCents: number;
  grossCents: number;
  withinTolerance: boolean;
  paymentBlock?: string;
  warnings: string[];
};

/** Three-way match preview (PO price/qty vs GR qty vs invoice). */
export function miroMatch(state: SapState, input: MiroInput): MiroMatch {
  const po = state.purchaseOrders.find((p) => p.poNumber === input.poNumber);
  if (!po) throw new PostingError(`Purchase order ${input.poNumber} not found`);
  checkDate(input.invoiceDate, "invoice date");
  checkDate(input.postingDate);
  positive(input.quantity, "Invoice quantity");
  positive(input.unitPriceCents, "Invoice unit price");
  const tax = taxFor(state, input.taxCode ?? po.taxCode, "input");
  const expectedNetCents = Math.round(input.quantity * po.unitPriceCents);
  const invoicedNetCents = Math.round(input.quantity * input.unitPriceCents);
  const varianceCents = invoicedNetCents - expectedNetCents;
  positive(invoicedNetCents, "Invoice net");
  const taxCents = percent(invoicedNetCents, tax.ratePct);
  // Tolerance key PP (price variance): 5% of expected value, min 1.00.
  const toleranceCents = Math.max(settings(state).factor, percent(expectedNetCents, 5));
  const withinTolerance = Math.abs(varianceCents) <= toleranceCents;
  const warnings: string[] = [];
  if (!withinTolerance)
    warnings.push(
      `Price variance ${fmt(varianceCents, settings(state).decimals)} exceeds tolerance — document will be blocked for payment (release via MRBR)`,
    );
  return {
    expectedNetCents,
    invoicedNetCents,
    varianceCents,
    taxCents,
    grossCents: invoicedNetCents + taxCents,
    withinTolerance,
    paymentBlock: withinTolerance ? undefined : "R",
    warnings,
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
  if (!input.reference?.trim())
    throw new PostingError("Reference (vendor invoice number) is required for the duplicate check");
  if (input.quantity <= 0) throw new PostingError("Invoice quantity must be positive");
  const openGrQty = po.receivedQty - po.invoicedQty;
  if (input.quantity > openGrQty) {
    throw new PostingError(
      `Invoice quantity ${input.quantity} exceeds goods-received quantity not yet invoiced (${openGrQty}) — GR-based invoice verification`,
    );
  }
  const m = miroMatch(state, input);
  if (input.dueDate && input.dueDate < input.invoiceDate)
    throw new PostingError("Due date precedes invoice");
  if (input.grossCents !== undefined && input.grossCents !== m.grossCents)
    throw new PostingError("Invoice gross differs from net plus VAT");
  const vendor = partyFor(state, "vendor", po.vendorId);
  const lines: PostingLineInput[] = [
    {
      account: "2015",
      dc: "D",
      amountCents: m.expectedNetCents,
      text: "GR/IR Clearing",
      assignment: po.poNumber,
    },
  ];
  if (m.varianceCents > 0)
    lines.push({
      account: "5090",
      dc: "D",
      amountCents: m.varianceCents,
      costCenter: "1000",
      text: "Price difference",
    });
  if (m.varianceCents < 0)
    lines.push({
      account: "5090",
      dc: "C",
      amountCents: -m.varianceCents,
      costCenter: "1000",
      text: "Price difference",
    });
  if (m.taxCents > 0)
    lines.push({
      account: "1150",
      dc: "D",
      amountCents: m.taxCents,
      text: `VAT ${input.taxCode ?? po.taxCode}`,
    });
  lines.push({
    kind: "vendor",
    account: "2010",
    dc: "C",
    amountCents: m.grossCents,
    vendorId: po.vendorId,
    dueDate: input.dueDate ?? addDays(input.invoiceDate, vendor?.paymentTermsDays ?? 30),
    text: `Vendor invoice ${input.reference}`,
    assignment: po.poNumber,
  });
  const { state: after, document } = postDocument(state, {
    docType: "RE",
    postingDate: input.postingDate,
    documentDate: input.invoiceDate,
    reference: input.reference.trim(),
    currency: po.currency,
    headerText: `Invoice verification PO ${po.poNumber}`,
    paymentBlock: m.paymentBlock,
    source: { poNumber: po.poNumber, quantity: input.quantity },
    lines,
  });
  const poAfter = after.purchaseOrders.find((p) => p.poNumber === po.poNumber)!;
  poAfter.invoicedQty += input.quantity;
  poAfter.invoicedNetCents += m.invoicedNetCents;
  poAfter.invoiceDocNumbers.push(document.docNumber);
  // Match eligible receipts FIFO. A later failure discards the entire copy,
  // including the RE number, PO history and any tentative allocations.
  let remaining = m.expectedNetCents;
  for (const d of after.documents) {
    if (!remaining) break;
    if (
      d.status !== "posted" ||
      d.docType !== "WE" ||
      d.source?.poNumber !== po.poNumber ||
      d.postingDate > input.postingDate
    )
      continue;
    const line = d.lines.find((l) => l.account === "2015" && !l.cleared);
    if (!line) continue;
    const available = line.remainingCents ?? line.amountCents;
    const matched = Math.min(available, remaining);
    remaining -= matched;
    (line.matches ??= []).push({
      date: input.postingDate,
      document: document.docNumber,
      amountCents: matched,
    });
    line.remainingCents = available - matched;
    document.source!.grDocNumber ??= d.docNumber;
    if (line.remainingCents === 0) {
      clearLine(line, document);
      line.clearingDate = line.matches.reduce(
        (latest, m) => (m.date > latest ? m.date : latest),
        input.postingDate,
      );
    }
  }
  if (remaining) throw new PostingError("Insufficient unmatched receipts on the posting date");
  clearLine(document.lines.find((l) => l.account === "2015")!, document);
  return { state: after, document, match: m };
}

export function clearLine(line: DocumentLine, doc: SapDocument) {
  line.cleared = true;
  line.clearingDate = doc.postingDate;
  line.clearingDocNumber = doc.docNumber;
}

/** MRBR-style release of a payment block after investigation. */
export function releasePaymentBlock(state: SapState, docNumber: string) {
  const next = structuredClone(state);
  const doc = next.documents.find((d) => d.docNumber === docNumber);
  if (!doc) throw new PostingError(`Document ${docNumber} not found`);
  if (!doc.paymentBlock || doc.status !== "posted")
    throw new PostingError("No active payment block");
  delete doc.paymentBlock;
  return { state: next, document: doc };
}

// ---------- Open items, FBL1N/FBL5N, F110 ----------

export type OpenItem = {
  docNumber: string;
  docType: DocType;
  fiscalYear: number;
  postingDate: string;
  account: string;
  dc: "D" | "C";
  amountCents: number;
  signedCents: number;
  vendorId?: string;
  customerId?: string;
  dueDate?: string;
  reference?: string;
  cleared: boolean;
  clearingDocNumber?: string;
  paymentBlock?: string;
  text?: string;
};

export function openItems(
  state: SapState,
  filter: {
    vendorId?: string;
    customerId?: string;
    account?: string;
    keyDate?: string;
    status?: "open" | "cleared" | "all";
  } = {},
): OpenItem[] {
  const items: OpenItem[] = [];
  for (const d of state.documents) {
    if (d.status === "parked") continue;
    for (const l of d.lines) {
      if (!l.openItem) continue;
      if (filter.vendorId && l.vendorId !== filter.vendorId) continue;
      if (filter.customerId && l.customerId !== filter.customerId) continue;
      if (filter.account && l.account !== filter.account) continue;
      if (filter.keyDate && d.postingDate > filter.keyDate) continue;
      const cleared =
        l.cleared && !(filter.keyDate && l.clearingDate && l.clearingDate > filter.keyDate);
      if (filter.status === "open" && cleared) continue;
      if (filter.status === "cleared" && !cleared) continue;
      const amountCents =
        filter.status === "open" && l.matches
          ? l.amountCents -
            l.matches.reduce(
              (sum, m) => (!filter.keyDate || m.date <= filter.keyDate ? sum + m.amountCents : sum),
              0,
            )
          : l.amountCents;
      items.push({
        docNumber: d.docNumber,
        docType: d.docType,
        fiscalYear: d.fiscalYear,
        postingDate: d.postingDate,
        account: l.account,
        dc: l.dc,
        amountCents,
        signedCents: l.dc === "D" ? amountCents : -amountCents,
        vendorId: l.vendorId,
        customerId: l.customerId,
        dueDate: l.dueDate,
        reference: d.reference,
        cleared,
        clearingDocNumber: cleared ? l.clearingDocNumber : undefined,
        paymentBlock: d.paymentBlock,
        text: l.text,
      });
    }
  }
  return items.sort(
    (a, b) => a.postingDate.localeCompare(b.postingDate) || a.docNumber.localeCompare(b.docNumber),
  );
}

export type PaymentProposal = {
  payable: OpenItem[];
  exceptions: Array<{ item: OpenItem; reason: string }>;
};

/** F110 proposal: due, unblocked vendor credit open items; everything else
 *  is listed as an exception with its reason (never silently dropped). */
export function paymentProposal(state: SapState, runDate: string): PaymentProposal {
  const payable: OpenItem[] = [];
  const exceptions: PaymentProposal["exceptions"] = [];
  for (const item of openItems(state, { status: "open" })) {
    if (!item.vendorId || item.dc !== "C") continue;
    if (item.postingDate > runDate) exceptions.push({ item, reason: "Posted after run date" });
    else if (item.paymentBlock)
      exceptions.push({
        item,
        reason: `Blocked for payment (${item.paymentBlock}) — release in MRBR first`,
      });
    else if (item.dueDate && item.dueDate > runDate)
      exceptions.push({ item, reason: `Not due until ${item.dueDate}` });
    else payable.push(item);
  }
  return { payable, exceptions };
}

/** F110 payment run: one ZP document per vendor, Dr Vendor 2010 /
 *  Cr Bank Clearing 1015, clearing the paid open items. */
export function runPaymentProgram(state: SapState, runDate: string) {
  const proposal = paymentProposal(state, runDate);
  if (proposal.payable.length === 0)
    throw new PostingError("Payment proposal contains no payable items");
  let current = state;
  const paymentDocs: SapDocument[] = [];
  const byVendor = new Map<string, OpenItem[]>();
  for (const item of proposal.payable) {
    const list = byVendor.get(item.vendorId!) ?? [];
    list.push(item);
    byVendor.set(item.vendorId!, list);
  }
  for (const [vendorId, items] of byVendor) {
    const total = items.reduce((s, i) => s + i.amountCents, 0);
    const { state: after, document } = postDocument(current, {
      docType: "ZP",
      postingDate: runDate,
      headerText: `Payment run ${runDate} vendor ${vendorId}`,
      lines: [
        {
          kind: "vendor",
          account: "2010",
          dc: "D",
          amountCents: total,
          vendorId,
          text: "Vendor payment",
        },
        { account: "1015", dc: "C", amountCents: total, text: "Bank clearing" },
      ],
    });
    current = after;
    paymentDocs.push(document);
    for (const d of current.documents) {
      for (const l of d.lines) {
        if (
          l.openItem &&
          !l.cleared &&
          items.some(
            (i) =>
              i.docNumber === d.docNumber &&
              i.amountCents === l.amountCents &&
              l.vendorId === vendorId,
          )
        ) {
          l.cleared = true;
          l.clearingDocNumber = document.docNumber;
          l.clearingDate = runDate;
        }
      }
    }
    const zp = current.documents.find((d) => d.docNumber === document.docNumber)!;
    for (const l of zp.lines)
      if (l.vendorId) {
        l.cleared = true;
        l.clearingDocNumber = document.docNumber;
        l.clearingDate = runDate;
      }
  }
  return { state: current, paymentDocs, proposal };
}

/** Document flow chain for FB03: PO -> GR (WE) -> invoice (RE/KR) -> payment. */
export function documentFlow(state: SapState, docNumber: string): SapDocument[] {
  const doc = state.documents.find((d) => d.docNumber === docNumber);
  if (!doc) return [];
  const poNumber = doc.source?.poNumber;
  const order = doc.source?.orderNumber;
  const chain = new Map<string, SapDocument>();
  chain.set(doc.docNumber, doc);
  if (order)
    for (const d of state.documents) if (d.source?.orderNumber === order) chain.set(d.docNumber, d);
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
  if (doc.reversedBy) {
    const r = state.documents.find((d) => d.docNumber === doc.reversedBy);
    if (r) chain.set(r.docNumber, r);
  }
  if (doc.reversalOf) {
    const r = state.documents.find((d) => d.docNumber === doc.reversalOf);
    if (r) chain.set(r.docNumber, r);
  }
  return [...chain.values()].sort(
    (a, b) => a.postingDate.localeCompare(b.postingDate) || a.docNumber.localeCompare(b.docNumber),
  );
}

/** Account balance from posted documents (parked excluded). */
export function accountBalanceCents(state: SapState, account: string): number {
  let bal = 0;
  for (const d of state.documents) {
    if (d.status === "parked") continue;
    for (const l of d.lines)
      if (l.account === account) bal += l.dc === "D" ? l.amountCents : -l.amountCents;
  }
  return bal;
}

// ---------- Fictional seed scenario (company code 1000) ----------

export function createSeedState(
  today = new Date().toISOString().slice(0, 10),
  country = "AE",
): SapState {
  let state: SapState = {
    companyCode: COMPANY_CODE,
    country,
    documents: [],
    purchaseOrders: [],
    // OB52 example: the period two months ago is closed.
    closedPeriods: [periodOf(addDays(today, -62))],
    counters: {},
  };
  const { factor, input, output, vatRatePercent } = settings(state);
  const seedVendor = parties(state, "vendor")[0]?.id ?? "V100001";
  const seedVendor2 = parties(state, "vendor")[1]?.id ?? seedVendor;
  const seedCustomer = parties(state, "customer")[0]?.id ?? "C200001";
  const gross = (net: number) => net * factor + percent(net * factor, vatRatePercent);
  // ME21N: PO 100 units @ 50.00 in company currency.
  const r = createPurchaseOrder(state, {
    vendorId: seedVendor,
    poDate: addDays(today, -7),
    material: "Training laptops (fictional)",
    quantity: 100,
    unitPriceCents: 50 * factor,
    taxCode: input,
  });
  state = r.state;
  // MIGO: full goods receipt -> Dr 1200 / Cr 2015 = 5,000.00, AP untouched.
  state = postGoodsReceipt(state, {
    poNumber: r.purchaseOrder.poNumber,
    quantity: 100,
    postingDate: addDays(today, -5),
    deliveryNote: "DN-1001",
  }).state;
  // FB60-style non-PO vendor invoice (KR), due soon: rent 5,000 + local VAT.
  state = postDocument(state, {
    docType: "KR",
    postingDate: addDays(today, -3),
    documentDate: addDays(today, -3),
    reference: "INV-RENT-001",
    headerText: "Office rent (non-PO)",
    calculateTax: true,
    lines: [
      {
        account: "6020",
        dc: "D",
        amountCents: 5000 * factor,
        taxCode: input,
        costCenter: "1000",
        text: "Office rent",
      },
      {
        kind: "vendor",
        account: "2010",
        dc: "C",
        amountCents: gross(5000),
        vendorId: seedVendor2,
        dueDate: addDays(today, -1),
        text: "Vendor invoice INV-RENT-001",
      },
    ],
  }).state;
  // FB70-style customer invoice (DR): service sale 10,000 + local VAT.
  state = postDocument(state, {
    docType: "DR",
    postingDate: addDays(today, -2),
    documentDate: addDays(today, -2),
    reference: "INV-SALE-001",
    headerText: "Training services",
    calculateTax: true,
    lines: [
      {
        kind: "customer",
        account: "1100",
        dc: "D",
        amountCents: gross(10000),
        customerId: seedCustomer,
        dueDate: addDays(today, 28),
        text: "Customer invoice",
      },
      {
        account: "4010",
        dc: "C",
        amountCents: 10000 * factor,
        taxCode: output,
        text: "Sales revenue",
      },
    ],
  }).state;
  return state;
}

// One ME21N header with independently receivable positions. The item suffix
// is part of the reference that MIGO and MIRO carry through the flow.
export function createPurchaseOrderItems(
  state: SapState,
  header: Omit<OrderInput, "material" | "quantity" | "unitPriceCents" | "taxCode">,
  items: Pick<OrderInput, "material" | "quantity" | "unitPriceCents" | "taxCode">[],
) {
  if (!items.length) throw new PostingError("Enter at least one PO position");
  let next = state;
  let number = "";
  for (const [i, item] of items.entries()) {
    const result = createPurchaseOrder(next, { ...header, ...item });
    number ||= result.purchaseOrder.poNumber;
    result.purchaseOrder.poNumber = number + "/" + String((i + 1) * 10).padStart(3, "0");
    next = result.state;
  }
  return { state: next, number };
}
