/**
 * Shared VAT / control-account rules for every BMK ERP training simulator.
 * The same functions build the on-screen preview and the server posting, so the
 * two can never disagree. All arithmetic is done in whole cents.
 */

export const ERP_CONTROL = {
  AR: "1100",
  INPUT_VAT: "1150",
  INVENTORY: "1200",
  AP: "2010",
  GRIR: "2015",
  OUTPUT_VAT: "2050",
} as const;

export type ControlCode = (typeof ERP_CONTROL)[keyof typeof ERP_CONTROL];
export type ControlAccounts = Partial<Record<ControlCode, string>>;

/** Control accounts that are topped up in an existing chart when missing. */
export const REQUIRED_CONTROL_CODES: readonly string[] = [
  ERP_CONTROL.AR,
  ERP_CONTROL.INPUT_VAT,
  ERP_CONTROL.AP,
  ERP_CONTROL.GRIR,
  ERP_CONTROL.OUTPUT_VAT,
];

const CONTROL_LABEL: Record<ControlCode, { en: string; ar: string }> = {
  "1100": { en: "Accounts Receivable", ar: "الذمم المدينة" },
  "1150": { en: "Input VAT", ar: "ضريبة القيمة المضافة - مدخلات" },
  "1200": { en: "Inventory", ar: "المخزون" },
  "2010": { en: "Accounts Payable", ar: "الذمم الدائنة" },
  "2015": { en: "GR/IR Clearing", ar: "حساب وسيط GR/IR" },
  "2050": { en: "Output VAT", ar: "ضريبة القيمة المضافة - مخرجات" },
};

export function missingAccountMessage(code: ControlCode) {
  const l = CONTROL_LABEL[code];
  return {
    en: `Account ${code} (${l.en}) is missing from your chart of accounts. Nothing was posted. Open the chart of accounts to add it, then try again.`,
    ar: `الحساب ${code} (${l.ar}) غير موجود في دليل حساباتك. لم يُرحَّل أي شيء. افتح دليل الحسابات لإضافته ثم أعد المحاولة.`,
  };
}

export class MissingControlAccountError extends Error {
  readonly accountCode: ControlCode;
  constructor(code: ControlCode) {
    const m = missingAccountMessage(code);
    super(`${m.en} — ${m.ar}`);
    this.name = "MissingControlAccountError";
    this.accountCode = code;
  }
}

export const toCents = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100 + Number.EPSILON);
export const fromCents = (c: number) => c / 100;

export type DraftLine = {
  account_id: string;
  account_code: string | null;
  debit: number;
  credit: number;
  line_description: string | null;
};

function requireControl(controls: ControlAccounts, code: ControlCode): string {
  const id = controls[code];
  if (!id) throw new MissingControlAccountError(code);
  return id;
}

function assertBalanced(lines: DraftLine[]) {
  const dr = lines.reduce((s, l) => s + toCents(l.debit), 0);
  const cr = lines.reduce((s, l) => s + toCents(l.credit), 0);
  if (dr !== cr || dr === 0) throw new Error("Journal is not balanced — nothing was posted. / القيد غير متوازن — لم يُرحَّل أي شيء.");
}

// ---------- Multi-line vendor invoice (SAP FB60) ----------

export type VendorInvoiceLine = {
  accountId: string;
  /** Chart code of the selected G/L account; 1150 marks a manual Input VAT line. */
  accountCode?: string | null | undefined;
  amount: number;
  /** Percent, e.g. 5 for 5%. Ignored on a manual Input VAT line. */
  taxRate: number;
  description?: string | null | undefined;
};

export type VendorInvoiceTotals = {
  netCents: number;
  taxCents: number;
  grossCents: number;
  /** True when a manual 1150 line replaced the automatic tax. */
  manualVat: boolean;
};

/**
 * Net = lines that are not Input VAT. Tax = the manual 1150 lines when the user
 * entered any (they override the rate-based tax, never add to it), otherwise the
 * rate-based tax per line.
 */
export function computeVendorInvoice(lines: VendorInvoiceLine[]): VendorInvoiceTotals {
  let netCents = 0;
  let autoTaxCents = 0;
  let manualTaxCents = 0;
  for (const l of lines) {
    const cents = toCents(l.amount);
    if (cents <= 0) continue;
    if (l.accountCode === ERP_CONTROL.INPUT_VAT) {
      manualTaxCents += cents;
    } else {
      netCents += cents;
      const rate = Number.isFinite(l.taxRate) && l.taxRate > 0 ? l.taxRate : 0;
      autoTaxCents += Math.round((cents * rate) / 100);
    }
  }
  const manualVat = manualTaxCents > 0;
  const taxCents = manualVat ? manualTaxCents : autoTaxCents;
  return { netCents, taxCents, grossCents: netCents + taxCents, manualVat };
}

