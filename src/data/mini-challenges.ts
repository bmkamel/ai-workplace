// BMK Mini-Challenges Catalog
// Short, in-journey drills: IFRS MCQs, quick journal entries, interview snippets.
// MCQ + journal entries are graded locally. Interview snippets are graded by AI.
// Country-pack simulation tasks (src/data/country-tasks.ts) are appended as
// MCQs so each country's unique payroll/VAT/EOS/filing rules are playable,
// XP-bearing and persisted — packs feed tasks, not reference pages only.
import { COUNTRY_TASK_MCQS } from "./country-tasks";

export type ChallengeTopic =
  | "IFRS"
  | "IAS"
  | "Bookkeeping"
  | "VAT"
  | "Audit"
  | "FinancialAnalysis"
  | "Behavioral"
  | "Communication";

export type MCQOption = { key: string; ar: string; en: string };

export type MCQChallenge = {
  type: "mcq";
  key: string;
  stage: string;
  topic: ChallengeTopic;
  titleAr: string;
  titleEn: string;
  questionAr: string;
  questionEn: string;
  options: MCQOption[];
  correctKey: string;
  explanationAr: string;
  explanationEn: string;
  xp: number;
};

export type JournalLine = { account: string; debit: number; credit: number };

export type JournalChallenge = {
  type: "journal";
  key: string;
  stage: string;
  topic: ChallengeTopic;
  titleAr: string;
  titleEn: string;
  scenarioAr: string;
  scenarioEn: string;
  accounts: string[]; // suggested account names for the picker
  expected: JournalLine[]; // expected balanced lines (debit/credit)
  hintAr?: string;
  hintEn?: string;
  xp: number;
};

export type InterviewChallenge = {
  type: "interview";
  key: string;
  stage: string;
  topic: ChallengeTopic;
  titleAr: string;
  titleEn: string;
  questionAr: string;
  questionEn: string;
  rubricAr: string[];
  rubricEn: string[];
  xp: number;
};

export type MiniChallenge = MCQChallenge | JournalChallenge | InterviewChallenge;

