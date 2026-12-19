/**
 * Task-first MVP unit (owner-approved 2026-12-19, "المهمة أولاً، والقراءة
 * داخل المهمة"): one complete learning loop — inbox task → ERP journal +
 * Excel execution → deterministic correction with error diagnosis →
 * Socratic hint ladder → FSRS review scheduling → unaided transfer case →
 * explanation → competency evidence.
 *
 * Unit chosen from the interactive-learning review's recommended first
 * slice: a supplier invoice with VAT, reconciliation and approval in one
 * country. Country: UAE — equal-focus Arab pack, a single standard VAT
 * rate (5%, Federal Tax Authority) keeps the deterministic grader exact
 * while the skill (recoverable input VAT, gross payable, three-way match,
 * separation of duties) transfers to Egypt/Saudi variants later.
 * SME sign-off for country rules remains PENDING platform-wide; the rate
 * and source are stated in the unit and must be re-verified at SME review.
 *
 * All grading here is deterministic and reproducible from the public case
 * inputs. No expected answer is secret: the learner is given the invoice;
 * producing the correct journal, formula and approval decision is the task.
 */

export type Bilingual = { ar: string; en: string };

export const TASK_FIRST_UNIT_ID = "uae-supplier-vat-v1";
export const TASK_FIRST_SKILLS = [
  "ap.supplier-invoice-posting",
  "vat.input-recoverable-uae",
  "excel.vat-formula",
  "controls.three-way-match-sod",
] as const;

export type TaskStage = "guided" | "transfer" | "review";

export interface InvoiceCase {
  stage: TaskStage;
  supplier: Bilingual;
  invoiceRef: string;
  /** Net amount before VAT, AED. */
  net: number;
  vatRatePercent: number;
  goods: Bilingual;
  /** Three-way match facts shown in the inbox. */
  matchNote: Bilingual;
}

export const TASK_FIRST_CASES: Record<TaskStage, InvoiceCase> = {
  guided: {
    stage: "guided",
    supplier: { ar: "شركة الخليج لتجهيزات المكاتب", en: "Gulf Office Supplies LLC" },
    invoiceRef: "INV-2026-1042",
    net: 20000,
    vatRatePercent: 5,
    goods: { ar: "مخزون قرطاسية ومستلزمات مكتبية", en: "Stationery and office-supplies inventory" },
    matchNote: {
      ar: "أمر الشراء وإشعار استلام البضاعة والفاتورة متطابقة في الصنف والكمية والسعر.",
      en: "Purchase order, goods-received note and invoice agree on item, quantity and price.",
    },
  },
  transfer: {
    stage: "transfer",
    supplier: { ar: "مؤسسة النور لمواد التغليف", en: "Al Noor Packaging Materials" },
    invoiceRef: "INV-2026-2217",
    net: 37500,
    vatRatePercent: 5,
    goods: { ar: "مخزون مواد تغليف", en: "Packaging-materials inventory" },
    matchNote: {
      ar: "أمر الشراء وإشعار استلام البضاعة والفاتورة متطابقة في الصنف والكمية والسعر.",
      en: "Purchase order, goods-received note and invoice agree on item, quantity and price.",
    },
  },
  review: {
    stage: "review",
    supplier: { ar: "شركة الواحة للطباعة", en: "Al Wahda Printing Co." },
    invoiceRef: "INV-2026-3091",
    net: 12800,
    vatRatePercent: 5,
    goods: { ar: "مخزون مواد طباعة", en: "Printing-materials inventory" },
    matchNote: {
      ar: "أمر الشراء وإشعار استلام البضاعة والفاتورة متطابقة في الصنف والكمية والسعر.",
      en: "Purchase order, goods-received note and invoice agree on item, quantity and price.",
    },
  },
};

export interface AccountOption {
  code: string;
  label: Bilingual;
}

export const TASK_FIRST_ACCOUNTS: AccountOption[] = [
  { code: "1200", label: { ar: "المخزون", en: "Inventory" } },
  { code: "1150", label: { ar: "ضريبة المدخلات القابلة للاسترداد", en: "Recoverable input VAT" } },
  { code: "2010", label: { ar: "الدائنون التجاريون", en: "Accounts payable" } },
  { code: "2050", label: { ar: "ضريبة المخرجات المستحقة", en: "Output VAT payable" } },
  { code: "4000", label: { ar: "إيرادات المبيعات", en: "Sales revenue" } },
  { code: "6100", label: { ar: "مصروفات تشغيلية", en: "Operating expenses" } },
  { code: "1010", label: { ar: "النقدية بالبنك", en: "Cash at bank" } },
];

