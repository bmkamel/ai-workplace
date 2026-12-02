import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { JournalInput } from "@/lib/journal-validation";
import { requireOwnedAccounts } from "@/lib/record-ownership";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";
type AccountSeed = {
  code: string;
  en: string;
  ar: string;
  type: AccountType;
  ifrs?: string;
  ipsas?: string;
};

// Comprehensive Chart of Accounts (80+ accounts) covering IFRS / IPSAS basics
const DEFAULT_COA: Array<AccountSeed> = [
  // ===== ASSETS (1000-1999) =====
  { code: "1010", en: "Cash on Hand", ar: "النقدية بالصندوق", type: "asset", ifrs: "IAS 7" },
  { code: "1020", en: "Cash at Bank - Current", ar: "البنك - حساب جاري", type: "asset", ifrs: "IAS 7" },
  { code: "1021", en: "Cash at Bank - Savings", ar: "البنك - حساب توفير", type: "asset", ifrs: "IAS 7" },
  { code: "1030", en: "Petty Cash", ar: "العهدة النقدية", type: "asset" },
  { code: "1100", en: "Accounts Receivable", ar: "الذمم المدينة - عملاء", type: "asset", ifrs: "IFRS 9" },
  { code: "1101", en: "Notes Receivable", ar: "أوراق القبض", type: "asset", ifrs: "IFRS 9" },
  { code: "1102", en: "Allowance for Doubtful Debts", ar: "مخصص الديون المشكوك فيها", type: "asset", ifrs: "IFRS 9" },
  { code: "1110", en: "Advance Payments to Suppliers", ar: "دفعات مقدمة للموردين", type: "asset" },
  { code: "1120", en: "Staff Advances", ar: "سلف للموظفين", type: "asset" },
  { code: "1130", en: "Prepaid Expenses", ar: "مصروفات مدفوعة مقدماً", type: "asset" },
  { code: "1140", en: "Accrued Revenue", ar: "إيرادات مستحقة", type: "asset", ifrs: "IFRS 15" },
  { code: "1150", en: "VAT Receivable (Input)", ar: "ضريبة القيمة المضافة - مدخلات", type: "asset" },
  { code: "1200", en: "Inventory - Raw Materials", ar: "مخزون - مواد خام", type: "asset", ifrs: "IAS 2" },
  { code: "1201", en: "Inventory - Work in Progress", ar: "مخزون - إنتاج تحت التشغيل", type: "asset", ifrs: "IAS 2" },
  { code: "1202", en: "Inventory - Finished Goods", ar: "مخزون - بضاعة تامة", type: "asset", ifrs: "IAS 2" },
  { code: "1203", en: "Inventory - Trading Goods", ar: "مخزون - بضاعة للبيع", type: "asset", ifrs: "IAS 2" },
  { code: "1210", en: "Goods in Transit", ar: "بضاعة في الطريق", type: "asset", ifrs: "IAS 2" },
  { code: "1500", en: "Property, Plant & Equipment", ar: "الممتلكات والمنشآت والمعدات", type: "asset", ifrs: "IAS 16" },
  { code: "1501", en: "Accumulated Depreciation - PPE", ar: "مجمع إهلاك - الممتلكات", type: "asset", ifrs: "IAS 16" },
  { code: "1510", en: "Furniture & Fixtures", ar: "أثاث ومهمات", type: "asset", ifrs: "IAS 16" },
  { code: "1511", en: "Accumulated Depreciation - Furniture", ar: "مجمع إهلاك - أثاث", type: "asset", ifrs: "IAS 16" },
  { code: "1520", en: "Vehicles", ar: "سيارات ووسائل نقل", type: "asset", ifrs: "IAS 16" },
  { code: "1521", en: "Accumulated Depreciation - Vehicles", ar: "مجمع إهلاك - سيارات", type: "asset", ifrs: "IAS 16" },
  { code: "1530", en: "Computer Equipment", ar: "معدات الحاسب الآلي", type: "asset", ifrs: "IAS 16" },
  { code: "1531", en: "Accumulated Depreciation - Computers", ar: "مجمع إهلاك - حاسب", type: "asset", ifrs: "IAS 16" },
  { code: "1540", en: "Capital Work in Progress", ar: "أصول ثابتة تحت الإنشاء", type: "asset", ifrs: "IAS 16" },
  { code: "1600", en: "Right-of-Use Assets", ar: "أصول حق الاستخدام", type: "asset", ifrs: "IFRS 16" },
  { code: "1601", en: "Accumulated Depreciation - ROU", ar: "مجمع إهلاك - حق استخدام", type: "asset", ifrs: "IFRS 16" },
  { code: "1610", en: "Intangible Assets", ar: "الأصول غير الملموسة", type: "asset", ifrs: "IAS 38" },
  { code: "1611", en: "Accumulated Amortization", ar: "مجمع الإطفاء", type: "asset", ifrs: "IAS 38" },
  { code: "1620", en: "Goodwill", ar: "الشهرة التجارية", type: "asset", ifrs: "IFRS 3" },
  { code: "1700", en: "Long-term Investments", ar: "استثمارات طويلة الأجل", type: "asset", ifrs: "IFRS 9" },
  { code: "1710", en: "Investment in Associates", ar: "استثمار في شركات زميلة", type: "asset", ifrs: "IAS 28" },
  // ===== LIABILITIES (2000-2999) =====
  { code: "2010", en: "Accounts Payable", ar: "الذمم الدائنة - موردون", type: "liability", ifrs: "IFRS 9" },
  { code: "2011", en: "Notes Payable", ar: "أوراق الدفع", type: "liability", ifrs: "IFRS 9" },
  { code: "2020", en: "Accrued Expenses", ar: "مصروفات مستحقة", type: "liability" },
  { code: "2030", en: "Advance Payments from Customers", ar: "دفعات مقدمة من العملاء", type: "liability", ifrs: "IFRS 15" },
  { code: "2040", en: "Deferred Revenue", ar: "الإيرادات المؤجلة", type: "liability", ifrs: "IFRS 15" },
  { code: "2050", en: "VAT Payable (Output)", ar: "ضريبة القيمة المضافة - مخرجات", type: "liability" },
  { code: "2051", en: "VAT Payable - Net", ar: "ضريبة القيمة المضافة - صافي", type: "liability" },
  { code: "2060", en: "Withholding Tax Payable", ar: "ضريبة الاستقطاع المستحقة", type: "liability" },
  { code: "2070", en: "Salaries Payable", ar: "رواتب مستحقة الدفع", type: "liability", ifrs: "IAS 19" },
  { code: "2071", en: "Social Insurance Payable", ar: "تأمينات اجتماعية مستحقة", type: "liability", ifrs: "IAS 19" },
  { code: "2080", en: "Dividends Payable", ar: "أرباح مستحقة للمساهمين", type: "liability" },
  { code: "2090", en: "Current Portion of Long-term Debt", ar: "الجزء الجاري من الديون طويلة الأجل", type: "liability", ifrs: "IFRS 9" },
  { code: "2100", en: "Short-term Bank Loans", ar: "قروض بنكية قصيرة الأجل", type: "liability", ifrs: "IFRS 9" },
  { code: "2200", en: "Long-term Bank Loans", ar: "قروض بنكية طويلة الأجل", type: "liability", ifrs: "IFRS 9" },
  { code: "2210", en: "Lease Liability - Current", ar: "التزام الإيجار - جاري", type: "liability", ifrs: "IFRS 16" },
  { code: "2211", en: "Lease Liability - Non-current", ar: "التزام الإيجار - غير جاري", type: "liability", ifrs: "IFRS 16" },
  { code: "2220", en: "Bonds Payable", ar: "سندات مستحقة الدفع", type: "liability", ifrs: "IFRS 9" },
  { code: "2300", en: "End of Service Benefits", ar: "مكافأة نهاية الخدمة", type: "liability", ifrs: "IAS 19" },
  { code: "2310", en: "Provision for Warranty", ar: "مخصص الضمان", type: "liability", ifrs: "IAS 37" },
  { code: "2320", en: "Provision for Legal Claims", ar: "مخصص المطالبات القانونية", type: "liability", ifrs: "IAS 37" },
  // ===== EQUITY (3000-3999) =====
  { code: "3010", en: "Share Capital", ar: "رأس المال المدفوع", type: "equity", ifrs: "IAS 1" },
  { code: "3011", en: "Share Premium", ar: "علاوة الإصدار", type: "equity", ifrs: "IAS 1" },
  { code: "3020", en: "Retained Earnings", ar: "الأرباح المحتجزة", type: "equity", ifrs: "IAS 1" },
  { code: "3021", en: "Accumulated Losses", ar: "الخسائر المتراكمة", type: "equity", ifrs: "IAS 1" },
  { code: "3030", en: "Legal Reserve", ar: "الاحتياطي القانوني", type: "equity" },
  { code: "3031", en: "General Reserve", ar: "الاحتياطي العام", type: "equity" },
  { code: "3040", en: "Revaluation Surplus", ar: "فائض إعادة التقييم", type: "equity", ifrs: "IAS 16" },
  { code: "3050", en: "Treasury Stock", ar: "الأسهم الخزينة", type: "equity", ifrs: "IAS 32" },
  { code: "3060", en: "Non-controlling Interest", ar: "حصص غير مسيطرة", type: "equity", ifrs: "IFRS 10" },
  // ===== REVENUE (4000-4999) =====
  { code: "4010", en: "Sales Revenue - Products", ar: "إيرادات المبيعات - منتجات", type: "revenue", ifrs: "IFRS 15" },
  { code: "4011", en: "Sales Revenue - Services", ar: "إيرادات المبيعات - خدمات", type: "revenue", ifrs: "IFRS 15" },
  { code: "4012", en: "Sales Returns & Allowances", ar: "مردودات ومسموحات المبيعات", type: "revenue", ifrs: "IFRS 15" },
  { code: "4013", en: "Sales Discounts", ar: "خصم المبيعات", type: "revenue", ifrs: "IFRS 15" },
  { code: "4020", en: "Rental Income", ar: "إيرادات الإيجار", type: "revenue", ifrs: "IFRS 16" },
  { code: "4021", en: "Contract Revenue (POC)", ar: "إيرادات العقود - نسبة الإنجاز", type: "revenue", ifrs: "IFRS 15" },
  { code: "4030", en: "Interest Income", ar: "إيرادات الفوائد", type: "revenue", ifrs: "IFRS 9" },
  { code: "4031", en: "Dividend Income", ar: "إيرادات الأرباح", type: "revenue", ifrs: "IFRS 9" },
  { code: "4040", en: "Foreign Exchange Gain", ar: "أرباح فروق العملة", type: "revenue", ifrs: "IAS 21" },
  { code: "4050", en: "Gain on Disposal of Assets", ar: "أرباح بيع الأصول", type: "revenue", ifrs: "IAS 16" },
  { code: "4060", en: "Other Income", ar: "إيرادات أخرى", type: "revenue" },
  // ===== COST OF SALES (5000-5999) =====
  { code: "5010", en: "Cost of Goods Sold", ar: "تكلفة البضاعة المباعة", type: "expense", ifrs: "IAS 2" },
  { code: "5011", en: "Direct Materials", ar: "مواد خام مباشرة", type: "expense", ifrs: "IAS 2" },
  { code: "5012", en: "Direct Labor", ar: "أجور مباشرة", type: "expense" },
  { code: "5013", en: "Manufacturing Overhead", ar: "مصاريف تصنيع غير مباشرة", type: "expense" },
  { code: "5020", en: "Purchases", ar: "المشتريات", type: "expense" },
  { code: "5021", en: "Purchase Returns", ar: "مردودات المشتريات", type: "expense" },
  { code: "5022", en: "Purchase Discounts", ar: "خصم المشتريات", type: "expense" },
  { code: "5023", en: "Freight Inward", ar: "مصاريف الشحن الداخلي", type: "expense" },
  // ===== OPERATING EXPENSES (6000-6999) =====
  { code: "6010", en: "Salaries & Wages", ar: "الرواتب والأجور", type: "expense", ifrs: "IAS 19" },
  { code: "6011", en: "Overtime", ar: "بدل إضافي", type: "expense", ifrs: "IAS 19" },
  { code: "6012", en: "Bonuses", ar: "مكافآت", type: "expense", ifrs: "IAS 19" },
  { code: "6013", en: "Social Insurance - Employer", ar: "تأمينات اجتماعية - صاحب العمل", type: "expense", ifrs: "IAS 19" },
  { code: "6014", en: "End of Service Benefit Expense", ar: "مصروف مكافأة نهاية الخدمة", type: "expense", ifrs: "IAS 19" },
  { code: "6020", en: "Rent Expense", ar: "مصروف الإيجار", type: "expense", ifrs: "IFRS 16" },
  { code: "6021", en: "Lease Depreciation - ROU", ar: "إهلاك حق الاستخدام", type: "expense", ifrs: "IFRS 16" },
  { code: "6030", en: "Depreciation Expense", ar: "مصروف الإهلاك", type: "expense", ifrs: "IAS 16" },
  { code: "6031", en: "Amortization Expense", ar: "مصروف الإطفاء", type: "expense", ifrs: "IAS 38" },
  { code: "6040", en: "Utilities", ar: "مصروف المرافق", type: "expense" },
  { code: "6050", en: "Office Supplies", ar: "مستلزمات مكتبية", type: "expense" },
  { code: "6060", en: "Travel & Transportation", ar: "سفر ومواصلات", type: "expense" },
  { code: "6061", en: "Vehicle Running Costs", ar: "تشغيل السيارات", type: "expense" },
  { code: "6070", en: "Marketing & Advertising", ar: "تسويق وإعلانات", type: "expense" },
  { code: "6080", en: "Professional Fees", ar: "أتعاب مهنية", type: "expense" },
  { code: "6090", en: "Bank Charges", ar: "عمولات بنكية", type: "expense" },
  { code: "6091", en: "Interest Expense", ar: "مصروف الفوائد", type: "expense", ifrs: "IFRS 9" },
  { code: "6092", en: "Lease Interest Expense", ar: "فوائد التزام الإيجار", type: "expense", ifrs: "IFRS 16" },
  { code: "6100", en: "Insurance Expense", ar: "مصروف التأمين", type: "expense", ifrs: "IFRS 17" },
  { code: "6110", en: "Repairs & Maintenance", ar: "إصلاح وصيانة", type: "expense" },
  { code: "6120", en: "Bad Debt Expense", ar: "مصروف الديون المعدومة", type: "expense", ifrs: "IFRS 9" },
  { code: "6121", en: "Impairment Loss", ar: "خسائر الانخفاض في القيمة", type: "expense", ifrs: "IAS 36" },
  { code: "6130", en: "Foreign Exchange Loss", ar: "خسائر فروق العملة", type: "expense", ifrs: "IAS 21" },
  { code: "6140", en: "Loss on Disposal of Assets", ar: "خسائر بيع الأصول", type: "expense", ifrs: "IAS 16" },
  { code: "6150", en: "Tax Expense", ar: "مصروف الضريبة", type: "expense", ifrs: "IAS 12" },
  { code: "6160", en: "Zakat Expense", ar: "مصروف الزكاة", type: "expense" },
  { code: "6200", en: "Other Expenses", ar: "مصروفات أخرى", type: "expense" },
];