/** Dr expense/asset lines, Dr Input VAT 1150, Cr Accounts Payable 2010. Throws before anything is written. */
export function buildVendorInvoiceJournal(lines: VendorInvoiceLine[], controls: ControlAccounts) {
  const totals = computeVendorInvoice(lines);
  if (totals.netCents <= 0) throw new Error("Enter at least one expense line. / أدخل بند مصروف واحداً على الأقل.");
  const apId = requireControl(controls, ERP_CONTROL.AP);
  const draft: DraftLine[] = [];
  for (const l of lines) {
    const cents = toCents(l.amount);
    if (cents <= 0) continue;
    const isVat = l.accountCode === ERP_CONTROL.INPUT_VAT;
    draft.push({
      account_id: l.accountId,
      account_code: l.accountCode ?? null,
      debit: fromCents(cents),
      credit: 0,
      line_description: l.description ?? (isVat ? "Input VAT" : null),
    });
  }
  if (!totals.manualVat && totals.taxCents > 0) {
    draft.push({
      account_id: requireControl(controls, ERP_CONTROL.INPUT_VAT),
      account_code: ERP_CONTROL.INPUT_VAT,
      debit: fromCents(totals.taxCents),
      credit: 0,
      line_description: "Input VAT",
    });
  }
  draft.push({ account_id: apId, account_code: ERP_CONTROL.AP, debit: 0, credit: fromCents(totals.grossCents), line_description: "Accounts Payable" });
  assertBalanced(draft);
  return { totals, lines: draft };
}

// ---------- Single-line invoices (all other simulators, SAP FB70) ----------

export type SimpleInvoice = {
  kind: "purchase" | "sale";
  /** Expense/asset account for a purchase, revenue account for a sale. */
  lineAccountId: string;
  amount: number;
  tax: number;
  description?: string | null | undefined;
};

/**
 * Purchase: Dr line, Dr Input VAT 1150, Cr AP 2010.
 * Sale:     Dr AR 1100, Cr line, Cr Output VAT 2050.
 * A taxed invoice whose VAT account is missing throws; the tax line is never dropped.
 */
export function buildSimpleInvoiceJournal(inv: SimpleInvoice, controls: ControlAccounts) {
  const netCents = toCents(inv.amount);
  const taxCents = Math.max(0, toCents(inv.tax));
  if (netCents <= 0) throw new Error("Amount must be greater than zero. / يجب أن يكون المبلغ أكبر من صفر.");
  const grossCents = netCents + taxCents;
  const draft: DraftLine[] = [];
  if (inv.kind === "purchase") {
    const apId = requireControl(controls, ERP_CONTROL.AP);
    draft.push({ account_id: inv.lineAccountId, account_code: null, debit: fromCents(netCents), credit: 0, line_description: inv.description ?? "Expense" });
    if (taxCents > 0) draft.push({ account_id: requireControl(controls, ERP_CONTROL.INPUT_VAT), account_code: ERP_CONTROL.INPUT_VAT, debit: fromCents(taxCents), credit: 0, line_description: "Input VAT" });
    draft.push({ account_id: apId, account_code: ERP_CONTROL.AP, debit: 0, credit: fromCents(grossCents), line_description: "Accounts Payable" });
  } else {
    draft.push({ account_id: requireControl(controls, ERP_CONTROL.AR), account_code: ERP_CONTROL.AR, debit: fromCents(grossCents), credit: 0, line_description: "Accounts Receivable" });
    draft.push({ account_id: inv.lineAccountId, account_code: null, debit: 0, credit: fromCents(netCents), line_description: inv.description ?? "Revenue" });
    if (taxCents > 0) draft.push({ account_id: requireControl(controls, ERP_CONTROL.OUTPUT_VAT), account_code: ERP_CONTROL.OUTPUT_VAT, debit: 0, credit: fromCents(taxCents), line_description: "Output VAT" });
  }
  assertBalanced(draft);
  return { totals: { netCents, taxCents, grossCents }, lines: draft };
}

/** Goods receipt (MIGO): Dr Inventory 1200, Cr GR/IR clearing 2015 — never the supplier account. */
export function buildGoodsReceiptJournal(amount: number, controls: ControlAccounts) {
  const cents = toCents(amount);
  if (cents <= 0) throw new Error("Amount must be greater than zero. / يجب أن يكون المبلغ أكبر من صفر.");
  const draft: DraftLine[] = [
    { account_id: requireControl(controls, ERP_CONTROL.INVENTORY), account_code: ERP_CONTROL.INVENTORY, debit: fromCents(cents), credit: 0, line_description: "Inventory In" },
    { account_id: requireControl(controls, ERP_CONTROL.GRIR), account_code: ERP_CONTROL.GRIR, debit: 0, credit: fromCents(cents), line_description: "GR/IR Clearing" },
  ];
  assertBalanced(draft);
  return { totals: { netCents: cents, taxCents: 0, grossCents: cents }, lines: draft };
}
