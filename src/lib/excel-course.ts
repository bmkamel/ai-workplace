/**
 * Deterministic grader for the Excel/Sheets course modules (EXCEL_CURRICULUM).
 * Checks the result values AND that the submitted formula uses one of the
 * functions the module teaches. Shared by the panel (instant feedback) and
 * the server (the saved score is always recomputed there).
 */
import type { ExcelModule } from "@/data/excel-curriculum";

export const EXCEL_COURSE_PREFIX = "course:";
const VALUE_POINTS = 70;
const FORMULA_POINTS = 30;
type Bilingual = { ar: string; en: string };

const toLatin = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/٫/g, ".").replace(/٬/g, ",");

function parseNumber(raw: string): number | null {
  const cleaned = toLatin(raw).replace(/[,\s]/g, "").replace(/%$/, "");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** Accepts "key,value" / "key=value" / "key: value" lines, or bare numbers in the module's order. */
export function parseCourseValues(mod: ExcelModule, input: string): Record<string, number> {
  const out: Record<string, number> = {};
  const keys = mod.task.expected.map((e) => e.key);
  let position = 0;
  for (const line of toLatin(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const m = /^([A-Za-z_][\w-]*)\s*[,=:\t]\s*(.+)$/.exec(line);
    if (m) {
      const key = keys.find((k) => k.toLowerCase() === m[1].toLowerCase());
      const n = parseNumber(m[2]);
      if (key && n !== null) out[key] = n;
      continue;
    }
    const n = parseNumber(line);
    if (n !== null && position < keys.length) out[keys[position++]] = n;
  }
  return out;
}

/** True when the formula starts with "=" and uses a function/pattern the module teaches. */
export function formulaMatches(mod: ExcelModule, formula: string): boolean {
  const f = toLatin(formula).replace(/\s+/g, "").toUpperCase();
  if (!f.startsWith("=") || f.length < 3) return false;
  return mod.task.formulaPatterns.some((p) => {
    const pat = p.replace(/\s+/g, "").toUpperCase();
    if (f.includes(pat)) return true;
    const pct = /^\*(\d+(?:\.\d+)?)%$/.exec(pat); // "*5%" is also satisfied by "*0.05"
    return pct ? f.includes(`*${Number(pct[1]) / 100}`) : false;
  });
}

export type ExcelCourseGrade = {
  score: number;
  passed: boolean;
  values: { key: string; submitted: number | null; passed: boolean }[];
  formulaOk: boolean;
  feedback: Bilingual[];
};

export function gradeExcelModule(mod: ExcelModule, valuesInput: string, formula: string, passMark = 70): ExcelCourseGrade {
  const submitted = parseCourseValues(mod, valuesInput);
  const values = mod.task.expected.map((e) => {
    const v = submitted[e.key];
    return { key: e.key, submitted: v ?? null, passed: v !== undefined && Math.abs(v - e.value) <= 0.5 };
  });
  const correct = values.filter((v) => v.passed).length;
  const formulaOk = formulaMatches(mod, formula);
  const score = Math.round((VALUE_POINTS * correct) / values.length + (formulaOk ? FORMULA_POINTS : 0));
  const feedback: Bilingual[] = [];
  for (const v of values.filter((x) => !x.passed)) {
    feedback.push(v.submitted === null
      ? { ar: `لم تُسلَّم قيمة «${v.key}».`, en: `No value submitted for "${v.key}".` }
      : { ar: `قيمة «${v.key}» غير صحيحة (${v.submitted}). راجع نطاق الصيغة والمراجع ثم أعد المحاولة.`, en: `"${v.key}" is not correct (${v.submitted}). Recheck the formula range and references, then retry.` });
  }
  if (!formulaOk) {
    const wanted = mod.task.formulaPatterns.join(" / ");
    feedback.push(!formula.trim().startsWith("=")
      ? { ar: `اكتب الصيغة كما في الخلية وتبدأ بعلامة = (المطلوب: ${wanted}).`, en: `Enter the formula as typed in the cell, starting with = (expected: ${wanted}).` }
      : { ar: `الصيغة لا تستخدم الدالة المطلوبة في هذا الدرس (${wanted}).`, en: `The formula does not use the function this module trains (${wanted}).` });
  }
  if (!feedback.length) feedback.push({ ar: "القيم والصيغة صحيحة.", en: "Values and formula are correct." });
  return { score, passed: score >= passMark, values, formulaOk, feedback };
}