export const seedChartOfAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { count, error: countError } = await supabase
      .from("erp_accounts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);
    if (countError) throw new Error(countError.message);
    if ((count ?? 0) > 0) return { seeded: false, count };
    const rows = DEFAULT_COA.map((a) => ({
      user_id: userId,
      code: a.code,
      name_en: a.en,
      name_ar: a.ar,
      type: a.type,
      ifrs_reference: a.ifrs ?? null,
      ipsas_reference: a.ipsas ?? null,
    }));
    const { error } = await supabase.from("erp_accounts").insert(rows);
    if (error) throw new Error(error.message);
    return { seeded: true, count: rows.length };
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
    // Exact server-side aggregation of posted entries only (db/proposed/0018); no row cap, no float sums.
    const { buildTrialBalance } = await import("@/lib/ledger");
    const { data, error } = await (context.supabase as unknown as {
      rpc: (fn: string, p?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
    }).rpc("erp_trial_balance", {});
    if (error) throw new Error(error.message);
    const tb = buildTrialBalance((data ?? []) as import("@/lib/ledger").AccountTotals[]);
    const rows = tb.rows.map((r) => ({
      id: r.account_id, code: r.code, name_en: r.name_en, name_ar: r.name_ar, type: r.type,
      debit: r.debitCents / 100, credit: r.creditCents / 100,
      balance: (r.debitCents - r.creditCents) / 100,
    }));
    return { rows, balanced: tb.balanced };
  });

