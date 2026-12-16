import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireOwnedAccounts } from "@/lib/record-ownership";
import { buildGoodsReceiptJournal, buildVendorInvoiceJournal, fromCents } from "@/lib/erp-vat";
import { loadControlAccounts, persistPostedJournal, postSimpleInvoice } from "@/lib/erp-posting";

// Vendor master (XK01)
export const createVendor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    code: z.string().min(1), name: z.string().min(2),
    tax_id: z.string().optional(), country: z.string().optional(),
    payment_terms: z.string().default("NET30"),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error, data: row } = await context.supabase.from("erp_vendors")
      .insert({ ...data, user_id: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// Customer master (XD01)
export const createCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    code: z.string().min(1), name: z.string().min(2),
    tax_id: z.string().optional(), country: z.string().optional(),
    credit_limit: z.number().default(0),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error, data: row } = await context.supabase.from("erp_customers")
      .insert({ ...data, user_id: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// Purchase Order (ME21N)
export const createPurchaseOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    vendor_id: z.string().uuid(),
    po_date: z.string(),
    currency: z.string().default("USD"),
    notes: z.string().optional(),
    lines: z.array(z.object({
      material: z.string().min(1),
      quantity: z.number().positive(),
      unit_price: z.number().nonnegative(),
      tax_rate: z.number().default(0),
      gl_account_id: z.string().uuid().optional(),
    })).min(1),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const total = data.lines.reduce((s, l) => s + l.quantity * l.unit_price, 0);
    // Generate PO number
    const { count } = await supabase.from("erp_purchase_orders").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const po_number = `4500${String((count ?? 0) + 1).padStart(6, "0")}`;
    const { data: po, error } = await supabase.from("erp_purchase_orders").insert({
      user_id: userId, po_number, vendor_id: data.vendor_id, po_date: data.po_date,
      total_amount: total, currency: data.currency, notes: data.notes ?? null,
    }).select().single();
    if (error || !po) throw new Error(error?.message ?? "PO failed");
    const lines = data.lines.map((l, i) => ({
      po_id: po.id, position: i + 1, material: l.material, quantity: l.quantity,
      unit_price: l.unit_price, net_amount: l.quantity * l.unit_price,
      tax_rate: l.tax_rate, gl_account_id: l.gl_account_id ?? null,
    }));
    const { error: e2 } = await supabase.from("erp_po_lines").insert(lines);
    if (e2) throw new Error(e2.message);
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `Created PO ${po_number} (ME21N)`);
    return { id: po.id, po_number };
  });

// Vendor Invoice with auto-generated JE (FB60)
export const postVendorInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    vendor_id: z.string().uuid(),
    po_id: z.string().uuid().optional(),
    invoice_date: z.string(),
    posting_date: z.string(),
    reference: z.string().optional(),
    lines: z.array(z.object({
      gl_account_id: z.string().uuid(),
      description: z.string().optional(),
      amount: z.number().positive(),
      tax_rate: z.number().default(0),
      cost_center: z.string().optional(),
    })).min(1),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    // Ownership + account codes of the selected G/L lines (a 1150 line is a manual Input VAT line).
    const lineIds = data.lines.map((l) => l.gl_account_id);
    await requireOwnedAccounts(supabase, userId, lineIds);
    const { data: lineAccounts, error: eAcc } = await supabase.from("erp_accounts").select("id,code").eq("user_id", userId).in("id", lineIds);
    if (eAcc) throw new Error(eAcc.message);
    const codeById = new Map((lineAccounts ?? []).map((a) => [a.id, a.code]));
    const controls = await loadControlAccounts(supabase, userId, ["2010", "1150"]);

    // Build + validate the balanced journal first: a missing VAT account stops here, before any write.
    const draft = buildVendorInvoiceJournal(
      data.lines.map((l) => ({ accountId: l.gl_account_id, accountCode: codeById.get(l.gl_account_id), amount: l.amount, taxRate: l.tax_rate, description: l.description })),
      controls,
    );
    const net = fromCents(draft.totals.netCents);
    const tax = fromCents(draft.totals.taxCents);
    const gross = fromCents(draft.totals.grossCents);
    const journalEntryId = await persistPostedJournal(supabase, userId, {
      date: data.posting_date, description: `FB60 Vendor Invoice ${data.reference ?? ""}`.trim(),
      totalCents: draft.totals.grossCents, lines: draft.lines,
    });
    const entry = { id: journalEntryId };

    // Doc number
    const { count } = await supabase.from("erp_vendor_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `19${String((count ?? 0) + 1).padStart(8, "0")}`;
    const { data: inv, error: eI } = await supabase.from("erp_vendor_invoices").insert({
      user_id: userId, doc_number, vendor_id: data.vendor_id, po_id: data.po_id ?? null,
      invoice_date: data.invoice_date, posting_date: data.posting_date, reference: data.reference ?? null,
      net_amount: net, tax_amount: tax, gross_amount: gross, journal_entry_id: entry.id,
    }).select().single();
    if (eI || !inv) throw new Error(eI?.message ?? "Invoice failed");
    await supabase.from("erp_vi_lines").insert(data.lines.map((l, i) => ({
      invoice_id: inv.id, position: i + 1, gl_account_id: l.gl_account_id,
      description: l.description ?? null, amount: l.amount, tax_rate: l.tax_rate, cost_center: l.cost_center ?? null,
    })));
    await (await import("@/lib/points.server")).awardPoints(userId, 20, `Posted FB60 ${doc_number}`);

    return { doc_number, journal_entry_id: entry.id, gross };
  });

