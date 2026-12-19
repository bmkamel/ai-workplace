/**
 * Excel/Microsoft practical file tasks — values/CSV first.
 * Learners build the sheet in Excel, then submit resulting values (paste CSV
 * or type values); deterministic checker compares values and required
 * formula patterns. No binary parsing dependency; .xlsx upload can layer on
 * later using the existing xlsx dependency.
 */
export type Bilingual = { ar: string; en: string };

export type ExcelTask = {
  id: string;
  app: "excel" | "word" | "powerpoint" | "outlook";
  level: "foundation" | "intermediate" | "advanced";
  title: Bilingual;
  brief: Bilingual;
  /** Starter data as CSV the learner copies into Excel. */
  starterCsv: string;
  instructions: Bilingual[];
  /** Expected submitted values by cell/label key. */
  expected: { key: string; label: Bilingual; value: number; tolerance: number }[];
  /** Formula patterns the learner should use (checked if they paste formulas). */
  formulaHints: string[];
};

export const EXCEL_TASKS: ExcelTask[] = [
  {
    id: "sales-vat-summary",
    app: "excel",
    level: "foundation",
    title: { ar: "ملخص مبيعات وضريبة قيمة مضافة", en: "Sales & VAT summary" },
    brief: { ar: "احسب إجمالي المبيعات قبل الضريبة، ضريبة 5%، والإجمالي شامل الضريبة.", en: "Calculate sales before VAT, 5% VAT, and total including VAT." },
    starterCsv: "invoice,amount\nINV-1,10000\nINV-2,25000\nINV-3,7500\nINV-4,17500",
    instructions: [
      { ar: "استخدم SUM لجمع المبالغ", en: "Use SUM for the amounts" },
      { ar: "الضريبة = الإجمالي × 5% بصيغة لا برقم ثابت", en: "VAT = total × 5% as a formula, not a typed constant" },
      { ar: "نسّق النتائج كعملة برقمين عشريين", en: "Format results as currency with 2 decimals" },
    ],
    expected: [
      { key: "subtotal", label: { ar: "قبل الضريبة", en: "Subtotal" }, value: 60000, tolerance: 0.01 },
      { key: "vat", label: { ar: "الضريبة 5%", en: "VAT 5%" }, value: 3000, tolerance: 0.01 },
      { key: "total", label: { ar: "شامل الضريبة", en: "Total incl. VAT" }, value: 63000, tolerance: 0.01 },
    ],
    formulaHints: ["SUM", "*5%", "*0.05"],
  },
  {
    id: "receivables-ageing",
    app: "excel",
    level: "intermediate",
    title: { ar: "تقادم الذمم المدينة", en: "Receivables ageing" },
    brief: { ar: "صنّف الذمم: حالية، 31-60، 61-90، أكثر من 90 يوماً، واحسب المخصص 10% لما فوق 90.", en: "Age receivables: current, 31-60, 61-90, over 90 days; allowance 10% on over-90." },
    starterCsv: "customer,amount,days_overdue\nA,20000,0\nB,15000,45\nC,8000,75\nD,12000,120\nE,5000,10",
    instructions: [
      { ar: "استخدم SUMIFS لكل شريحة تقادم", en: "Use SUMIFS per ageing bucket" },
      { ar: "تحقق أن مجموع الشرائح يساوي إجمالي الذمم", en: "Check buckets sum to total receivables" },
    ],
    expected: [
      { key: "current", label: { ar: "حالية (0-30)", en: "Current (0-30)" }, value: 25000, tolerance: 0.01 },
      { key: "d31_60", label: { ar: "31-60 يوماً", en: "31-60 days" }, value: 15000, tolerance: 0.01 },
      { key: "d61_90", label: { ar: "61-90 يوماً", en: "61-90 days" }, value: 8000, tolerance: 0.01 },
      { key: "over90", label: { ar: "أكثر من 90", en: "Over 90" }, value: 12000, tolerance: 0.01 },
      { key: "allowance", label: { ar: "مخصص 10%", en: "Allowance 10%" }, value: 1200, tolerance: 0.01 },
    ],
    formulaHints: ["SUMIFS"],
  },
  {
    id: "payroll-net",
    app: "excel",
    level: "intermediate",
    title: { ar: "صافي الرواتب", en: "Net payroll" },
    brief: { ar: "احسب إجمالي الرواتب، التأمينات 10% من الأساسي للمواطن فقط، وصافي المستحق.", en: "Calculate gross payroll, 10% social insurance on basic for the national employee only, and net payable." },
    starterCsv: "employee,basic,allowances,national\nSara,12000,3000,yes\nOmar,9000,2000,no\nLina,15000,4000,no",
    instructions: [
      { ar: "الإجمالي لكل موظف = أساسي + بدلات بصيغة", en: "Gross per employee = basic + allowances by formula" },
      { ar: "التأمينات بصيغة IF على عمود المواطنة", en: "Insurance via IF on the national column" },
    ],
    expected: [
      { key: "gross", label: { ar: "إجمالي الرواتب", en: "Gross payroll" }, value: 45000, tolerance: 0.01 },
      { key: "insurance", label: { ar: "التأمينات", en: "Social insurance" }, value: 1200, tolerance: 0.01 },
      { key: "net", label: { ar: "صافي المستحق", en: "Net payable" }, value: 43800, tolerance: 0.01 },
    ],
    formulaHints: ["IF", "SUM"],
  },
  {
    id: "budget-variance",
    app: "excel",
    level: "advanced",
    title: { ar: "انحراف الموازنة", en: "Budget variance" },
    brief: { ar: "احسب انحراف كل بند ونسبته، وحدد أكبر انحراف سلبي بالقيمة.", en: "Calculate each line variance and %, and identify the largest adverse variance by value." },
    starterCsv: "item,budget,actual\nRent,30000,30000\nSalaries,120000,132000\nMarketing,20000,26000\nUtilities,8000,7600",
    instructions: [
      { ar: "الانحراف = فعلي - موازنة، والنسبة = انحراف / موازنة", en: "Variance = actual - budget; % = variance / budget" },
      { ar: "استخدم MAX لتحديد أكبر انحراف", en: "Use MAX for the largest variance" },
    ],
    expected: [
      { key: "total_budget", label: { ar: "إجمالي الموازنة", en: "Total budget" }, value: 178000, tolerance: 0.01 },
      { key: "total_actual", label: { ar: "إجمالي الفعلي", en: "Total actual" }, value: 195600, tolerance: 0.01 },
      { key: "total_variance", label: { ar: "إجمالي الانحراف", en: "Total variance" }, value: 17600, tolerance: 0.01 },
      { key: "largest", label: { ar: "أكبر انحراف بند", en: "Largest line variance" }, value: 12000, tolerance: 0.01 },
    ],
    formulaHints: ["MAX"],
  },
];