/** Idempotent posting endpoint that wraps erp_post_journal_entry_idempotent RPC. */
export const postJournalEntryIdempotent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: unknown) => {
      const schema = z.object({
        idempotency_key: z.string().min(1).max(500),
        entry_date: z.string(),
        description: z.string().min(1),
        lines: z.array(
          z.object({
            account_id: z.string().uuid(),
            debit: z.number().min(0),
            credit: z.number().min(0),
            line_description: z.string().nullable().optional(),
          }),
        ),
      });
      return schema.parse(input);
    },
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await requireOwnedAccounts(supabase, userId, data.lines.map((l) => l.account_id));
    const { data: rows, error } = await (supabase as unknown as {
      rpc: (fn: string, p: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
    }).rpc("erp_post_journal_entry_idempotent", {
      p_key: data.idempotency_key,
      p_entry_date: data.entry_date,
      p_description: data.description,
      p_lines: data.lines.map((l) => ({
        account_id: l.account_id,
        debit: l.debit,
        credit: l.credit,
        line_description: l.line_description ?? null,
      })),
    });
    const entry = (rows as Array<{ id: string; entry_no: number; was_duplicate: boolean }> | null)?.[0];
    if (error || !entry) throw new Error(error?.message ?? "Could not post entry");
    if (!entry.was_duplicate) {
      const { awardPoints } = await import("@/lib/points.server");
      await awardPoints(userId, 10, "Posted balanced journal entry");
    }
    return { id: entry.id, entry_no: entry.entry_no, was_duplicate: entry.was_duplicate };
  });

