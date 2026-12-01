import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { postDocument } from "@/lib/journal-posting";

/**
 * Shared helper to post a vendor-bill style entry: Dr Expense, Dr Input VAT (1150), Cr AP (2010).
 * Returns the created journal entry id.
 */
async function postVendorBillJE(
  supabase: any,
  userId: string,
  args: { date: string; expenseAcct: string; amount: number; tax: number; desc?: string; label: string },
) {
  const je = await postDocument(supabase, userId, {
    kind: "purchase",
    entry_date: args.date,
    description: args.label,
    baseLines: [{ account_id: args.expenseAcct, amount: args.amount, description: args.desc ?? "Expense" }],
    tax: args.tax,
    counterDescription: "Vendor balance",
  });
  return je.id;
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
    const je = await postDocument(supabase, userId, {
      kind: isBill ? "purchase" : "sale",
      entry_date: data.invoice_date,
      description: `NetSuite ${isBill ? "Vendor Bill" : "Invoice"} — ${data.party_name}`,
      baseLines: [{ account_id: data.account_id, amount: data.amount, description: data.memo ?? (isBill ? "Expense" : "Revenue") }],
      tax: data.tax,
    });
    const { count } = await supabase.from("erp_netsuite_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `${isBill ? "BILL" : "INV"}-${String((count ?? 0) + 1).padStart(6, "0")}`;
    await supabase.from("erp_netsuite_invoices").insert({
      user_id: userId, doc_number, txn_type: data.txn_type, party_name: data.party_name,
      subsidiary: data.subsidiary ?? null, invoice_date: data.invoice_date,
      amount: data.amount, tax: data.tax, journal_entry_id: je.id,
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
