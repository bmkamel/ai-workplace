import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireOwnedAccounts } from "@/lib/record-ownership";
import {
  buildSimpleInvoiceJournal,
  fromCents,
  type ControlAccounts,
  type ControlCode,
  type DraftLine,
  type SimpleInvoice,
} from "@/lib/erp-vat";

type Client = SupabaseClient<Database>;

/** Reads the caller's own control accounts by chart code. */
export async function loadControlAccounts(client: Client, userId: string, codes: ControlCode[]): Promise<ControlAccounts> {
  const { data, error } = await client.from("erp_accounts").select("id,code").eq("user_id", userId).in("code", codes);
  if (error) throw new Error(error.message);
  const out: ControlAccounts = {};
  for (const row of data ?? []) {
    if ((codes as string[]).includes(row.code)) out[row.code as ControlCode] = row.id;
  }
  return out;
}

/** Writes an already validated, balanced draft. The header is removed again if its lines cannot be saved. */
export async function persistPostedJournal(
  client: Client,
  userId: string,
  args: { date: string; description: string; totalCents: number; lines: DraftLine[] },
): Promise<string> {
  const { data: entry, error } = await client.from("erp_journal_entries").insert({
    user_id: userId, entry_date: args.date, description: args.description,
    status: "posted", total_amount: fromCents(args.totalCents), posted_at: new Date().toISOString(),
  }).select("id").single();
  if (error || !entry) throw new Error(error?.message ?? "Could not create the journal entry");
  const { error: lineError } = await client.from("erp_journal_lines").insert(
    args.lines.map((l, position) => ({
      entry_id: entry.id, account_id: l.account_id, debit: l.debit, credit: l.credit,
      line_description: l.line_description, position,
    })),
  );
  if (lineError) {
    await client.from("erp_journal_entries").delete().eq("id", entry.id).eq("user_id", userId);
    throw new Error(lineError.message);
  }
  return entry.id;
}

/** Validates ownership + control accounts, builds the balanced journal, then writes it. */
export async function postSimpleInvoice(
  client: Client,
  userId: string,
  args: SimpleInvoice & { date: string; label: string },
) {
  await requireOwnedAccounts(client, userId, [args.lineAccountId]);
  const controls = await loadControlAccounts(
    client, userId,
    args.kind === "purchase" ? ["2010", "1150"] : ["1100", "2050"],
  );
  const draft = buildSimpleInvoiceJournal(args, controls);
  const entryId = await persistPostedJournal(client, userId, {
    date: args.date, description: args.label, totalCents: draft.totals.grossCents, lines: draft.lines,
  });
  return { entryId, gross: fromCents(draft.totals.grossCents), tax: fromCents(draft.totals.taxCents) };
}
