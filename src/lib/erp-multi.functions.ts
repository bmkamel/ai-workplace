import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { postSimpleInvoice } from "@/lib/erp-posting";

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
    // Purchases: Dr line, Dr Input VAT 1150, Cr AP 2010. Sales: Dr AR 1100, Cr line, Cr Output VAT 2050.
    // Missing control accounts stop the posting before anything is written.
    const posted = await postSimpleInvoice(supabase, userId, {
      kind: "purchase", lineAccountId: data.expense_account_id, amount: data.amount, tax: data.tax,
      description: data.description, date: data.invoice_date,
      label: `Oracle AP — ${data.supplier_name}`,
    });
    const { count } = await supabase.from("erp_oracle_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `AP${String((count ?? 0) + 1).padStart(7, "0")}`;
    await supabase.from("erp_oracle_invoices").insert({
      user_id: userId, doc_number, supplier_name: data.supplier_name,
      business_unit: data.business_unit ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: posted.entryId,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `Oracle AP ${doc_number}`);
    return { doc_number, journal_entry_id: posted.entryId };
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
    const isBill = data.type === "bill";
    // Purchases: Dr line, Dr Input VAT 1150, Cr AP 2010. Sales: Dr AR 1100, Cr line, Cr Output VAT 2050.
    // Missing control accounts stop the posting before anything is written.
    const posted = await postSimpleInvoice(supabase, userId, {
      kind: isBill ? "purchase" : "sale", lineAccountId: data.expense_account_id, amount: data.amount, tax: data.tax,
      description: data.memo, date: data.txn_date,
      label: `QB ${isBill ? "Bill" : "Invoice"} — ${data.party_name}`,
    });
    const { count } = await supabase.from("erp_qb_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `QB-${isBill ? "B" : "I"}${String((count ?? 0) + 1).padStart(6, "0")}`;
    await supabase.from("erp_qb_invoices").insert({
      user_id: userId, doc_number, type: data.type, party_name: data.party_name,
      txn_date: data.txn_date, amount: data.amount, tax: data.tax,
      memo: data.memo ?? null, journal_entry_id: posted.entryId,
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
    // Purchases: Dr line, Dr Input VAT 1150, Cr AP 2010. Sales: Dr AR 1100, Cr line, Cr Output VAT 2050.
    // Missing control accounts stop the posting before anything is written.
    const posted = await postSimpleInvoice(supabase, userId, {
      kind: "purchase", lineAccountId: data.expense_account_id, amount: data.amount, tax: data.tax,
      description: data.description, date: data.invoice_date,
      label: `D365 Vendor Invoice — ${data.vendor_name}`,
    });
    const { count } = await supabase.from("erp_dynamics_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `INV-${String((count ?? 0) + 1).padStart(8, "0")}`;
    await supabase.from("erp_dynamics_invoices").insert({
      user_id: userId, doc_number, vendor_name: data.vendor_name,
      legal_entity: data.legal_entity ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: posted.entryId,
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
    const isBill = data.move_type === "in_invoice";
    // Purchases: Dr line, Dr Input VAT 1150, Cr AP 2010. Sales: Dr AR 1100, Cr line, Cr Output VAT 2050.
    // Missing control accounts stop the posting before anything is written.
    const posted = await postSimpleInvoice(supabase, userId, {
      kind: isBill ? "purchase" : "sale", lineAccountId: data.account_id, amount: data.amount, tax: data.tax,
      description: data.description, date: data.invoice_date,
      label: `Odoo ${isBill ? "Vendor Bill" : "Customer Invoice"} — ${data.partner_name}`,
    });
    const { count } = await supabase.from("erp_odoo_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `${isBill ? "BILL" : "INV"}/${new Date().getFullYear()}/${String((count ?? 0) + 1).padStart(5, "0")}`;
    await supabase.from("erp_odoo_invoices").insert({
      user_id: userId, doc_number, move_type: data.move_type, partner_name: data.partner_name,
      company_name: data.company_name ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: posted.entryId,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 12, `Odoo ${doc_number}`);
    return { doc_number };
  });
