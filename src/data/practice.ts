/** Hands-on practice drills linked from Library articles. Pure data + grading. */

export type BankSide = "add_bank" | "less_bank" | "add_books" | "less_books";

export type BankItem = { id: string; ar: string; en: string; amount: number; answer: BankSide };

export const BANK_DRILL = {
  bankBalance: 52000,
  bookBalance: 49300,
  items: [
    { id: "dit", ar: "إيداع في الطريق لم يظهر في الكشف", en: "Deposit in transit not on the statement", amount: 3000, answer: "add_bank" },
    { id: "chq", ar: "شيك صادر لم يُصرف بعد", en: "Outstanding cheque not yet cleared", amount: 5500, answer: "less_bank" },
    { id: "fee", ar: "عمولة بنكية لم تُسجل في الدفاتر", en: "Bank charge not recorded in the books", amount: 150, answer: "less_books" },
    { id: "col", ar: "تحصيل مباشر من عميل ظهر في الكشف فقط", en: "Direct customer collection shown only on the statement", amount: 350, answer: "add_books" },
  ] as BankItem[],
};

export function adjustedBalances(items: { amount: number; side: BankSide | "" }[], bank: number, books: number) {
  let b = bank;
  let k = books;
  for (const i of items) {
    if (i.side === "add_bank") b += i.amount;
    else if (i.side === "less_bank") b -= i.amount;
    else if (i.side === "add_books") k += i.amount;
    else if (i.side === "less_books") k -= i.amount;
  }
  return { bank: b, books: k, balanced: b === k };
}

export type CloseEntry = { id: string; ar: string; en: string; debit: string; credit: string };

/** Month-end steps in the correct order (shuffled for display). */
export const CLOSE_STEPS = [
  { id: "cutoff", ar: "إيقاف إدخال مستندات الفترة", en: "Cut off document entry for the period" },
  { id: "post", ar: "ترحيل كل فواتير المبيعات والمشتريات", en: "Post all sales and purchase invoices" },
  { id: "recon", ar: "إعداد التسويات البنكية ومطابقة الذمم", en: "Prepare bank reconciliations and match sub-ledgers" },
  { id: "adjust", ar: "تسجيل قيود الاستحقاق والإهلاك", en: "Post accrual and depreciation entries" },
  { id: "tb", ar: "استخراج ميزان المراجعة والتأكد من توازنه", en: "Run the trial balance and confirm it balances" },
  { id: "fs", ar: "إعداد القوائم المالية واعتمادها", en: "Prepare and approve the financial statements" },
  { id: "lock", ar: "إغلاق الفترة في النظام", en: "Lock the period in the system" },
];

export const CLOSE_ACCOUNTS = [
  { id: "exp", ar: "المصروف", en: "Expense" },
  { id: "accrued_exp", ar: "مصروفات مستحقة", en: "Accrued expenses" },
  { id: "accrued_rev", ar: "إيرادات مستحقة", en: "Accrued revenue" },
  { id: "rev", ar: "الإيراد", en: "Revenue" },
  { id: "prepaid", ar: "مصروفات مقدمة", en: "Prepaid expenses" },
  { id: "dep_exp", ar: "مصروف الإهلاك", en: "Depreciation expense" },
  { id: "acc_dep", ar: "مجمع الإهلاك", en: "Accumulated depreciation" },
];

export const CLOSE_ENTRIES: CloseEntry[] = [
  { id: "e1", ar: "كهرباء الشهر لم تصل فاتورتها بعد", en: "This month's electricity, invoice not yet received", debit: "exp", credit: "accrued_exp" },
  { id: "e2", ar: "خدمة قُدمت للعميل ولم تُصدر فاتورتها", en: "Service delivered to a customer but not yet invoiced", debit: "accrued_rev", credit: "rev" },
  { id: "e3", ar: "استهلاك شهر من إيجار مدفوع مقدمًا", en: "One month of prepaid rent used up", debit: "exp", credit: "prepaid" },
  { id: "e4", ar: "إهلاك الأصول الثابتة للشهر", en: "Monthly depreciation of fixed assets", debit: "dep_exp", credit: "acc_dep" },
];

export function scoreOrder(order: string[]): number {
  return order.filter((id, i) => CLOSE_STEPS[i]?.id === id).length;
}

export function scoreEntries(answers: Record<string, { debit: string; credit: string }>): number {
  return CLOSE_ENTRIES.filter((e) => answers[e.id]?.debit === e.debit && answers[e.id]?.credit === e.credit).length;
}

export const PRACTICE = {
  "general-accountant": {
    ar: "مسار المحاسب العام: من القيد إلى التقرير", en: "General accountant: journal to report", article: "month-end-closing-checklist",
  },
  "bank-reconciliation": {
    ar: "تدريب: التسوية البنكية", en: "Practice: Bank reconciliation", article: "bank-reconciliation-example",
  },
  "month-end-close": {
    ar: "تدريب: إقفال نهاية الشهر", en: "Practice: Month-end close", article: "month-end-closing-checklist",
  },
} as const;

export type PracticeSlug = keyof typeof PRACTICE;
