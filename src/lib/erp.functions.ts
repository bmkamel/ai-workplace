import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const DEFAULT_COA: Array<{ code: string; en: string; ar: string; type: "asset" | "liability" | "equity" | "revenue" | "expense" }> = [
  { code: "1010", en: "Cash", ar: "النقدية", type: "asset" },
  { code: "1020", en: "Bank", ar: "البنك", type: "asset" },
  { code: "1100", en: "Accounts Receivable", ar: "الذمم المدينة", type: "asset" },
  { code: "1200", en: "Inventory", ar: "المخزون", type: "asset" },
  { code: "1500", en: "Fixed Assets", ar: "الأصول الثابتة", type: "asset" },
  { code: "2010", en: "Accounts Payable", ar: "الذمم الدائنة", type: "liability" },
  { code: "2100", en: "VAT Payable", ar: "ضريبة القيمة المضافة المستحقة", type: "liability" },
  { code: "2200", en: "Loans Payable", ar: "القروض", type: "liability" },
  { code: "3010", en: "Capital", ar: "رأس المال", type: "equity" },
  { code: "3020", en: "Retained Earnings", ar: "الأرباح المحتجزة", type: "equity" },
  { code: "4010", en: "Sales Revenue", ar: "إيرادات المبيعات", type: "revenue" },
  { code: "4020", en: "Service Revenue", ar: "إيرادات الخدمات", type: "revenue" },
  { code: "5010", en: "Cost of Goods Sold", ar: "تكلفة البضاعة المباعة", type: "expense" },
  { code: "5020", en: "Salaries Expense", ar: "مصروف الرواتب", type: "expense" },
  { code: "5030", en: "Rent Expense", ar: "مصروف الإيجار", type: "expense" },
  { code: "5040", en: "Utilities Expense", ar: "مصروف المرافق", type: "expense" },
];

export const seedChartOfAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { count } = await supabase
      .from("erp_accounts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);
    if ((count ?? 0) > 0) return { seeded: false, count };
    const rows = DEFAULT_COA.map((a) => ({
      user_id: userId,
      code: a.code,
      name_en: a.en,
      name_ar: a.ar,
      type: a.type,
    }));
    const { error } = await supabase.from("erp_accounts").insert(rows);
    if (error) throw new Error(error.message);
    return { seeded: true, count: rows.length };
  });

const LineSchema = z.object({
  account_id: z.string().uuid(),
  debit: z.number().nonnegative(),
  credit: z.number().nonnegative(),
  line_description: z.string().optional(),
});

const PostInput = z.object({
  entry_date: z.string(),
  description: z.string().min(2),
  lines: z.array(LineSchema).min(2),
});

export const postJournalEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => PostInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Validate balance
    const totalDebit = data.lines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = data.lines.reduce((s, l) => s + l.credit, 0);
    if (Math.abs(totalDebit - totalCredit) > 0.001) {
      throw new Error(`Unbalanced entry: debit ${totalDebit} ≠ credit ${totalCredit}`);
    }
    if (totalDebit === 0) throw new Error("Empty entry");

    const { data: entry, error: e1 } = await supabase
      .from("erp_journal_entries")
      .insert({
        user_id: userId,
        entry_date: data.entry_date,
        description: data.description,
        status: "posted",
        total_amount: totalDebit,
        posted_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (e1 || !entry) throw new Error(e1?.message ?? "Failed to create entry");

    const lines = data.lines.map((l, i) => ({
      entry_id: entry.id,
      account_id: l.account_id,
      debit: l.debit,
      credit: l.credit,
      line_description: l.line_description ?? null,
      position: i,
    }));
    const { error: e2 } = await supabase.from("erp_journal_lines").insert(lines);
    if (e2) throw new Error(e2.message);

    // Award points for posting a balanced entry (service-role only)
    const { awardPoints } = await import("@/lib/points.server");
    await awardPoints(userId, 10, "Posted balanced journal entry");

    return { id: entry.id, entry_no: entry.entry_no };
  });

export const getTrialBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: accounts } = await supabase
      .from("erp_accounts")
      .select("id, code, name_en, name_ar, type")
      .eq("user_id", userId)
      .order("code");
    const { data: lines } = await supabase
      .from("erp_journal_lines")
      .select("account_id, debit, credit, entry_id, erp_journal_entries!inner(user_id, status)")
      .eq("erp_journal_entries.user_id", userId)
      .eq("erp_journal_entries.status", "posted");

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
