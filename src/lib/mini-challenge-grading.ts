// Pure grading rules for mini-challenges (IR-08). Kept free of server imports
// so the accounting rules are unit-testable without a database or AI gateway.

export type GradeResult = {
  status: "graded" | "not_graded";
  score: number;
  maxScore: number;
  passed: boolean;
  feedback: string;
  strengths: string[];
  weakAreas: string[];
};

export type JournalLine = { account: string; debit: number; credit: number };

const CENT = 0.01;

function normalizeLines(lines: JournalLine[]): Map<string, { d: number; c: number }> {
  const map = new Map<string, { d: number; c: number }>();
  for (const l of lines) {
    const k = l.account.trim().toLowerCase();
    if (!k) continue;
    const cur = map.get(k) ?? { d: 0, c: 0 };
    cur.d += Number(l.debit) || 0;
    cur.c += Number(l.credit) || 0;
    map.set(k, cur);
  }
  return map;
}

/**
 * Journal grading integrity rules:
 * - An unbalanced entry can never pass, however correct its accounts are;
 *   its score is capped below the pass mark.
 * - Material extra accounts (gross amount above the larger of one cent and
 *   0.5% of the expected debit total) count against the account score and
 *   block passing. Immaterial rounding lines are ignored.
 * - Passing requires: balanced, no material extras, and score >= 80.
 */
export function gradeJournal(
  submitted: JournalLine[] | undefined,
  expected: JournalLine[] | undefined,
  lang: "ar" | "en",
): GradeResult {
  const sub = normalizeLines(submitted ?? []);
  const exp = normalizeLines(expected ?? []);
  const weak: string[] = [];
  const strong: string[] = [];

  let dTot = 0, cTot = 0;
  sub.forEach((v) => { dTot += v.d; cTot += v.c; });
  const balanced = Math.abs(dTot - cTot) < CENT && dTot > 0;
  if (balanced) strong.push(lang === "ar" ? "القيد متوازن (مدين = دائن)" : "Balanced entry (D = C)");
  else weak.push(lang === "ar" ? "القيد غير متوازن — لا يمكن اجتياز التحدي بقيد غير متوازن" : "Entry not balanced — an unbalanced entry cannot pass");

  let expectedDebit = 0;
  exp.forEach((v) => { expectedDebit += v.d; });
  const materiality = Math.max(CENT, expectedDebit * 0.005);

  let matched = 0;
  let total = 0;
  exp.forEach((v, k) => {
    total += 1;
    const s = sub.get(k);
    if (s && Math.abs(s.d - v.d) < CENT && Math.abs(s.c - v.c) < CENT) matched += 1;
    else weak.push(lang === "ar" ? `حساب غير مطابق: ${k}` : `Mismatched account: ${k}`);
  });

  let materialExtras = 0;
  sub.forEach((v, k) => {
    if (exp.has(k)) return;
    if (Math.max(v.d, v.c) > materiality) {
      materialExtras += 1;
      weak.push(lang === "ar" ? `حساب زائد جوهري: ${k}` : `Material extra account: ${k}`);
    }
  });

  const denominator = total + materialExtras;
  const accountScore = denominator === 0 ? 0 : (matched / denominator) * 80;
  const balanceScore = balanced ? 20 : 0;
  let score = Math.round(accountScore + balanceScore);
  if (!balanced) score = Math.min(score, 49);
  const passed = balanced && materialExtras === 0 && total > 0 && score >= 80;
  if (matched === total && total > 0 && materialExtras === 0)
    strong.push(lang === "ar" ? "كل الحسابات والمبالغ صحيحة" : "All accounts and amounts correct");

  return {
    status: "graded",
    score,
    maxScore: 100,
    passed,
    feedback: passed
      ? lang === "ar" ? "قيد ممتاز." : "Excellent entry."
      : lang === "ar" ? "هناك أخطاء في القيد — راجع نقاط الضعف." : "There are errors — review the weak areas.",
    strengths: strong,
    weakAreas: weak.slice(0, 6),
  };
}

/**
 * AI grading failure must never invent a score. The caller must not persist
 * a not_graded result as an attempt and must not award XP for it.
 */
export function notGradedResult(lang: "ar" | "en", detail?: string): GradeResult {
  return {
    status: "not_graded",
    score: 0,
    maxScore: 100,
    passed: false,
    feedback:
      lang === "ar"
        ? `لم يُقيَّم هذا التحدي بعد؛ تعذّر التقييم التلقائي${detail ? `: ${detail}` : ""}. لم تُحتسب درجة، ويُرجى إعادة المحاولة لاحقاً.`
        : `This challenge was not graded; auto-grading failed${detail ? `: ${detail}` : ""}. No score was recorded — please try again later.`,
    strengths: [],
    weakAreas: [lang === "ar" ? "التقييم غير مكتمل" : "Grading incomplete"],
  };
}

/** Returns a clamped 0-100 score, or null when the AI output has no usable score. */
export function parseAiScore(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, Math.round(value)));
}