export type ApprovalDecision = "route_to_manager" | "approve_own_payment" | "reject_invoice";

export interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}

export interface TaskSubmission {
  lines: JournalLine[];
  /** Excel grid cells as entered by the learner (formula or value). */
  sheet: Record<string, string>;
  approval: ApprovalDecision;
}

export type DiagnosisCode =
  | "VAT_OMITTED"
  | "VAT_EXPENSED"
  | "OUTPUT_VAT_USED"
  | "AP_NET_ONLY"
  | "INVENTORY_GROSS"
  | "UNBALANCED"
  | "EXCEL_FORMULA_MISSING"
  | "EXCEL_VALUE_WRONG"
  | "APPROVAL_SOD"
  | "APPROVAL_REJECTED_MATCHED";

export const DIAGNOSIS_TEXT: Record<DiagnosisCode, Bilingual> = {
  VAT_OMITTED: {
    ar: "لم تُسجَّل ضريبة المدخلات. الضريبة المدفوعة للمورد على مشتريات خاضعة قابلة للاسترداد وتُسجَّل أصلاً مستقلاً.",
    en: "Input VAT was not recorded. VAT paid to a supplier on taxable purchases is recoverable and recorded as a separate asset.",
  },
  VAT_EXPENSED: {
    ar: "حُمِّلت الضريبة على المصروف أو المخزون. الضريبة القابلة للاسترداد ليست تكلفة، بل مبلغ مسترد من الهيئة الاتحادية للضرائب.",
    en: "VAT was charged to expense or inventory. Recoverable VAT is not a cost; it is recoverable from the Federal Tax Authority.",
  },
  OUTPUT_VAT_USED: {
    ar: "استُخدم حساب ضريبة المخرجات، وهو للمبيعات. مشترياتك تولّد ضريبة مدخلات قابلة للاسترداد.",
    en: "The output-VAT account was used; that is for sales. Your purchase creates recoverable input VAT.",
  },
  AP_NET_ONLY: {
    ar: "سُجِّل الدائن بصافي المبلغ فقط. التزامك تجاه المورد هو الإجمالي شاملاً الضريبة.",
    en: "Payables were recorded net only. What you owe the supplier is the gross amount including VAT.",
  },
  INVENTORY_GROSS: {
    ar: "سُجِّل المخزون بالإجمالي. يُقاس المخزون بصافي التكلفة دون الضريبة القابلة للاسترداد.",
    en: "Inventory was recorded gross. Inventory is measured at net cost excluding recoverable VAT.",
  },
  UNBALANCED: {
    ar: "القيد غير متوازن: مجموع المدين لا يساوي مجموع الدائن، فلا يمكن ترحيله في أي نظام ERP.",
    en: "The journal does not balance: total debits differ from total credits, so no ERP can post it.",
  },
  EXCEL_FORMULA_MISSING: {
    ar: "قيمة الضريبة في الجدول صحيحة لكنها مكتوبة رقماً ثابتاً. المطلوب صيغة قابلة للتدقيق وإعادة الاستخدام.",
    en: "The VAT value in the sheet is right but typed as a constant. An auditable, reusable formula is required.",
  },
  EXCEL_VALUE_WRONG: {
    ar: "نتيجة الجدول غير صحيحة. راجع أساس الاحتساب: الضريبة على الصافي، لا على الإجمالي.",
    en: "The sheet result is wrong. Check the base: VAT applies to the net amount, not the gross.",
  },
  APPROVAL_SOD: {
    ar: "اعتمدتَ دفع فاتورة أعددتَ قيدها بنفسك. فصل الواجبات يقتضي أن يعتمد الدفع شخص آخر.",
    en: "You approved payment of an invoice you posted yourself. Separation of duties requires another person to approve payment.",
  },
  APPROVAL_REJECTED_MATCHED: {
    ar: "رُفضت فاتورة متطابقة مع أمر الشراء والاستلام. الرفض يكون عند وجود فرق موثق، لا عند التطابق.",
    en: "A fully matched invoice was rejected. Rejection is for a documented difference, not for a clean match.",
  },
};

export interface CheckResult {
  id: string;
  label: Bilingual;
  passed: boolean;
  weight: number;
}

export interface GradeResult {
  score: number;
  passed: boolean;
  checks: CheckResult[];
  diagnoses: DiagnosisCode[];
  expected: { net: number; vat: number; gross: number };
}

const near = (a: number, b: number) => Math.abs(a - b) <= 0.01;

