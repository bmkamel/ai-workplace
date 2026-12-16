/**
 * Practical Excel tasks. Original BMK data with fictional names. The learner
 * works in any spreadsheet, then enters the results (or pastes a small CSV)
 * and the checker compares them with the expected values. No spreadsheet
 * file is parsed.
 */
import type { Bi } from "@/data/country-packs";
import { parseLearnerNumber } from "@/lib/number-parse";

export type ExcelAnswer = { key: string; label: Bi; expected: number; hint: Bi; unit?: "%" };
export type ExcelTask = { id: string; title: Bi; brief: Bi; starterCsv: string; filename: string; answers: ExcelAnswer[] };

export const EXCEL_TASKS: readonly ExcelTask[] = [
  {
    id: "vat-summary",
    title: { ar: "ملخص ضريبة القيمة المضافة", en: "VAT summary" },
    brief: { ar: "احسب ضريبة المخرجات والمدخلات بنسبة 5% وصافي الضريبة المستحقة عن الفترة.", en: "Calculate output and input VAT at 5% and the net VAT payable for the period." },
    filename: "bmk-vat-summary.csv",
    starterCsv: "Type,Document,Net amount\nSale,INV-101,12000\nSale,INV-102,8500\nSale,INV-103,4300\nPurchase,BILL-201,6000\nPurchase,BILL-202,3200\n",
    answers: [
      { key: "total_sales", label: { ar: "إجمالي المبيعات الصافية", en: "Total net sales" }, expected: 24800, hint: { ar: '=SUMIF(A:A,"Sale",C:C)', en: '=SUMIF(A:A,"Sale",C:C)' } },
      { key: "output_vat", label: { ar: "ضريبة المخرجات (2050)", en: "Output VAT (2050)" }, expected: 1240, hint: { ar: "= إجمالي المبيعات × 5%", en: "= total sales × 5%" } },
      { key: "input_vat", label: { ar: "ضريبة المدخلات (1150)", en: "Input VAT (1150)" }, expected: 460, hint: { ar: '=SUMIF(A:A,"Purchase",C:C)*5%', en: '=SUMIF(A:A,"Purchase",C:C)*5%' } },
      { key: "net_vat", label: { ar: "صافي الضريبة المستحقة", en: "Net VAT payable" }, expected: 780, hint: { ar: "= ضريبة المخرجات − ضريبة المدخلات", en: "= output VAT − input VAT" } },
    ],
  },
  {
    id: "receivables-ageing",
    title: { ar: "أعمار الذمم المدينة", en: "Receivables ageing" },
    brief: { ar: "صنّف الفواتير المفتوحة حسب عدد أيام عمرها حتى 31 ديسمبر 2026.", en: "Bucket the open invoices by age in days as at 31 December 2026." },
    filename: "bmk-receivables-ageing.csv",
    starterCsv: "Invoice,Customer,Invoice date,Amount\nINV-1,Al Nakheel Trading,2026-12-10,5000\nINV-2,Al Waha Services,2026-11-15,3000\nINV-3,Gulf Star Supplies,2026-10-20,2500\nINV-4,Al Nakheel Trading,2026-08-30,4000\nINV-5,Desert Line Logistics,2026-12-01,1500\n",
    answers: [
      { key: "bucket_0_30", label: { ar: "0–30 يومًا", en: "0–30 days" }, expected: 6500, hint: { ar: '=SUMIFS(D:D,E:E,"<=30") حيث E = DATE(2026,12,31) − تاريخ الفاتورة', en: '=SUMIFS(D:D,E:E,"<=30") where E = DATE(2026,12,31) − invoice date' } },
      { key: "bucket_31_60", label: { ar: "31–60 يومًا", en: "31–60 days" }, expected: 3000, hint: { ar: '=SUMIFS(D:D,E:E,">30",E:E,"<=60")', en: '=SUMIFS(D:D,E:E,">30",E:E,"<=60")' } },
      { key: "bucket_61_90", label: { ar: "61–90 يومًا", en: "61–90 days" }, expected: 2500, hint: { ar: '=SUMIFS(D:D,E:E,">60",E:E,"<=90")', en: '=SUMIFS(D:D,E:E,">60",E:E,"<=90")' } },
      { key: "bucket_over_90", label: { ar: "أكثر من 90 يومًا", en: "Over 90 days" }, expected: 4000, hint: { ar: '=SUMIFS(D:D,E:E,">90")', en: '=SUMIFS(D:D,E:E,">90")' } },
      { key: "total", label: { ar: "إجمالي الذمم", en: "Total receivables" }, expected: 15000, hint: { ar: "=SUM(D:D) ويجب أن يساوي مجموع الفئات", en: "=SUM(D:D), which must equal the sum of the buckets" } },
    ],
  },
  {
    id: "net-payroll",
    title: { ar: "صافي الرواتب", en: "Net payroll" },
    brief: { ar: "احسب إجمالي الرواتب والاستقطاعات وصافي المستحق للموظفين.", en: "Calculate gross pay, deductions and net pay for the employees." },
    filename: "bmk-net-payroll.csv",
    starterCsv: "Employee,Basic,Housing allowance,Deductions\nEmployee A,8000,2000,500\nEmployee B,6000,1500,250\nEmployee C,10000,2500,1000\n",
    answers: [
      { key: "gross", label: { ar: "إجمالي الرواتب", en: "Total gross pay" }, expected: 30000, hint: { ar: "=SUM(B:B)+SUM(C:C)", en: "=SUM(B:B)+SUM(C:C)" } },
      { key: "deductions", label: { ar: "إجمالي الاستقطاعات", en: "Total deductions" }, expected: 1750, hint: { ar: "=SUM(D:D)", en: "=SUM(D:D)" } },
      { key: "net", label: { ar: "صافي الرواتب", en: "Total net pay" }, expected: 28250, hint: { ar: "= الإجمالي − الاستقطاعات", en: "= gross − deductions" } },
      { key: "net_employee_c", label: { ar: "صافي الموظف C", en: "Net pay of Employee C" }, expected: 11500, hint: { ar: "=B4+C4-D4", en: "=B4+C4-D4" } },
    ],
  },
  {
    id: "budget-variance",
    title: { ar: "انحراف الموازنة", en: "Budget variance" },
    brief: { ar: "احسب الانحراف (الفعلي − الموازنة) ونسبته لكل بند.", en: "Calculate the variance (actual − budget) and its percentage for each line." },
    filename: "bmk-budget-variance.csv",
    starterCsv: "Line,Budget,Actual\nRevenue,100000,92000\nSalaries,40000,42000\nRent,12000,12000\nMarketing,8000,6400\n",
    answers: [
      { key: "revenue_variance", label: { ar: "انحراف الإيرادات", en: "Revenue variance" }, expected: -8000, hint: { ar: "=C2-B2", en: "=C2-B2" } },
      { key: "revenue_pct", label: { ar: "نسبة انحراف الإيرادات", en: "Revenue variance %" }, expected: -8, unit: "%", hint: { ar: "=(C2-B2)/B2", en: "=(C2-B2)/B2" } },
      { key: "salaries_pct", label: { ar: "نسبة انحراف الرواتب", en: "Salaries variance %" }, expected: 5, unit: "%", hint: { ar: "=(C3-B3)/B3", en: "=(C3-B3)/B3" } },
      { key: "marketing_pct", label: { ar: "نسبة انحراف التسويق", en: "Marketing variance %" }, expected: -20, unit: "%", hint: { ar: "=(C5-B5)/B5", en: "=(C5-B5)/B5" } },
      { key: "expense_variance", label: { ar: "إجمالي انحراف المصروفات", en: "Total expense variance" }, expected: 400, hint: { ar: "=SUM(C3:C5)-SUM(B3:B5)", en: "=SUM(C3:C5)-SUM(B3:B5)" } },
    ],
  },
];

