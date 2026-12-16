import { createServerFn } from "@tanstack/react-start";
import { JournalInput } from "@/lib/journal-validation";
import { requireOwnedAccounts } from "@/lib/record-ownership";
import { DEFAULT_COA } from "@/lib/erp-coa";
import { REQUIRED_CONTROL_CODES } from "@/lib/erp-vat";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const seedChartOfAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { count, error: countError } = await supabase
      .from("erp_accounts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);
    if (countError) throw new Error(countError.message);
    const toRow = (a: (typeof DEFAULT_COA)[number]) => ({
      user_id: userId,
      code: a.code,
      name_en: a.en,
      name_ar: a.ar,
      type: a.type,
      ifrs_reference: a.ifrs ?? null,
      ipsas_reference: a.ipsas ?? null,
    });
    if ((count ?? 0) > 0) {
      // Existing charts are never rewritten; only control accounts the simulators
      // need (AR, VAT, AP, GR/IR) are added when they are missing.
      const { data: present, error: presentError } = await supabase
        .from("erp_accounts").select("code").eq("user_id", userId).in("code", [...REQUIRED_CONTROL_CODES]);
      if (presentError) throw new Error(presentError.message);
      const have = new Set((present ?? []).map((r) => r.code));
      const missing = DEFAULT_COA.filter((a) => REQUIRED_CONTROL_CODES.includes(a.code) && !have.has(a.code));
      if (missing.length > 0) {
        const { error: addError } = await supabase.from("erp_accounts").insert(missing.map(toRow));
        if (addError) throw new Error(addError.message);
      }
      return { seeded: false, count, added: missing.length };
    }
    const rows = DEFAULT_COA.map(toRow);
    const { error } = await supabase.from("erp_accounts").insert(rows);
    if (error) throw new Error(error.message);
    return { seeded: true, count: rows.length, added: 0 };
  });

export const postJournalEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => JournalInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    await requireOwnedAccounts(supabase, userId, data.lines.map((l) => l.account_id));

    // Atomic posting: one database transaction inserts header + lines as posted,
    // so a failure can never leave a partial entry behind.
    const { data: postedRows, error: postError } = await supabase.rpc("erp_post_journal_entry", {
      p_entry_date: data.entry_date,
      p_description: data.description,
      p_lines: data.lines.map((l) => ({
        account_id: l.account_id,
        debit: l.debit,
        credit: l.credit,
        line_description: l.line_description ?? null,
      })),
    });
    const entry = postedRows?.[0];
    if (postError || !entry) throw new Error(postError?.message ?? "Could not post entry");

    // Award points for posting a balanced entry (service-role only)
    const { awardPoints } = await import("@/lib/points.server");
    await awardPoints(userId, 10, "Posted balanced journal entry");

    return { id: entry.id, entry_no: entry.entry_no };
  });

export const getTrialBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: accounts, error: accountError } = await supabase
      .from("erp_accounts")
      .select("id, code, name_en, name_ar, type")
      .eq("user_id", userId)
      .order("code");
    const { data: lines, error: lineError } = await supabase
      .from("erp_journal_lines")
      .select("account_id, debit, credit, entry_id, erp_journal_entries!inner(user_id, status)")
      .eq("erp_journal_entries.user_id", userId)
      .eq("erp_journal_entries.status", "posted");

    if (accountError) throw new Error(accountError.message);
    if (lineError) throw new Error(lineError.message);

    const totals = new Map<string, { debit: number; credit: number }>();
    for (const l of lines ?? []) {
      const cur = totals.get(l.account_id) ?? { debit: 0, credit: 0 };
      cur.debit += Number(l.debit);
      cur.credit += Number(l.credit);
      totals.set(l.account_id, cur);
    }
    const rows = (accounts ?? []).map((a) => {
      const t = totals.get(a.id) ?? { debit: 0, credit: 0 };
      const net = t.debit - t.credit;
      return { ...a, debit: t.debit, credit: t.credit, balance: net };
    }).filter((r) => r.debit !== 0 || r.credit !== 0);
    return { rows };
  });