function lineTotal(lines: JournalLine[], account: string, side: "debit" | "credit"): number {
  return lines
    .filter((l) => l.account === account)
    .reduce((sum, l) => sum + (Number(l[side]) || 0), 0);
}

/** Evaluate the learner's Excel VAT cell: formula presence + computed value. */
export function evaluateVatCell(
  sheet: Record<string, string>,
  cellRef: string,
  netCellRef: string,
): { hasFormula: boolean; value: number | null } {
  const raw = (sheet[cellRef] ?? "").trim();
  if (!raw) return { hasFormula: false, value: null };
  const net = Number((sheet[netCellRef] ?? "").replace(/[^0-9.-]/g, ""));
  if (!raw.startsWith("=")) {
    const v = Number(raw.replace(/[^0-9.-]/g, ""));
    return { hasFormula: false, value: Number.isFinite(v) ? v : null };
  }
  // Deterministic mini-evaluator for the shapes this unit teaches:
  // =B2*5%  =B2*0.05  =B2*5/100  =20000*5% etc. Anything else: no value.
  const expr = raw.slice(1).replace(/\s+/g, "").toUpperCase();
  const ref = netCellRef.toUpperCase();
  const patterns: Array<{ re: RegExp; fn: (base: number, n: number) => number }> = [
    { re: new RegExp(`^${ref}\\*(\\d+(?:\\.\\d+)?)%$`), fn: (b, n) => (b * n) / 100 },
    { re: new RegExp(`^${ref}\\*(\\d+(?:\\.\\d+)?)$`), fn: (b, n) => b * n },
    { re: new RegExp(`^${ref}\\*(\\d+(?:\\.\\d+)?)/100$`), fn: (b, n) => (b * n) / 100 },
    { re: /^(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)%$/, fn: (b, n) => (b * n) / 100 },
    { re: /^(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)$/, fn: (b, n) => b * n },
  ];
  for (const p of patterns) {
    const m = expr.match(p.re);
    if (m) {
      const usesRef = expr.startsWith(ref);
      const base = usesRef ? net : Number(m[1]);
      const n = Number(m[usesRef ? 1 : 2]);
      if (Number.isFinite(base) && Number.isFinite(n)) {
        return { hasFormula: true, value: Math.round(p.fn(base, n) * 100) / 100 };
      }
    }
  }
  return { hasFormula: true, value: null };
}

export const VAT_CELL = "B3";
export const NET_CELL = "B2";

export function gradeTaskSubmission(stage: TaskStage, sub: TaskSubmission): GradeResult {
  const c = TASK_FIRST_CASES[stage];
  const vat = Math.round(c.net * (c.vatRatePercent / 100) * 100) / 100;
  const gross = c.net + vat;
  const lines = sub.lines.filter((l) => l.account && (l.debit > 0 || l.credit > 0));
  const totalDebit = lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);

  const invDr = lineTotal(lines, "1200", "debit");
  const inputVatDr = lineTotal(lines, "1150", "debit");
  const outputVat = lineTotal(lines, "2050", "debit") + lineTotal(lines, "2050", "credit");
  const apCr = lineTotal(lines, "2010", "credit");
  const expenseDr = lineTotal(lines, "6100", "debit");

  const cell = evaluateVatCell(sub.sheet, VAT_CELL, NET_CELL);
  const excelValueOk = cell.value !== null && near(cell.value, vat);

  const checks: CheckResult[] = [
    {
      id: "inventory-net",
      label: { ar: "المخزون مديناً بالصافي", en: "Inventory debited at net" },
      passed: near(invDr, c.net),
      weight: 20,
    },
    {
      id: "input-vat",
      label: { ar: "ضريبة المدخلات القابلة للاسترداد مديناً", en: "Recoverable input VAT debited" },
      passed: near(inputVatDr, vat),
      weight: 25,
    },
    {
      id: "payable-gross",
      label: { ar: "الدائنون دائناً بالإجمالي", en: "Payables credited at gross" },
      passed: near(apCr, gross),
      weight: 20,
    },
    {
      id: "balanced",
      label: { ar: "القيد متوازن وقابل للترحيل", en: "Journal balanced and postable" },
      passed: near(totalDebit, totalCredit) && totalDebit > 0,
      weight: 10,
    },
    {
      id: "excel-formula",
      label: {
        ar: "صيغة Excel لحساب الضريبة بنتيجة صحيحة",
        en: "Excel VAT formula with correct result",
      },
      passed: cell.hasFormula && excelValueOk,
      weight: 15,
    },
    {
      id: "approval-sod",
      label: {
        ar: "توجيه الاعتماد للمدير (فصل الواجبات)",
        en: "Approval routed to manager (separation of duties)",
      },
      passed: sub.approval === "route_to_manager",
      weight: 10,
    },
  ];

  const diagnoses: DiagnosisCode[] = [];
  if (outputVat > 0) diagnoses.push("OUTPUT_VAT_USED");
  else if (
    near(inputVatDr, 0) &&
    (near(invDr, gross) || near(expenseDr, gross) || near(expenseDr, vat))
  )
    diagnoses.push("VAT_EXPENSED");
  else if (near(inputVatDr, 0)) diagnoses.push("VAT_OMITTED");
  if (near(invDr, gross)) diagnoses.push("INVENTORY_GROSS");
  if (apCr > 0 && near(apCr, c.net)) diagnoses.push("AP_NET_ONLY");
  if (!near(totalDebit, totalCredit)) diagnoses.push("UNBALANCED");
  if (!cell.hasFormula && excelValueOk) diagnoses.push("EXCEL_FORMULA_MISSING");
  else if (!excelValueOk) diagnoses.push("EXCEL_VALUE_WRONG");
  if (sub.approval === "approve_own_payment") diagnoses.push("APPROVAL_SOD");
  if (sub.approval === "reject_invoice") diagnoses.push("APPROVAL_REJECTED_MATCHED");

  const score = checks.reduce((s, ch) => s + (ch.passed ? ch.weight : 0), 0);
  return { score, passed: score >= 80, checks, diagnoses, expected: { net: c.net, vat, gross } };
}

