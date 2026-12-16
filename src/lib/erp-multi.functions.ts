import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Oracle Fusion-style AP Invoice posting (parallel to SAP FB60 but on its own table).
 * Auto-creates the underlying journal entry: Dr Expense, Dr Tax, Cr AP (2010).
 */
export const postOracleApInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    supplier_name: z.string().min(2),
    business_unit: z.string().optional(),
    invoice_date: z.string(),
    expense_account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    description: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const gross = data.amount + data.tax;

    const { data: ap } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", "2010").maybeSingle();
    if (!ap) throw new Error("Account 2010 (AP) missing. Seed Chart of Accounts in /erp first.");
    const { data: vat } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", "1150").maybeSingle();
    if (data.tax > 0 && !vat) throw new Error("Account 1150 (Input VAT) missing — seed Chart of Accounts.");

    const { data: entry, error: eJE } = await supabase.from("erp_journal_entries").insert({
      user_id: userId, entry_date: data.invoice_date,
      description: `Oracle AP — ${data.supplier_name}`, status: "posted",
      total_amount: gross, posted_at: new Date().toISOString(),
    }).select().single();
    if (eJE || !entry) throw new Error(eJE?.message ?? "JE failed");

    const lines = [
      { entry_id: entry.id, account_id: data.expense_account_id, debit: data.amount, credit: 0, line_description: data.description ?? "Expense", position: 0 },
    ];
    if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: data.tax, credit: 0, line_description: "Tax", position: 1 });
    lines.push({ entry_id: entry.id, account_id: ap.id, debit: 0, credit: gross, line_description: "AP", position: lines.length });
    await supabase.from("erp_journal_lines").insert(lines);

    const { count } = await supabase.from("erp_oracle_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `AP${String((count ?? 0) + 1).padStart(7, "0")}`;
    await supabase.from("erp_oracle_invoices").insert({
      user_id: userId, doc_number, supplier_name: data.supplier_name,
      business_unit: data.business_unit ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `Oracle AP ${doc_number}`);
    return { doc_number, journal_entry_id: entry.id };
  });

/** QuickBooks "Enter Bill" — same accounting effect with QB terminology. */
export const postQbBill = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    type: z.enum(["bill", "invoice"]).default("bill"),
    party_name: z.string().min(2),
    txn_date: z.string(),
    expense_account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    memo: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const gross = data.amount + data.tax;
    const isBill = data.type === "bill";

    const { data: counter } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId)
      .eq("code", isBill ? "2010" : "1100").maybeSingle();
    if (!counter) throw new Error(`Account ${isBill ? "2010 (AP)" : "1100 (AR)"} missing — seed Chart of Accounts.`);
    const vatCode = isBill ? "1150" : "2050";
    const { data: vat } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", vatCode).maybeSingle();
    if (data.tax > 0 && !vat) throw new Error(`Account ${vatCode} (${isBill ? "Input" : "Output"} VAT) missing — seed Chart of Accounts.`);

    const { data: entry } = await supabase.from("erp_journal_entries").insert({
      user_id: userId, entry_date: data.txn_date,
      description: `QB ${isBill ? "Bill" : "Invoice"} — ${data.party_name}`,
      status: "posted", total_amount: gross, posted_at: new Date().toISOString(),
    }).select().single();
    if (!entry) throw new Error("JE failed");

    const lines: Array<{ entry_id: string; account_id: string; debit: number; credit: number; line_description: string | null; position: number }> = [];
    if (isBill) {
      lines.push({ entry_id: entry.id, account_id: data.expense_account_id, debit: data.amount, credit: 0, line_description: data.memo ?? "Expense", position: 0 });
      if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: data.tax, credit: 0, line_description: "Tax", position: 1 });
      lines.push({ entry_id: entry.id, account_id: counter.id, debit: 0, credit: gross, line_description: "Accounts Payable", position: lines.length });
    } else {
      lines.push({ entry_id: entry.id, account_id: counter.id, debit: gross, credit: 0, line_description: "Accounts Receivable", position: 0 });
      lines.push({ entry_id: entry.id, account_id: data.expense_account_id, debit: 0, credit: data.amount, line_description: data.memo ?? "Revenue", position: 1 });
      if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: 0, credit: data.tax, line_description: "Tax", position: 2 });
    }
    await supabase.from("erp_journal_lines").insert(lines);

    const { count } = await supabase.from("erp_qb_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `QB-${isBill ? "B" : "I"}${String((count ?? 0) + 1).padStart(6, "0")}`;
    await supabase.from("erp_qb_invoices").insert({
      user_id: userId, doc_number, type: data.type, party_name: data.party_name,
      txn_date: data.txn_date, amount: data.amount, tax: data.tax,
      memo: data.memo ?? null, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 12, `QB ${doc_number}`);
    return { doc_number };
  });