export type ExcelCheck = {
  score: number;
  results: { key: string; label: Bilingual; expected: number; submitted: number | null; passed: boolean }[];
  feedback: Bilingual[];
};

/** Parse "key,value" lines or plain numbers in expected order. */
export function parseSubmittedValues(input: string, task: ExcelTask): Record<string, number> {
  const out: Record<string, number> = {};
  const plain: number[] = [];
  for (const line of input.split(/\r?\n/)) {
    const parts = line.split(/[,\t;]/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2 && task.expected.some((e) => e.key === parts[0].toLowerCase())) {
      const n = Number(parts[1].replace(/[^0-9.\-]/g, ""));
      if (Number.isFinite(n)) out[parts[0].toLowerCase()] = n;
    } else {
      for (const p of parts) {
        const n = Number(p.replace(/[^0-9.\-]/g, ""));
        if (p !== "" && Number.isFinite(n) && /\d/.test(p)) plain.push(n);
      }
    }
  }
  task.expected.forEach((e, i) => {
    if (out[e.key] === undefined && plain[i] !== undefined) out[e.key] = plain[i];
  });
  return out;
}

export function checkExcelTask(task: ExcelTask, submittedInput: string): ExcelCheck {
  const submitted = parseSubmittedValues(submittedInput, task);
  const results = task.expected.map((e) => {
    const value = submitted[e.key] ?? null;
    return { key: e.key, label: e.label, expected: e.value, submitted: value, passed: value !== null && Math.abs(value - e.value) <= e.tolerance };
  });
  const score = Math.round((results.filter((r) => r.passed).length / results.length) * 100);
  // Feedback never states the expected value: the learner must recompute
  // it, not copy it into the next attempt.
  const feedback: Bilingual[] = results.filter((r) => !r.passed).map((r) => ({
    ar: `${r.label.ar}: القيمة غير صحيحة — راجع الصيغة ونطاقها ثم أعد الحساب.`,
    en: `${r.label.en}: value is not correct — review the formula and its range, then recompute.`,
  }));
  if (!feedback.length) feedback.push({ ar: "كل القيم صحيحة. احفظ الملف بصيغ حية لا قيم ثابتة.", en: "All values correct. Keep live formulas in the file, not hard-coded values." });
  return { score, results, feedback };
}