/**
 * Socratic hint ladder. Hints ask and point; they never state this case's
 * amounts. Level 4 works a different-numbers example. The server serves
 * levels strictly in order and counts them as assistance evidence.
 */
export const HINT_LADDER: Bilingual[] = [
  {
    ar: "سؤال تشخيصي: المبلغ الذي ستدفعه الشركة للمورد، هل هو كله تكلفة؟ أم أن جزءاً منه سيعود إليها من جهة أخرى؟",
    en: "Diagnostic question: is everything the company pays the supplier a cost, or will part of it come back from somewhere else?",
  },
  {
    ar: "القاعدة: ضريبة القيمة المضافة على المشتريات الخاضعة في الإمارات قابلة للاسترداد، فهي أصل لا مصروف، والمخزون يُقاس بصافي التكلفة.",
    en: "The rule: UAE VAT on taxable purchases is recoverable, so it is an asset, not an expense, and inventory is measured at net cost.",
  },
  {
    ar: "خطوة جزئية: القيد له ثلاثة أطراف — أصلان في الجانب المدين والتزام واحد في الجانب الدائن بقيمة ما سيدفع فعلاً للمورد.",
    en: "Partial step: the journal has three legs — two assets on the debit side and one liability on the credit side for what will actually be paid.",
  },
  {
    ar: "مثال بأرقام مختلفة: فاتورة صافيها 10,000 درهم وضريبتها 5% تُسجَّل مخزوناً 10,000 وضريبة مدخلات 500 مديناً، ودائنين 10,500 دائناً. طبّق النمط نفسه على فاتورتك.",
    en: "Different-numbers example: a net AED 10,000 invoice at 5% posts inventory 10,000 and input VAT 500 as debits, payables 10,500 as credit. Apply the same pattern to your invoice.",
  },
];

/** Explanation rubric: deterministic concept coverage, Arabic or English. */
export const EXPLANATION_CONCEPTS: Array<{ id: string; label: Bilingual; patterns: RegExp[] }> = [
  {
    id: "recoverable",
    label: { ar: "الضريبة قابلة للاسترداد وليست تكلفة", en: "VAT is recoverable, not a cost" },
    patterns: [/قابل.*للاسترداد|استرداد|recoverable|reclaim/i],
  },
  {
    id: "gross-payable",
    label: { ar: "الدائن بالإجمالي شاملاً الضريبة", en: "Payable at gross including VAT" },
    patterns: [/إجمالي|شامل|gross|including vat/i],
  },
  {
    id: "match-sod",
    label: {
      ar: "المطابقة الثلاثية وفصل الواجبات في الاعتماد",
      en: "Three-way match and separation of duties",
    },
    patterns: [/مطابق|فصل الواجبات|اعتماد.*مدير|three-way|separation of duties|manager.*approv/i],
  },
];

