// Period close + financial statements engine (ECS-S04-10).
// Pure and cents-based: given a balanced trial balance it derives the income
// statement, the closing journal that zeroes every revenue/expense account
// into retained earnings (3020 in the seeded chart), and the post-close trial
// balance, which must contain balance-sheet accounts only and still balance.
// It refuses an unbalanced trial balance instead of closing over the gap, and
// it never invents a plug figure: the retained-earnings line is exactly the
// period result. This is a labelled training simulation, not a ledger posting.

export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

export interface TrialBalanceAccount {
  code: string;
  labelEn: string;
  labelAr: string;
  type: AccountType;
  /** Debit balance in major currency units (0 when the balance is credit). */
  debit: number;
  /** Credit balance in major currency units (0 when the balance is debit). */
  credit: number;
}

export interface ClosingJournalLine {
  account: string;
  labelEn: string;
  labelAr: string;
  debitCents: number;
  creditCents: number;
}

export interface PostCloseAccount {
  code: string;
  labelEn: string;
  labelAr: string;
  type: Exclude<AccountType, "revenue" | "expense">;
  debitCents: number;
  creditCents: number;
}

export interface PeriodCloseResult {
  totalDebitCents: number;
  totalCreditCents: number;
  revenueCents: number;
  expenseCents: number;
  /** Positive for profit, negative for loss. */
  netIncomeCents: number;
  closingJournal: ClosingJournalLine[];
  closingDebitCents: number;
  closingCreditCents: number;
  postCloseTrialBalance: PostCloseAccount[];
  postCloseDebitCents: number;
  postCloseCreditCents: number;
  assetsCents: number;
  liabilitiesCents: number;
  /** Equity after the period result has been closed into it. */
  equityAfterCloseCents: number;
  retainedEarningsAfterCloseCents: number;
}

const cents = (n: number) => Math.round(n * 100);

export function closePeriod(
  accounts: TrialBalanceAccount[],
  options: {
    retainedEarningsCode?: string;
    retainedEarningsLabelEn?: string;
    retainedEarningsLabelAr?: string;
  } = {},
): PeriodCloseResult {
  if (!accounts.length) throw new Error("trial balance is empty");
  const reCode = options.retainedEarningsCode ?? "3020";
  const seen = new Set<string>();
  for (const a of accounts) {
    if (!a.code.trim()) throw new Error("account code is required");
    if (seen.has(a.code)) throw new Error(`duplicate account code ${a.code}`);
    seen.add(a.code);
    for (const [name, value] of [["debit", a.debit], ["credit", a.credit]] as const) {
      if (!Number.isFinite(value) || value < 0) {
        throw new Error(`${a.code} ${name} must be a non-negative amount`);
      }
    }
    if (cents(a.debit) > 0 && cents(a.credit) > 0) {
      throw new Error(`${a.code} carries both a debit and a credit balance; net it first`);
    }
    if (a.code === reCode && a.type !== "equity") {
      throw new Error(`retained earnings account ${reCode} must be equity`);
    }
  }

  const totalDebitCents = accounts.reduce((s, a) => s + cents(a.debit), 0);
  const totalCreditCents = accounts.reduce((s, a) => s + cents(a.credit), 0);
  if (totalDebitCents !== totalCreditCents) {
    throw new Error(
      `trial balance does not balance: debit ${totalDebitCents} != credit ${totalCreditCents} (difference ${totalDebitCents - totalCreditCents} cents)`,
    );
  }

  let revenueCents = 0;
  let expenseCents = 0;
  const closingJournal: ClosingJournalLine[] = [];
  for (const a of accounts) {
    if (a.type !== "revenue" && a.type !== "expense") continue;
    const debit = cents(a.debit);
    const credit = cents(a.credit);
    if (a.type === "revenue") revenueCents += credit - debit;
    else expenseCents += debit - credit;
    if (debit === 0 && credit === 0) continue;
    // Reverse the account's own balance to bring it to zero.
    closingJournal.push({
      account: a.code,
      labelEn: a.labelEn,
      labelAr: a.labelAr,
      debitCents: credit,
      creditCents: debit,
    });
  }
  const netIncomeCents = revenueCents - expenseCents;
  if (netIncomeCents !== 0) {
    closingJournal.push({
      account: reCode,
      labelEn: options.retainedEarningsLabelEn ?? "Retained Earnings",
      labelAr: options.retainedEarningsLabelAr ?? "الأرباح المحتجزة",
      debitCents: netIncomeCents < 0 ? -netIncomeCents : 0,
      creditCents: netIncomeCents > 0 ? netIncomeCents : 0,
    });
  }
  const closingDebitCents = closingJournal.reduce((s, l) => s + l.debitCents, 0);
  const closingCreditCents = closingJournal.reduce((s, l) => s + l.creditCents, 0);
  if (closingDebitCents !== closingCreditCents) {
    throw new Error("closing journal does not balance");
  }

  const postClose = new Map<string, PostCloseAccount>();
  for (const a of accounts) {
    if (a.type === "revenue" || a.type === "expense") continue;
    postClose.set(a.code, {
      code: a.code,
      labelEn: a.labelEn,
      labelAr: a.labelAr,
      type: a.type,
      debitCents: cents(a.debit),
      creditCents: cents(a.credit),
    });
  }
  if (netIncomeCents !== 0) {
    const existing = postClose.get(reCode);
    if (existing) {
      const signed = existing.creditCents - existing.debitCents + netIncomeCents;
      existing.debitCents = signed < 0 ? -signed : 0;
      existing.creditCents = signed > 0 ? signed : 0;
    } else {
      postClose.set(reCode, {
        code: reCode,
        labelEn: options.retainedEarningsLabelEn ?? "Retained Earnings",
        labelAr: options.retainedEarningsLabelAr ?? "الأرباح المحتجزة",
        type: "equity",
        debitCents: netIncomeCents < 0 ? -netIncomeCents : 0,
        creditCents: netIncomeCents > 0 ? netIncomeCents : 0,
      });
    }
  }
  const postCloseTrialBalance = [...postClose.values()]
    .filter((a) => a.debitCents > 0 || a.creditCents > 0)
    .sort((x, y) => x.code.localeCompare(y.code));
  const postCloseDebitCents = postCloseTrialBalance.reduce((s, a) => s + a.debitCents, 0);
  const postCloseCreditCents = postCloseTrialBalance.reduce((s, a) => s + a.creditCents, 0);
  if (postCloseDebitCents !== postCloseCreditCents) {
    throw new Error("post-close trial balance does not balance");
  }

  const signedTotal = (type: PostCloseAccount["type"]) =>
    postCloseTrialBalance
      .filter((a) => a.type === type)
      .reduce((s, a) => s + (type === "asset" ? a.debitCents - a.creditCents : a.creditCents - a.debitCents), 0);
  const re = postCloseTrialBalance.find((a) => a.code === reCode);

  return {
    totalDebitCents,
    totalCreditCents,
    revenueCents,
    expenseCents,
    netIncomeCents,
    closingJournal,
    closingDebitCents,
    closingCreditCents,
    postCloseTrialBalance,
    postCloseDebitCents,
    postCloseCreditCents,
    assetsCents: signedTotal("asset"),
    liabilitiesCents: signedTotal("liability"),
    equityAfterCloseCents: signedTotal("equity"),
    retainedEarningsAfterCloseCents: re ? re.creditCents - re.debitCents : 0,
  };
}
