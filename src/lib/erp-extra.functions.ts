import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Shared helper to post a vendor-bill style entry: Dr Expense, Dr Tax, Cr AP (2010).
 * Returns the created journal entry id.
 */
async function postVendorBillJE(
  supabase: any,
  userId: string,
  args: { date: string; expenseAcct: string; amount: number; tax: number; desc?: string; label: string },
) {
  const { data: ap } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", "2010").maybeSingle();
  if (!ap) throw new Error("Account 2010 (AP) missing. Seed Chart of Accounts in /erp first.");
  const { data: vat } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", "1150").maybeSingle();
  if (args.tax > 0 && !vat) throw new Error("Account 1150 (Input VAT) missing — seed Chart of Accounts.");
  const gross = args.amount + args.tax;
  const { data: entry, error } = await supabase.from("erp_journal_entries").insert({
    user_id: userId, entry_date: args.date, description: args.label,
    status: "posted", total_amount: gross, posted_at: new Date().toISOString(),
  }).select().single();
  if (error || !entry) throw new Error(error?.message ?? "JE failed");
  const lines: any[] = [
    { entry_id: entry.id, account_id: args.expenseAcct, debit: args.amount, credit: 0, line_description: args.desc ?? "Expense", position: 0 },
  ];
  if (args.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: args.tax, credit: 0, line_description: "Tax", position: 1 });
  lines.push({ entry_id: entry.id, account_id: ap.id, debit: 0, credit: gross, line_description: "Vendor balance", position: lines.length });
  await supabase.from("erp_journal_lines").insert(lines);
  return entry.id as string;
}

/** Workday Financials — Supplier Invoice. */
export const postWorkdayInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    supplier_name: z.string().min(2),
    company: z.string().optional(),
    invoice_date: z.string(),
    expense_account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    description: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const je = await postVendorBillJE(supabase, userId, {
      date: data.invoice_date, expenseAcct: data.expense_account_id,
      amount: data.amount, tax: data.tax, desc: data.description,
      label: `Workday — ${data.supplier_name}`,
    });
    const { count } = await supabase.from("erp_workday_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `SI-${String((count ?? 0) + 1).padStart(7, "0")}`;
    await supabase.from("erp_workday_invoices").insert({
      user_id: userId, doc_number, supplier_name: data.supplier_name,
      company: data.company ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: je,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `Workday ${doc_number}`);
    return { doc_number };
  });

/** NetSuite — Vendor Bill / Invoice. */
export const postNetsuiteInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    txn_type: z.enum(["vendorbill", "invoice"]).default("vendorbill"),
    party_name: z.string().min(2),
    subsidiary: z.string().optional(),
    invoice_date: z.string(),
    account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    memo: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const isBill = data.txn_type === "vendorbill";
    const { data: counter } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId)
      .eq("code", isBill ? "2010" : "1100").maybeSingle();
    if (!counter) throw new Error(`Account ${isBill ? "2010 (AP)" : "1100 (AR)"} missing.`);
    const vatCode = isBill ? "1150" : "2050";
    const { data: vat } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", vatCode).maybeSingle();
    if (data.tax > 0 && !vat) throw new Error(`Account ${vatCode} (${isBill ? "Input" : "Output"} VAT) missing — seed Chart of Accounts.`);
    const gross = data.amount + data.tax;
    const { data: entry } = await supabase.from("erp_journal_entries").insert({
      user_id: userId, entry_date: data.invoice_date,
      description: `NetSuite ${isBill ? "Vendor Bill" : "Invoice"} — ${data.party_name}`,
      status: "posted", total_amount: gross, posted_at: new Date().toISOString(),
    }).select().single();
    if (!entry) throw new Error("JE failed");
    const lines: any[] = [];
    if (isBill) {
      lines.push({ entry_id: entry.id, account_id: data.account_id, debit: data.amount, credit: 0, line_description: data.memo ?? "Expense", position: 0 });
      if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: data.tax, credit: 0, line_description: "Tax", position: 1 });
      lines.push({ entry_id: entry.id, account_id: counter.id, debit: 0, credit: gross, line_description: "AP", position: lines.length });
    } else {
      lines.push({ entry_id: entry.id, account_id: counter.id, debit: gross, credit: 0, line_description: "AR", position: 0 });
      lines.push({ entry_id: entry.id, account_id: data.account_id, debit: 0, credit: data.amount, line_description: data.memo ?? "Revenue", position: 1 });
      if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: 0, credit: data.tax, line_description: "Tax", position: 2 });
    }
    await supabase.from("erp_journal_lines").insert(lines);
    const { count } = await supabase.from("erp_netsuite_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `${isBill ? "BILL" : "INV"}-${String((count ?? 0) + 1).padStart(6, "0")}`;
    await supabase.from("erp_netsuite_invoices").insert({
      user_id: userId, doc_number, txn_type: data.txn_type, party_name: data.party_name,
      subsidiary: data.subsidiary ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `NetSuite ${doc_number}`);
    return { doc_number };
  });

/** Sage X3 — Purchase Invoice (BPS). */
export const postSageInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    supplier_name: z.string().min(2),
    site: z.string().optional(),
    invoice_date: z.string(),
    expense_account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    description: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const je = await postVendorBillJE(supabase, userId, {
      date: data.invoice_date, expenseAcct: data.expense_account_id,
      amount: data.amount, tax: data.tax, desc: data.description,
      label: `Sage X3 — ${data.supplier_name}`,
    });
    const { count } = await supabase.from("erp_sage_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `PIH${String((count ?? 0) + 1).padStart(6, "0")}`;
    await supabase.from("erp_sage_invoices").insert({
      user_id: userId, doc_number, supplier_name: data.supplier_name,
      site: data.site ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: je,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `Sage ${doc_number}`);
    return { doc_number };
  });