/** AR/AP aging report: groups outstanding receivable/payable balances by age bucket. */
export const getAgingReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    const schema = z.object({ kind: z.enum(["receivable", "payable"]), as_of: z.string().optional() });
    return schema.parse(input);
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const accountCode = data.kind === "receivable" ? "1100" : "2010";
    const asOf = data.as_of ?? new Date().toISOString().slice(0, 10);

    const { data: entries, error } = await (supabase as unknown as {
      rpc: (fn: string, p?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
    }).rpc("erp_trial_balance", {});
    if (error) throw new Error(error.message);

    const { data: lines, error: lineErr } = await supabase
      .from("erp_journal_lines")
      .select("debit, credit, erp_journal_entries!inner(entry_date, status, user_id)")
      .eq("erp_journal_entries.user_id", userId)
      .eq("erp_journal_entries.status", "posted")
      .eq("account_id", (() => {
        const accs = (entries as Array<{ account_id: string; code: string }>) ?? [];
        return accs.find((a) => a.code === accountCode)?.account_id ?? "00000000-0000-0000-0000-000000000000";
      })());

    if (lineErr) throw new Error(lineErr.message);

    const buckets = { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 };
    const asOfDate = new Date(asOf);
    for (const l of (lines ?? []) as Array<{ debit: number; credit: number; erp_journal_entries: { entry_date: string } }>) {
      const entryDate = new Date(l.erp_journal_entries.entry_date);
      const days = Math.floor((asOfDate.getTime() - entryDate.getTime()) / 86400000);
      const amount = data.kind === "receivable" ? l.debit - l.credit : l.credit - l.debit;
      if (days <= 30) buckets.current += amount;
      else if (days <= 60) buckets.days30 += amount;
      else if (days <= 90) buckets.days60 += amount;
      else if (days <= 120) buckets.days90 += amount;
      else buckets.over90 += amount;
    }
    return { kind: data.kind, as_of: asOf, buckets, total: Object.values(buckets).reduce((a, b) => a + b, 0) };
  });