export function gradeExplanation(text: string): {
  score: number;
  covered: string[];
  missing: string[];
} {
  const covered = EXPLANATION_CONCEPTS.filter((c) => c.patterns.some((p) => p.test(text))).map(
    (c) => c.id,
  );
  const missing = EXPLANATION_CONCEPTS.filter((c) => !covered.includes(c.id)).map((c) => c.id);
  const lengthOk = text.trim().length >= 60;
  const score =
    Math.round((covered.length / EXPLANATION_CONCEPTS.length) * 90) + (lengthOk ? 10 : 0);
  return { score: Math.min(100, score), covered, missing };
}

/**
 * FSRS scheduling (Free Spaced Repetition Scheduler, DSR model).
 * Implements the published FSRS-4.5 initial-stability/difficulty weights
 * and the retrievability curve R(t,S) = (1 + t/(9S))^-1; the interval for
 * desired retention 0.90 is I = 9S(1/0.9 − 1) = S days. This is a faithful
 * subset for first scheduling and review updates, not the full ts-fsrs
 * parameter optimiser; parameters stay at published defaults until learner
 * data justifies fitting. Rating derives from score and hints used, so
 * assisted success schedules sooner than unaided success.
 */
export type FsrsRating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export interface FsrsCard {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  lastReviewAt: string;
  dueAt: string;
  intervalDays: number;
}

const FSRS_W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072,
  0.0793, 0.3246, 1.587, 0.2272, 2.8755,
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function ratingFromPerformance(score: number, hintsUsed: number): FsrsRating {
  if (score < 80) return 1;
  if (hintsUsed >= 3) return 2;
  if (hintsUsed >= 1 || score < 100) return 3;
  return 4;
}

export function fsrsSchedule(rating: FsrsRating, now: Date, previous?: FsrsCard | null): FsrsCard {
  let stability: number;
  let difficulty: number;
  let lapses = previous?.lapses ?? 0;
  if (!previous) {
    stability = FSRS_W[rating - 1];
    difficulty = clamp(FSRS_W[4] - (rating - 3) * FSRS_W[5], 1, 10);
  } else {
    const elapsedDays = Math.max(
      0,
      (now.getTime() - new Date(previous.lastReviewAt).getTime()) / 86_400_000,
    );
    const retrievability = Math.pow(1 + elapsedDays / (9 * previous.stability), -1);
    difficulty = clamp(
      previous.difficulty -
        FSRS_W[6] * (rating - 3) +
        FSRS_W[7] * (clamp(FSRS_W[4] + FSRS_W[5], 1, 10) - previous.difficulty),
      1,
      10,
    );
    if (rating === 1) {
      lapses += 1;
      stability = Math.max(
        0.1,
        FSRS_W[11] *
          Math.pow(difficulty, -FSRS_W[12]) *
          (Math.pow(previous.stability + 1, FSRS_W[13]) - 1) *
          Math.exp(FSRS_W[14] * (1 - retrievability)),
      );
    } else {
      const hardPenalty = rating === 2 ? FSRS_W[15] : 1;
      const easyBonus = rating === 4 ? FSRS_W[16] : 1;
      stability =
        previous.stability *
        (1 +
          Math.exp(FSRS_W[8]) *
            (11 - difficulty) *
            Math.pow(previous.stability, -FSRS_W[9]) *
            (Math.exp(FSRS_W[10] * (1 - retrievability)) - 1) *
            hardPenalty *
            easyBonus);
    }
  }
  stability = clamp(stability, 0.1, 3650);
  const intervalDays = Math.max(1, Math.round(stability));
  const due = new Date(now.getTime() + intervalDays * 86_400_000);
  return {
    stability: Math.round(stability * 1000) / 1000,
    difficulty: Math.round(difficulty * 1000) / 1000,
    reps: (previous?.reps ?? 0) + 1,
    lapses,
    lastReviewAt: now.toISOString(),
    dueAt: due.toISOString(),
    intervalDays,
  };
}

/**
 * Which submissions may move the FSRS card. A same-session transfer pass is
 * not a spaced repetition, so it must not push the due date out (retries
 * could otherwise postpone review indefinitely); a guided re-pass must not
 * wipe reps/lapses. The card advances on first guided pass, on a due
 * review, and on a failed transfer/review (lapse pulls review sooner).
 */
export function nextFsrsCard(input: {
  stage: TaskStage;
  passed: boolean;
  rating: FsrsRating;
  now: Date;
  previous: FsrsCard | null;
}): FsrsCard | null {
  const { stage, passed, rating, now, previous } = input;
  if (stage === "guided") {
    if (!passed) return previous;
    return previous ?? fsrsSchedule(rating, now, null);
  }
  if (stage === "transfer" && passed) return previous;
  return fsrsSchedule(rating, now, previous);
}
