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

/** Procure-to-pay training cycle. Fictional case, one currency unit, nothing is posted anywhere. */
export type P2pStage = {
  id: string;
  titleAr: string;
  titleEn: string;
  scenarioAr: string;
  scenarioEn: string;
  questionAr: string;
  questionEn: string;
  options: { id: string; ar: string; en: string }[];
  answer: string;
  explainAr: string;
  explainEn: string;
};

export const P2P_CASE = {
  units: 20,
  unitPrice: 1500,
  vatRate: 0.15,
  get net() { return this.units * this.unitPrice; },
  get vat() { return Math.round(this.net * this.vatRate); },
  get gross() { return this.net + this.vat; },
};

export const P2P_STAGES: P2pStage[] = [
  {
    id: "requisition",
    titleAr: "طلب الشراء", titleEn: "Purchase requisition",
    scenarioAr: "قسم تقنية المعلومات يحتاج 20 جهاز حاسب محمول بسعر تقديري 1,500 للجهاز.",
    scenarioEn: "The IT department needs 20 laptops at an estimated 1,500 each.",
    questionAr: "ما المستند الذي يبدأ دورة الشراء داخل الشركة؟",
    questionEn: "Which document starts the purchasing cycle inside the company?",
    options: [
      { id: "pr", ar: "طلب شراء داخلي من القسم الطالب", en: "Internal purchase requisition from the requesting department" },
      { id: "po", ar: "أمر شراء مرسل للمورد مباشرة", en: "Purchase order sent straight to the vendor" },
      { id: "inv", ar: "فاتورة مورد", en: "Vendor invoice" },
      { id: "pay", ar: "سند صرف بنكي", en: "Bank payment voucher" },
    ],
    answer: "pr",
    explainAr: "تبدأ الدورة بطلب شراء داخلي يوثق الحاجة ويمر على الاعتماد قبل أي التزام خارجي.",
    explainEn: "The cycle starts with an internal requisition that documents the need and goes through approval before any external commitment.",
  },
  {
    id: "po",
    titleAr: "أمر الشراء", titleEn: "Purchase order",
    scenarioAr: "اعتُمد الطلب واختير المورد. الإجمالي قبل الضريبة: 20 × 1,500 = 30,000.",
    scenarioEn: "The requisition is approved and a vendor selected. Net total: 20 × 1,500 = 30,000.",
    questionAr: "ما المستند الذي ترسله المشتريات للمورد ليصبح التزامًا تعاقديًا؟",
    questionEn: "Which document does procurement send the vendor to create a contractual commitment?",
    options: [
      { id: "po", ar: "أمر شراء يحدد الأصناف والكميات والأسعار", en: "Purchase order stating items, quantities and prices" },
      { id: "grn", ar: "محضر استلام بضاعة", en: "Goods receipt note" },
      { id: "quote", ar: "طلب عرض سعر جديد", en: "A new request for quotation" },
      { id: "jv", ar: "قيد يومية", en: "Journal voucher" },
    ],
    answer: "po",
    explainAr: "أمر الشراء هو الالتزام التعاقدي؛ لا قيد محاسبيًا هنا لأنه لم يتم استلام ولا فاتورة بعد.",
    explainEn: "The purchase order is the contractual commitment; no journal entry yet because nothing was received or invoiced.",
  },
  {
    id: "receipt",
    titleAr: "استلام البضاعة", titleEn: "Goods receipt",
    scenarioAr: "وصلت الشحنة إلى المخزن وتم فحصها: 20 جهازًا سليمًا مطابقة لأمر الشراء.",
    scenarioEn: "The shipment arrived at the warehouse and was inspected: 20 good units matching the purchase order.",
    questionAr: "ما المستند الذي يثبت الاستلام وما مرجع المطابقة؟",
    questionEn: "Which document evidences receipt, and what is it matched against?",
    options: [
      { id: "grn", ar: "محضر استلام يُطابق مع أمر الشراء (الكمية 20)", en: "Goods receipt note matched to the purchase order (quantity 20)" },
      { id: "inv", ar: "فاتورة المورد وحدها تكفي", en: "The vendor invoice alone is enough" },
      { id: "pay", ar: "سند الصرف", en: "The payment voucher" },
      { id: "none", ar: "لا حاجة لتوثيق الاستلام", en: "No receipt documentation needed" },
    ],
    answer: "grn",
    explainAr: "محضر الاستلام يوثق الكمية والحالة الفعلية ويُطابق مع أمر الشراء قبل قبول أي فاتورة.",
    explainEn: "The receipt note documents actual quantity and condition and is matched to the purchase order before any invoice is accepted.",
  },
  {
    id: "invoice",
    titleAr: "الفاتورة والمطابقة الثلاثية", titleEn: "Invoice & three-way match",
    scenarioAr: "وصلت فاتورة المورد: 30,000 + ضريبة قيمة مضافة 15% (4,500) = 34,500.",
    scenarioEn: "The vendor invoice arrived: 30,000 + 15% VAT (4,500) = 34,500.",
    questionAr: "ما الشرط قبل تسجيل الفاتورة، وما الحساب الدائن في القيد؟",
    questionEn: "What is required before recording the invoice, and which account is credited?",
    options: [
      { id: "match_ap", ar: "مطابقة ثلاثية (أمر الشراء + الاستلام + الفاتورة) ثم قيد دائن لحساب الذمم الدائنة - موردون", en: "Three-way match (PO + receipt + invoice), then credit Accounts Payable" },
      { id: "pay_first", ar: "السداد فورًا ثم التسجيل لاحقًا", en: "Pay immediately and record later" },
      { id: "cr_cash", ar: "قيد دائن للنقدية لأن الفاتورة وصلت", en: "Credit Cash because the invoice arrived" },
      { id: "no_match", ar: "التسجيل من الفاتورة وحدها دون مطابقة", en: "Record from the invoice alone without matching" },
    ],
    answer: "match_ap",
    explainAr: "القيد: مدين معدات حاسب 30,000 ومدين ضريبة مدخلات 4,500، دائن ذمم دائنة - موردون 34,500. لا سداد قبل المطابقة.",
    explainEn: "Entry: Dr computer equipment 30,000 and Dr input VAT 4,500, Cr Accounts Payable 34,500. No payment before matching.",
  },
  {
    id: "payment",
    titleAr: "السداد", titleEn: "Payment",
    scenarioAr: "حان موعد السداد حسب شروط المورد، والفاتورة معتمدة بعد المطابقة.",
    scenarioEn: "Payment is due per vendor terms, and the invoice is approved after matching.",
    questionAr: "ما قيد السداد الصحيح من الحساب البنكي؟",
    questionEn: "What is the correct payment entry from the bank account?",
    options: [
      { id: "ap_bank", ar: "مدين ذمم دائنة - موردون 34,500، دائن البنك 34,500", en: "Dr Accounts Payable 34,500, Cr Bank 34,500" },
      { id: "exp_bank", ar: "مدين مصروف مشتريات 34,500، دائن البنك 34,500", en: "Dr Purchases expense 34,500, Cr Bank 34,500" },
      { id: "bank_ap", ar: "مدين البنك 34,500، دائن ذمم دائنة 34,500", en: "Dr Bank 34,500, Cr Accounts Payable 34,500" },
      { id: "no_entry", ar: "لا قيد لأن الفاتورة سُجلت سابقًا", en: "No entry because the invoice was already recorded" },
    ],
    answer: "ap_bank",
    explainAr: "السداد يغلق الذمة الدائنة ويخفض رصيد البنك؛ المصروف/الأصل سُجل عند الفاتورة لا عند السداد.",
    explainEn: "Payment settles the payable and reduces the bank balance; the asset/expense was recognized at invoice, not at payment.",
  },
];

export function scoreP2p(answers: Record<string, string>): number {
  return P2P_STAGES.filter((s) => answers[s.id] === s.answer).length;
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
  "procure-to-pay": {
    ar: "تدريب: دورة الشراء إلى السداد", en: "Practice: Procure-to-pay cycle", article: "procure-to-pay-cycle",
  },
} as const;

export type PracticeSlug = keyof typeof PRACTICE;