/** Bank reconciliation: compares book balance to statement balance and lists unmatched items. */
export const getBankReconciliation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    const schema = z.object({
      bank_account_code: z.string().default("1020"),
      statement_balance: z.number(),
      as_of: z.string(),
    });
    return schema.parse(input);
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: accs } = await supabase
      .from("erp_accounts")
      .select("id")
      .eq("user_id", userId)
      .eq("code", data.bank_account_code)
      .limit(1);
    const accountId = (accs as Array<{ id: string }> | null)?.[0]?.id;
    if (!accountId) throw new Error(`Bank account ${data.bank_account_code} not found`);

    const { data: lines, error } = await supabase
      .from("erp_journal_lines")
      .select("id, debit, credit, line_description, erp_journal_entries!inner(entry_date, entry_no, status, user_id)")
      .eq("erp_journal_entries.user_id", userId)
      .eq("erp_journal_entries.status", "posted")
      .eq("account_id", accountId)
      .lte("erp_journal_entries.entry_date", data.as_of);

    if (error) throw new Error(error.message);
    let bookBalance = 0;
    const items = ((lines ?? []) as Array<{
      id: string; debit: number; credit: number; line_description: string | null;
      erp_journal_entries: { entry_date: string; entry_no: number };
    }>).map((l) => {
      const amount = l.debit - l.credit;
      bookBalance += amount;
      return { line_id: l.id, entry_no: l.erp_journal_entries.entry_no, date: l.erp_journal_entries.entry_date, amount, description: l.line_description };
    });
    const difference = Math.round((bookBalance - data.statement_balance) * 100) / 100;
    return {
      bank_account: data.bank_account_code,
      as_of: data.as_of,
      book_balance: Math.round(bookBalance * 100) / 100,
      statement_balance: data.statement_balance,
      difference,
      reconciled: difference === 0,
      items,
    };
  });

/** IFRS statements (profit or loss, financial position) from the exact trial balance. */
export const getFinancialStatements = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { buildStatements, buildTrialBalance } = await import("@/lib/ledger");
    const { data, error } = await (context.supabase as unknown as {
      rpc: (fn: string, p?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
    }).rpc("erp_trial_balance", {});
    if (error) throw new Error(error.message);
    const tb = buildTrialBalance((data ?? []) as import("@/lib/ledger").AccountTotals[]);
    const st = buildStatements(tb.rows);
    const pick = (t: "asset" | "liability" | "equity" | "revenue" | "expense") =>
      st.byType[t].map((r) => ({ id: r.account_id, code: r.code, name_en: r.name_en, name_ar: r.name_ar, balance: r.balanceCents / 100 }));
    return {
      balanced: tb.balanced,
      assets: pick("asset"), liabilities: pick("liability"), equity: pick("equity"),
      revenue: pick("revenue"), expenses: pick("expense"),
      netIncome: st.incomeStatement.netIncomeCents / 100,
      differenceCents: st.balanceSheet.differenceCents,
    };
  });