export const MINI_CHALLENGES: MiniChallenge[] = [
  // ---------------- IFRS / IAS MCQs ----------------
  {
    type: "mcq",
    key: "ifrs15-revenue",
    stage: "training",
    topic: "IFRS",
    titleAr: "IFRS 15 — الاعتراف بالإيراد",
    titleEn: "IFRS 15 — Revenue Recognition",
    questionAr: "متى يتم الاعتراف بالإيراد وفق IFRS 15؟",
    questionEn: "Under IFRS 15, when is revenue recognized?",
    options: [
      { key: "a", ar: "عند استلام النقد", en: "When cash is received" },
      { key: "b", ar: "عند نقل السيطرة على السلعة/الخدمة للعميل", en: "When control of the good/service transfers to the customer" },
      { key: "c", ar: "عند توقيع العقد", en: "When the contract is signed" },
      { key: "d", ar: "في نهاية السنة المالية", en: "At fiscal year-end" },
    ],
    correctKey: "b",
    explanationAr: "IFRS 15 يعتمد نموذج الخطوات الخمس وأساس الاعتراف هو نقل السيطرة وليس النقد.",
    explanationEn: "IFRS 15 uses the 5-step model; recognition is based on transfer of control, not cash.",
    xp: 20,
  },
  {
    type: "mcq",
    key: "ias2-inventory",
    stage: "training",
    topic: "IAS",
    titleAr: "IAS 2 — قياس المخزون",
    titleEn: "IAS 2 — Inventory Measurement",
    questionAr: "كيف يُقاس المخزون وفق IAS 2؟",
    questionEn: "How is inventory measured under IAS 2?",
    options: [
      { key: "a", ar: "بالتكلفة فقط", en: "At cost only" },
      { key: "b", ar: "بالقيمة العادلة", en: "At fair value" },
      { key: "c", ar: "بالأقل من التكلفة وصافي القيمة القابلة للتحقق", en: "Lower of cost and net realizable value" },
      { key: "d", ar: "بسعر البيع", en: "At selling price" },
    ],
    correctKey: "c",
    explanationAr: "IAS 2 يقتضي قياس المخزون بالأقل من التكلفة وصافي القيمة القابلة للتحقق (NRV).",
    explanationEn: "IAS 2 requires measuring inventory at the lower of cost and NRV.",
    xp: 20,
  },
  {
    type: "mcq",
    key: "ifrs16-lease",
    stage: "training",
    topic: "IFRS",
    titleAr: "IFRS 16 — عقود الإيجار",
    titleEn: "IFRS 16 — Leases",
    questionAr: "ما المعالجة المحاسبية لعقد إيجار طويل لدى المستأجر وفق IFRS 16؟",
    questionEn: "How does a lessee account for a long-term lease under IFRS 16?",
    options: [
      { key: "a", ar: "مصروف إيجار شهري فقط", en: "Monthly rent expense only" },
      { key: "b", ar: "أصل حق استخدام والتزام إيجار", en: "Right-of-use asset and lease liability" },
      { key: "c", ar: "أصل ثابت ضمن الممتلكات", en: "Property, plant & equipment" },
      { key: "d", ar: "خارج الميزانية", en: "Off-balance sheet" },
    ],
    correctKey: "b",
    explanationAr: "IFRS 16 ألغى تصنيف عقود الإيجار التشغيلي لدى المستأجر؛ يُعترف بأصل حق الاستخدام والتزام مقابل.",
    explanationEn: "IFRS 16 removed operating-lease treatment for lessees; recognize a right-of-use asset and a matching liability.",
    xp: 25,
  },
  {
    type: "mcq",
    key: "vat-input",
    stage: "training",
    topic: "VAT",
    titleAr: "ضريبة القيمة المضافة — المدخلات",
    titleEn: "VAT — Input Tax",
    questionAr: "متى يحق خصم ضريبة المدخلات؟",
    questionEn: "When can input VAT be deducted?",
    options: [
      { key: "a", ar: "دائماً عند الشراء", en: "Always on purchase" },
      { key: "b", ar: "عند وجود فاتورة ضريبية صحيحة ومشتريات لأغراض النشاط الخاضع", en: "With a valid tax invoice for purchases used in taxable activity" },
      { key: "c", ar: "بعد سداد المورّد فقط", en: "Only after paying the supplier" },
      { key: "d", ar: "في نهاية العام فقط", en: "Only at year-end" },
    ],
    correctKey: "b",
    explanationAr: "يشترط لخصم ضريبة المدخلات وجود فاتورة ضريبية صحيحة وارتباط الشراء بنشاط خاضع.",
    explanationEn: "Input VAT deduction requires a valid tax invoice and a link to taxable activity.",
    xp: 15,
  },

  // ---------------- Journal Entry challenges ----------------
  {
    type: "journal",
    key: "je-cash-sale",
    stage: "workspace",
    topic: "Bookkeeping",
    titleAr: "قيد: بيع نقدي ١٠٠٠",
    titleEn: "JE: Cash Sale of 1,000",
    scenarioAr: "بِيعت بضاعة بمبلغ ١٠٠٠ نقداً (تجاهل تكلفة البضاعة). سجّل القيد.",
    scenarioEn: "Sold goods for 1,000 cash (ignore COGS). Record the entry.",
    accounts: ["Cash", "Sales Revenue", "Accounts Receivable", "Bank"],
    expected: [
      { account: "Cash", debit: 1000, credit: 0 },
      { account: "Sales Revenue", debit: 0, credit: 1000 },
    ],
    hintAr: "النقد أصل يزيد بالمدين، والإيراد يزيد بالدائن.",
    hintEn: "Cash is an asset (debit increases), revenue increases on the credit side.",
    xp: 25,
  },
  {
    type: "journal",
    key: "je-purchase-credit",
    stage: "workspace",
    topic: "Bookkeeping",
    titleAr: "قيد: شراء بضاعة بالأجل ٥٠٠",
    titleEn: "JE: Purchase Inventory on Credit 500",
    scenarioAr: "تم شراء بضاعة بمبلغ ٥٠٠ على الحساب من مورّد. (نظام المخزون الدوري).",
    scenarioEn: "Purchased inventory for 500 on account (perpetual inventory).",
    accounts: ["Inventory", "Accounts Payable", "Cash", "Purchases"],
    expected: [
      { account: "Inventory", debit: 500, credit: 0 },
      { account: "Accounts Payable", debit: 0, credit: 500 },
    ],
    xp: 25,
  },
  {
    type: "journal",
    key: "je-depreciation",
    stage: "workspace",
    topic: "Bookkeeping",
    titleAr: "قيد: استهلاك شهري ٢٠٠",
    titleEn: "JE: Monthly Depreciation 200",
    scenarioAr: "تسجيل استهلاك شهري لمعدات بمبلغ ٢٠٠.",
    scenarioEn: "Record monthly equipment depreciation of 200.",
    accounts: ["Depreciation Expense", "Accumulated Depreciation", "Equipment", "Cash"],
    expected: [
      { account: "Depreciation Expense", debit: 200, credit: 0 },
      { account: "Accumulated Depreciation", debit: 0, credit: 200 },
    ],
    hintAr: "الاستهلاك مصروف (مدين) والمقابل مجمع الاستهلاك (دائن — حساب مقابل للأصل).",
    hintEn: "Depreciation expense debits; accumulated depreciation credits (contra-asset).",
    xp: 30,
  },

  // ---------------- AI-graded interview snippets ----------------
  {
    type: "interview",
    key: "intv-tell-me-about-yourself",
    stage: "interview",
    topic: "Behavioral",
    titleAr: "حدّثني عن نفسك",
    titleEn: "Tell Me About Yourself",
    questionAr: "اشرح خلفيتك المهنية وأهدافك في 4-6 أسطر.",
    questionEn: "Describe your professional background and goals in 4-6 lines.",
    rubricAr: [
      "وضوح الهيكل (حاضر/ماضي/مستقبل)",
      "ربط الخبرات بالوظيفة المستهدفة",
      "احترافية اللغة وغياب الحشو",
    ],
    rubricEn: [
      "Clear structure (present/past/future)",
      "Links experience to target role",
      "Professional tone, no filler",
    ],
    xp: 40,
  },
  {
    type: "interview",
    key: "intv-weakness",
    stage: "interview",
    topic: "Behavioral",
    titleAr: "أكبر نقاط ضعفك",
    titleEn: "Biggest Weakness",
    questionAr: "ما أكبر نقاط ضعفك مهنياً وكيف تعمل عليها؟",
    questionEn: "What is your biggest professional weakness and how are you working on it?",
    rubricAr: ["صدق وواقعية", "خطة تحسين ملموسة", "لا تذكر ضعفاً جوهرياً للوظيفة"],
    rubricEn: ["Honest and realistic", "Concrete improvement plan", "Avoid weaknesses critical to the role"],
    xp: 30,
  },
  {
    type: "interview",
    key: "intv-going-concern",
    stage: "interview",
    topic: "Audit",
    titleAr: "اختبار مبدأ الاستمرارية",
    titleEn: "Going Concern Assessment",
    questionAr: "كيف تقيّم مبدأ الاستمرارية لعميل تدقيق يعاني من خسائر متتالية؟",
    questionEn: "How would you assess going concern for an audit client with consecutive losses?",
    rubricAr: [
      "ذكر مؤشرات الاستمرارية المالية وغير المالية",
      "خطة الإدارة وتقييم معقوليتها",
      "أثرها على تقرير المراجع",
    ],
    rubricEn: [
      "Names financial & non-financial indicators",
      "Evaluates management plan reasonability",
      "Impact on the auditor's report",
    ],
    xp: 50,
  },
  // Country-specific simulation tasks for all 18 packs (generated from
  // each pack's simulation profile + local parameters).
  ...COUNTRY_TASK_MCQS,
];

export function getChallenge(key: string): MiniChallenge | undefined {
  return MINI_CHALLENGES.find((c) => c.key === key);
}

export function challengesForStage(stage: string): MiniChallenge[] {
  return MINI_CHALLENGES.filter((c) => c.stage === stage);
}
