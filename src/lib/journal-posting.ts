/**
 * Unified journal posting for every ERP simulator (SAP, Oracle, Dynamics, Odoo,
 * QuickBooks, NetSuite, Workday, ...). One accounting engine, one rule set:
 *  - amounts are handled in integer cents, so entries balance by construction;
 *  - posting goes through the database RPC `erp_post_journal_entry`, which inserts
 *    header + lines in a single transaction and re-checks ownership and balance;
 *  - posted entries are immutable (DB triggers); corrections use reversal.
 */
import { z } from "zod";

/** Standard chart-of-accounts codes used by simulator postings (see DEFAULT_COA in erp.functions.ts). */
export const COA = {
  AR: "1100", // Accounts Receivable
  INVENTORY: "1200", // Inventory - Raw Materials
  VAT_INPUT: "1150", // VAT Receivable (Input)
  AP: "2010", // Accounts Payable
  VAT_OUTPUT: "2050", // VAT Payable (Output)
} as const;

/** Positive amount with at most two decimals (currency minor units). */
export const Money = z
  .number()
  .finite()
  .positive()
  .max(1e12)
  .refine(
    (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6,
    "Amounts must use at most two decimal places",
  );
export const OptionalTax = z
  .number()
  .finite()
  .min(0)
  .max(1e12)
  .refine(
    (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6,
    "Amounts must use at most two decimal places",
  )
  .default(0);

export const toCents = (amount: number): number => Math.round(amount * 100);
export const fromCents = (cents: number): number => cents / 100;
/** Tax in cents for a percentage rate, rounded half away from zero. */
export const taxCents = (netCents: number, ratePercent: number): number =>
  Math.round((netCents * ratePercent) / 100);

export type PostingLine = {
  account_id: string;
  debit: number;
  credit: number;
  line_description: string | null;
};

/** Validates one-sided, positive, cent-exact lines that balance; throws a learner-readable error. */
export function assertBalanced(lines: PostingLine[]): { totalCents: number } {
  if (lines.length < 2) throw new Error("A journal entry needs at least two lines");
  let dr = 0;
  let cr = 0;
  for (const l of lines) {
    const d = toCents(l.debit);
    const c = toCents(l.credit);
    if (Math.abs(l.debit * 100 - d) > 1e-6 || Math.abs(l.credit * 100 - c) > 1e-6)
      throw new Error("Journal amounts must use at most two decimal places");
    if (!((d > 0 && c === 0) || (c > 0 && d === 0)))
      throw new Error("Each journal line needs exactly one positive side");
    dr += d;
    cr += c;
  }
  if (dr !== cr)
    throw new Error(
      `Unbalanced journal entry (debits ${fromCents(dr)} ≠ credits ${fromCents(cr)})`,
    );
  return { totalCents: dr };
}

export type DocumentKind = "purchase" | "sale";

/**
 * Lines for a supplier bill or customer invoice.
 * purchase: Dr base (expense/asset) + Dr Input VAT, Cr AP (gross)
 * sale:     Dr AR (gross), Cr base (revenue) + Cr Output VAT
 * `baseLines` lets one document carry several base lines (e.g. SAP FB60 multi-line).
 */
export function buildDocumentLines(args: {
  kind: DocumentKind;
  baseLines: Array<{ account_id: string; netCents: number; description: string | null }>;
  taxCents: number;
  counterAccountId: string;
  vatAccountId: string | null;
  counterDescription: string;
  taxDescription: string;
}): PostingLine[] {
  const net = args.baseLines.reduce((s, l) => s + l.netCents, 0);
  if (args.baseLines.some((l) => !Number.isInteger(l.netCents) || l.netCents <= 0))
    throw new Error("Line amounts must be positive");
  if (!Number.isInteger(args.taxCents) || args.taxCents < 0)
    throw new Error("Tax must be zero or positive");
  if (args.taxCents > 0 && !args.vatAccountId)
    throw new Error(
      "VAT account missing — seed the Chart of Accounts (1150 Input VAT / 2050 Output VAT)",
    );
  const gross = net + args.taxCents;
  const purchase = args.kind === "purchase";
  const side = (cents: number, debit: boolean) => ({
    debit: debit ? fromCents(cents) : 0,
    credit: debit ? 0 : fromCents(cents),
  });

  const lines: PostingLine[] = [];
  if (!purchase)
    lines.push({
      account_id: args.counterAccountId,
      ...side(gross, true),
      line_description: args.counterDescription,
    });
  for (const b of args.baseLines)
    lines.push({
      account_id: b.account_id,
      ...side(b.netCents, purchase),
      line_description: b.description,
    });
  if (args.taxCents > 0)
    lines.push({
      account_id: args.vatAccountId as string,
      ...side(args.taxCents, purchase),
      line_description: args.taxDescription,
    });
  if (purchase)
    lines.push({
      account_id: args.counterAccountId,
      ...side(gross, false),
      line_description: args.counterDescription,
    });
  assertBalanced(lines);
  return lines;
}

/**
 * Minimal structural view of the Supabase client used here. Kept loose on purpose so the
 * generated `SupabaseClient<Database>` and lightweight test doubles both satisfy it.
 */
type DbClient = { rpc: (...args: never[]) => unknown; from: (...args: never[]) => unknown };

type Loose = {
  rpc: (fn: string, params: Record<string, unknown>) => PromiseLike<unknown>;
  from: (table: string) => {
    select: (columns: string) => {
      eq: (
        key: string,
        value: string,
      ) => { in: (key: string, values: string[]) => PromiseLike<unknown> };
    };
  };
};
type RpcClient = Pick<DbClient, "rpc">;

/** Posts header + lines atomically through `erp_post_journal_entry` (RLS + ownership + balance enforced in DB). */
export async function postJournal(
  supabase: RpcClient,
  args: { entry_date: string; description: string; lines: PostingLine[]; idempotencyKey?: string },
): Promise<{ id: string; entry_no: number; totalCents: number; wasDuplicate?: boolean }> {
  const { totalCents } = assertBalanced(args.lines);
  const rpcName = args.idempotencyKey
    ? "erp_post_journal_entry_idempotent"
    : "erp_post_journal_entry";
  const params: Record<string, unknown> = {
    p_entry_date: args.entry_date,
    p_description: args.description.trim().slice(0, 2000),
    p_lines: args.lines.map((l) => ({
      account_id: l.account_id,
      debit: l.debit,
      credit: l.credit,
      line_description: l.line_description,
    })),
  };
  if (args.idempotencyKey) params.p_key = args.idempotencyKey;
  const { data, error } = (await (supabase as unknown as Loose).rpc(rpcName, params)) as {
    data: Array<{ id: string; entry_no: number; was_duplicate?: boolean }> | null;
    error: { message: string } | null;
  };
  const row = data?.[0];
  if (error || !row) throw new Error(error?.message ?? "Could not post journal entry");
  return { id: row.id, entry_no: row.entry_no, totalCents, wasDuplicate: row.was_duplicate };
}

type AccountClient = Pick<DbClient, "from">;

/** Looks up the caller's accounts by standard code. Missing codes map to undefined. */
export async function accountsByCode(
  supabase: AccountClient,
  userId: string,
  codes: string[],
): Promise<Record<string, string | undefined>> {
  const { data } = (await (supabase as unknown as Loose)
    .from("erp_accounts")
    .select("id,code")
    .eq("user_id", userId)
    .in("code", codes)) as {
    data: Array<{ id: string; code: string }> | null;
  };
  const map: Record<string, string | undefined> = {};
  for (const c of codes) map[c] = data?.find((a) => a.code === c)?.id;
  return map;
}

/**
 * Posts a supplier bill (`purchase`) or customer invoice (`sale`) for any ERP simulator:
 * resolves AP/AR and Input/Output VAT accounts by standard code, builds cent-exact lines
 * and posts them atomically. Returns cent totals so callers store consistent document amounts.
 */
export async function postDocument(
  supabase: RpcClient & AccountClient,
  userId: string,
  args: {
    kind: DocumentKind;
    entry_date: string;
    description: string;
    baseLines: Array<{ account_id: string; amount: number; description: string | null }>;
    tax: number;
    counterDescription?: string;
    taxDescription?: string;
    idempotencyKey?: string;
  },
): Promise<{ id: string; entry_no: number; net: number; tax: number; gross: number; wasDuplicate?: boolean }> {
  const purchase = args.kind === "purchase";
  const counterCode = purchase ? COA.AP : COA.AR;
  const vatCode = purchase ? COA.VAT_INPUT : COA.VAT_OUTPUT;
  const acc = await accountsByCode(supabase, userId, [counterCode, vatCode]);
  if (!acc[counterCode])
    throw new Error(
      `Account ${counterCode} (${purchase ? "Accounts Payable" : "Accounts Receivable"}) missing — seed the Chart of Accounts first`,
    );
  const baseLines = args.baseLines.map((b) => ({
    account_id: b.account_id,
    netCents: toCents(b.amount),
    description: b.description,
  }));
  const tc = toCents(args.tax);
  const lines = buildDocumentLines({
    kind: args.kind,
    baseLines,
    taxCents: tc,
    counterAccountId: acc[counterCode] as string,
    vatAccountId: acc[vatCode] ?? null,
    counterDescription:
      args.counterDescription ?? (purchase ? "Accounts Payable" : "Accounts Receivable"),
    taxDescription: args.taxDescription ?? (purchase ? "Input VAT" : "Output VAT"),
  });
  const posted = await postJournal(supabase, {
    entry_date: args.entry_date,
    description: args.description,
    lines,
    idempotencyKey: args.idempotencyKey,
  });
  const net = baseLines.reduce((s, l) => s + l.netCents, 0);
  return {
    id: posted.id,
    entry_no: posted.entry_no,
    net: fromCents(net),
    tax: fromCents(tc),
    gross: fromCents(net + tc),
    wasDuplicate: posted.wasDuplicate,
  };
}