/** Microsoft Dynamics 365 Finance — Vendor Invoice Journal posting. */
export const postDynamicsInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    vendor_name: z.string().min(2),
    legal_entity: z.string().optional(),
    invoice_date: z.string(),
    expense_account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    description: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const gross = data.amount + data.tax;
    const { data: ap } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", "2010").maybeSingle();
    if (!ap) throw new Error("Account 2010 (AP) missing. Seed Chart of Accounts in /erp first.");
    const { data: vat } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", "1150").maybeSingle();
    if (data.tax > 0 && !vat) throw new Error("Account 1150 (Input VAT) missing — seed Chart of Accounts.");

    const { data: entry } = await supabase.from("erp_journal_entries").insert({
      user_id: userId, entry_date: data.invoice_date,
      description: `D365 Vendor Invoice — ${data.vendor_name}`, status: "posted",
      total_amount: gross, posted_at: new Date().toISOString(),
    }).select().single();
    if (!entry) throw new Error("JE failed");

    const lines = [
      { entry_id: entry.id, account_id: data.expense_account_id, debit: data.amount, credit: 0, line_description: data.description ?? "Expense", position: 0 },
    ];
    if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: data.tax, credit: 0, line_description: "Sales tax", position: 1 });
    lines.push({ entry_id: entry.id, account_id: ap.id, debit: 0, credit: gross, line_description: "Vendor balance", position: lines.length });
    await supabase.from("erp_journal_lines").insert(lines);

    const { count } = await supabase.from("erp_dynamics_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `INV-${String((count ?? 0) + 1).padStart(8, "0")}`;
    await supabase.from("erp_dynamics_invoices").insert({
      user_id: userId, doc_number, vendor_name: data.vendor_name,
      legal_entity: data.legal_entity ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `D365 ${doc_number}`);
    return { doc_number };
  });

/** Odoo — account.move (in_invoice / out_invoice) posting. */
export const postOdooInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    move_type: z.enum(["in_invoice", "out_invoice"]).default("in_invoice"),
    partner_name: z.string().min(2),
    company_name: z.string().optional(),
    invoice_date: z.string(),
    account_id: z.string().uuid(),
    amount: z.number().positive(),
    tax: z.number().min(0).default(0),
    description: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const gross = data.amount + data.tax;
    const isBill = data.move_type === "in_invoice";

    const { data: counter } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId)
      .eq("code", isBill ? "2010" : "1100").maybeSingle();
    if (!counter) throw new Error(`Account ${isBill ? "2010 (AP)" : "1100 (AR)"} missing — seed Chart of Accounts.`);
    const vatCode = isBill ? "1150" : "2050";
    const { data: vat } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).eq("code", vatCode).maybeSingle();
    if (data.tax > 0 && !vat) throw new Error(`Account ${vatCode} (${isBill ? "Input" : "Output"} VAT) missing — seed Chart of Accounts.`);

    const { data: entry } = await supabase.from("erp_journal_entries").insert({
      user_id: userId, entry_date: data.invoice_date,
      description: `Odoo ${isBill ? "Vendor Bill" : "Customer Invoice"} — ${data.partner_name}`,
      status: "posted", total_amount: gross, posted_at: new Date().toISOString(),
    }).select().single();
    if (!entry) throw new Error("JE failed");

    const lines: Array<{ entry_id: string; account_id: string; debit: number; credit: number; line_description: string | null; position: number }> = [];
    if (isBill) {
      lines.push({ entry_id: entry.id, account_id: data.account_id, debit: data.amount, credit: 0, line_description: data.description ?? "Expense", position: 0 });
      if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: data.tax, credit: 0, line_description: "Tax", position: 1 });
      lines.push({ entry_id: entry.id, account_id: counter.id, debit: 0, credit: gross, line_description: "Payable", position: lines.length });
    } else {
      lines.push({ entry_id: entry.id, account_id: counter.id, debit: gross, credit: 0, line_description: "Receivable", position: 0 });
      lines.push({ entry_id: entry.id, account_id: data.account_id, debit: 0, credit: data.amount, line_description: data.description ?? "Revenue", position: 1 });
      if (data.tax > 0 && vat) lines.push({ entry_id: entry.id, account_id: vat.id, debit: 0, credit: data.tax, line_description: "Tax", position: 2 });
    }
    await supabase.from("erp_journal_lines").insert(lines);

    const { count } = await supabase.from("erp_odoo_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `${isBill ? "BILL" : "INV"}/${new Date().getFullYear()}/${String((count ?? 0) + 1).padStart(5, "0")}`;
    await supabase.from("erp_odoo_invoices").insert({
      user_id: userId, doc_number, move_type: data.move_type, partner_name: data.partner_name,
      company_name: data.company_name ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 12, `Odoo ${doc_number}`);
    return { doc_number };
  });
