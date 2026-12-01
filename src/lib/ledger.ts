/**
 * Pure ledger reporting: trial balance and financial statements from posted balances.
 * All arithmetic is in integer cents. Used by server functions and verified independently
 * by tests/unit/ledger.test.ts (hand-computed accounting cycle).
 */

export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

/** One account's posted totals as returned by the DB function `erp_trial_balance`. */
export type AccountTotals = {
  account_id: string;
  code: string;
  name_en: string;
  name_ar: string;
  type: AccountType;
  debit: number | string;
  credit: number | string;
};

export type TrialBalanceRow = {
  account_id: string;
  code: string;
  name_en: string;
  name_ar: string;
  type: AccountType;
  debitCents: number;
  creditCents: number;
  /** Natural-side balance: debit-normal for assets/expenses, credit-normal otherwise. */
  balanceCents: number;
};

/** Parses a DB numeric (string or number) to integer cents without float accumulation. */
export function numericToCents(v: number | string): number {
  const s = typeof v === "number" ? v.toFixed(2) : v.trim();
  const m = /^(-)?(\d+)(?:\.(\d{1,}))?$/.exec(s);
  if (!m) throw new Error(`Invalid amount ${s}`);
  const frac = (m[3] ?? "").padEnd(2, "0");
  if (frac.length > 2 && /[1-9]/.test(frac.slice(2))) throw new Error(`Sub-cent amount ${s}`);
  const cents = Number(m[2]) * 100 + Number(frac.slice(0, 2));
  return m[1] ? -cents : cents;
}

export const debitNormal = (t: AccountType) => t === "asset" || t === "expense";

export function buildTrialBalance(rows: AccountTotals[]): {
  rows: TrialBalanceRow[];
  totalDebitCents: number;
  totalCreditCents: number;
  balanced: boolean;
} {
  const out: TrialBalanceRow[] = rows
    .map((r) => {
      const d = numericToCents(r.debit);
      const c = numericToCents(r.credit);
      return {
        account_id: r.account_id,
        code: r.code,
        name_en: r.name_en,
        name_ar: r.name_ar,
        type: r.type,
        debitCents: d,
        creditCents: c,
        balanceCents: debitNormal(r.type) ? d - c : c - d,
      };
    })
    .filter((r) => r.debitCents !== 0 || r.creditCents !== 0)
    .sort((a, b) => a.code.localeCompare(b.code));
  const totalDebitCents = out.reduce((s, r) => s + r.debitCents, 0);
  const totalCreditCents = out.reduce((s, r) => s + r.creditCents, 0);
  return {
    rows: out,
    totalDebitCents,
    totalCreditCents,
    balanced: totalDebitCents === totalCreditCents,
  };
}

export type Statements = {
  incomeStatement: { revenueCents: number; expenseCents: number; netIncomeCents: number };
  balanceSheet: {
    assetsCents: number;
    liabilitiesCents: number;
    equityCents: number;
    /** Current-period result not yet closed to retained earnings. */
    currentEarningsCents: number;
    /** assets − (liabilities + equity + current earnings); must be 0. */
    differenceCents: number;
  };
  byType: Record<AccountType, TrialBalanceRow[]>;
};

/** IFRS-style statement of financial position + profit or loss from a trial balance. */
export function buildStatements(tb: TrialBalanceRow[]): Statements {
  const byType: Record<AccountType, TrialBalanceRow[]> = {
    asset: [],
    liability: [],
    equity: [],
    revenue: [],
    expense: [],
  };
  for (const r of tb) byType[r.type].push(r);
  const sum = (t: AccountType) => byType[t].reduce((s, r) => s + r.balanceCents, 0);
  const revenueCents = sum("revenue");
  const expenseCents = sum("expense");
  const netIncomeCents = revenueCents - expenseCents;
  const assetsCents = sum("asset");
  const liabilitiesCents = sum("liability");
  const equityCents = sum("equity");
  return {
    incomeStatement: { revenueCents, expenseCents, netIncomeCents },
    balanceSheet: {
      assetsCents,
      liabilitiesCents,
      equityCents,
      currentEarningsCents: netIncomeCents,
      differenceCents: assetsCents - (liabilitiesCents + equityCents + netIncomeCents),
    },
    byType,
  };
}