export type ExcelCheckLine = { key: string; label: Bi; entered: number | null; correct: boolean; hint: Bi };
export type ExcelCheck = { lines: ExcelCheckLine[]; correct: number; total: number; passed: boolean };

const TOLERANCE = 0.01;
const normKey = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[^\p{L}\p{N}]+/gu, "");

/** A percentage may be entered as 5, 5% or 0.05. */
function matches(answer: ExcelAnswer, entered: number): boolean {
  if (Math.abs(entered - answer.expected) <= TOLERANCE) return true;
  return answer.unit === "%" && Math.abs(entered * 100 - answer.expected) <= TOLERANCE;
}

export function checkExcelTask(task: ExcelTask, entered: Record<string, string | number | null | undefined>): ExcelCheck {
  const lines = task.answers.map((a) => {
    const value = parseLearnerNumber(entered[a.key]);
    return { key: a.key, label: a.label, entered: value, correct: value !== null && matches(a, value), hint: a.hint };
  });
  const correct = lines.filter((l) => l.correct).length;
  return { lines, correct, total: lines.length, passed: correct === lines.length };
}

/** Reads a pasted CSV of "name,value" rows; the name may be the answer key or its label in either language. */
export function parseAnswersCsv(task: ExcelTask, csv: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const row of csv.split(/\r?\n/)) {
    const cells = row.split(/[,;\t]/).map((c) => c.trim().replace(/^"|"$/g, ""));
    if (cells.length < 2) continue;
    const name = normKey(cells[0] ?? "");
    if (!name) continue;
    const answer = task.answers.find((a) => [a.key, a.label.en, a.label.ar].some((n) => normKey(n) === name));
    // A thousands separator splits the value across cells, so join the rest back together.
    if (answer) out[answer.key] = cells.slice(1).join("");
  }
  return out;
}