// Customer Invoice (FB70): Dr AR, Cr Revenue, Cr VAT
export const postCustomerInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    customer_id: z.string().uuid(),
    invoice_date: z.string(),
    posting_date: z.string(),
    revenue_account_id: z.string().uuid(),
    net_amount: z.number().positive(),
    tax_rate: z.number().default(0),
    description: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const taxInput = Math.round(data.net_amount * data.tax_rate) / 100;
    // Dr AR 1100, Cr Revenue, Cr Output VAT 2050 — validated before any write.
    const posted = await postSimpleInvoice(supabase, userId, {
      kind: "sale", lineAccountId: data.revenue_account_id, amount: data.net_amount, tax: taxInput,
      description: data.description, date: data.posting_date,
      label: `FB70 Customer Invoice ${data.description ?? ""}`.trim(),
    });
    const tax = posted.tax;
    const gross = posted.gross;
    const entry = { id: posted.entryId };

    const { count } = await supabase.from("erp_customer_invoices").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const doc_number = `90${String((count ?? 0) + 1).padStart(8, "0")}`;
    await supabase.from("erp_customer_invoices").insert({
      user_id: userId, doc_number, customer_id: data.customer_id,
      invoice_date: data.invoice_date, posting_date: data.posting_date,
      net_amount: data.net_amount, tax_amount: tax, gross_amount: gross, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 20, `Posted FB70 ${doc_number}`);
    return { doc_number, gross };
  });

// Goods Receipt (MIGO): Dr Inventory, Cr GR/IR
export const postGoodsReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    po_id: z.string().uuid(),
    receipt_date: z.string(),
    amount: z.number().positive(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    // Dr Inventory 1200, Cr GR/IR clearing 2015 (never the supplier account) — validated before any write.
    const controls = await loadControlAccounts(supabase, userId, ["1200", "2015"]);
    const draft = buildGoodsReceiptJournal(data.amount, controls);
    const entry = { id: await persistPostedJournal(supabase, userId, {
      date: data.receipt_date, description: "MIGO Goods Receipt", totalCents: draft.totals.grossCents, lines: draft.lines,
    }) };
    const { count } = await supabase.from("erp_goods_receipts").select("*", { count: "exact", head: true }).eq("user_id", userId);
    const gr_number = `50${String((count ?? 0) + 1).padStart(8, "0")}`;
    await supabase.from("erp_goods_receipts").insert({
      user_id: userId, gr_number, po_id: data.po_id, receipt_date: data.receipt_date,
      total_amount: data.amount, journal_entry_id: entry.id,
    });
    await (await import("@/lib/points.server")).awardPoints(userId, 15, `Posted MIGO ${gr_number}`);
    return { gr_number };
  });

// Seed realistic demo master data (vendors + customers) for current user — idempotent
export const seedSapDemoData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const vendors = [
      { code: "V100001", name: "Siemens AG",              tax_id: "DE129273398",  country: "DE", payment_terms: "NET30" },
      { code: "V100002", name: "Al-Futtaim Trading LLC",  tax_id: "100234567800003", country: "AE", payment_terms: "NET45" },
      { code: "V100003", name: "Almarai Company",         tax_id: "300012345600003", country: "SA", payment_terms: "NET60" },
      { code: "V100004", name: "Dell Technologies",       tax_id: "US742210593",  country: "US", payment_terms: "NET30" },
      { code: "V100005", name: "Schneider Electric SE",   tax_id: "FR31542048574", country: "FR", payment_terms: "NET45" },
      { code: "V100006", name: "Orascom Construction",    tax_id: "EG204321987",  country: "EG", payment_terms: "NET30" },
      { code: "V100007", name: "Emirates Steel Arkan",    tax_id: "100112223300003", country: "AE", payment_terms: "NET60" },
      { code: "V100008", name: "SABIC",                   tax_id: "300088776600003", country: "SA", payment_terms: "NET45" },
    ];
    const customers = [
      { code: "C200001", name: "Emaar Properties PJSC",   tax_id: "100987654300003", country: "AE", credit_limit: 500000 },
      { code: "C200002", name: "Aramco Trading",          tax_id: "300055443300003", country: "SA", credit_limit: 1000000 },
      { code: "C200003", name: "Talabat MENA",            tax_id: "100554433200003", country: "AE", credit_limit: 250000 },
      { code: "C200004", name: "Vodafone Egypt",          tax_id: "EG100223344",     country: "EG", credit_limit: 300000 },
      { code: "C200005", name: "Carrefour Hypermarkets",  tax_id: "100776655400003", country: "AE", credit_limit: 400000 },
      { code: "C200006", name: "STC Group",               tax_id: "300099887700003", country: "SA", credit_limit: 800000 },
      { code: "C200007", name: "Majid Al Futtaim Retail", tax_id: "100443322100003", country: "AE", credit_limit: 600000 },
      { code: "C200008", name: "Orange Business Services", tax_id: "EG204778899",   country: "EG", credit_limit: 200000 },
    ];
    const vIn = vendors.map((v) => ({ ...v, user_id: userId }));
    const cIn = customers.map((c) => ({ ...c, user_id: userId }));
    const { error: e1 } = await supabase.from("erp_vendors").upsert(vIn, { onConflict: "user_id,code", ignoreDuplicates: true });
    if (e1) throw new Error(e1.message);
    const { error: e2 } = await supabase.from("erp_customers").upsert(cIn, { onConflict: "user_id,code", ignoreDuplicates: true });
    if (e2) throw new Error(e2.message);
    return { vendors: vendors.length, customers: customers.length };
  });
