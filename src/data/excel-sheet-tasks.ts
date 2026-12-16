/** In-platform spreadsheet practice tasks, derived from EXCEL_CURRICULUM (single
 * source of truth for briefs/expected values) so the EmbeddedSpreadsheet grid in
 * office-skills practice checks exactly what the curriculum promises.
 * PivotTable / Power Query are not cell formulas: their grid task checks the
 * equivalent result (SUMIFS by branch / SUM of the merged-cleaned rows) and the
 * panel labels that honestly instead of pretending a PIVOT() formula exists. */
import { EXCEL_CURRICULUM, type ExcelModule } from "@/data/excel-curriculum";
import type { Sheet } from "@/lib/spreadsheet-engine";

export type ExcelSheetTask = {
  module: ExcelModule;
  starter: Sheet;
  targetRef: string;
  expected: number;
  expectedKey: string;
  formulaPattern: string;
  /** Reference solution used by unit tests to prove the task is solvable. */
  solution: string;
  note: { ar: string; en: string };
};

const expectedOf = (id: string, key: string): number => {
  const m = EXCEL_CURRICULUM.find((x) => x.id === id);
  const e = m?.task.expected.find((x) => x.key === key);
  if (!m || !e) throw new Error(`excel-sheet-tasks: missing ${id}/${key}`);
  return e.value;
};

const DEFS: (Omit<ExcelSheetTask, "module" | "expected"> & { id: string })[] = [
  { id: "tables-basics", expectedKey: "total", targetRef: "D1", formulaPattern: "SUM", solution: "=SUM(B1:B4)",
    starter: { A1: "INV-1", B1: "10000", A2: "INV-2", B2: "15000", A3: "INV-3", B3: "25000", A4: "INV-4", B4: "10000", C1: "Total" },
    note: { ar: "اجمع مبيعات الفواتير الأربع في D1 بصيغة SUM.", en: "Total the four invoices in D1 with SUM." } },
  { id: "formulas-core", expectedKey: "vat", targetRef: "D1", formulaPattern: "*5%", solution: "=B1*5%",
    starter: { A1: "Sales ex-VAT", B1: "60000", C1: "VAT 5%" },
    note: { ar: "احسب ضريبة 5% على المبيعات في D1.", en: "Compute 5% VAT on sales in D1." } },
  { id: "lookup-clean", expectedKey: "amount", targetRef: "D1", formulaPattern: "XLOOKUP", solution: "=XLOOKUP(C2,A1:A3,B1:B3)*C1",
    starter: { A1: "P1", B1: "900", A2: "P2", B2: "1500", A3: "P3", B3: "2000", C1: "3", C2: "P2" },
    note: { ar: "ابحث عن سعر المنتج في C2 بـ XLOOKUP واضربه في الكمية C1، والنتيجة في D1.", en: "XLOOKUP the price of the product in C2, multiply by quantity C1, result in D1." } },
  { id: "conditional-agg", expectedKey: "over90", targetRef: "D1", formulaPattern: "SUMIFS", solution: '=SUMIFS(B1:B4,A1:A4,">90")',
    starter: { A1: "30", B1: "5000", A2: "60", B2: "7000", A3: "120", B3: "8000", A4: "150", B4: "4000", C1: "Days / Amount" },
    note: { ar: "العمود A أيام التقادم وB المبلغ: اجمع بـ SUMIFS ما تجاوز 90 يوماً في D1.", en: "Column A is ageing days, B amount: SUMIFS the over-90 balance into D1." } },
  { id: "pivot", expectedKey: "branch_a", targetRef: "D1", formulaPattern: "SUMIFS", solution: '=SUMIFS(B1:B4,A1:A4,"A")',
    starter: { A1: "A", B1: "20000", A2: "B", B2: "25000", A3: "A", B3: "15000", A4: "B", B4: "20000", C1: "Branch / Sales" },
    note: { ar: "نتيجة PivotTable لفرع A: تحقق منها هنا بـ SUMIFS في D1 (الـ Pivot نفسه يُبنى في Excel/Sheets).", en: "PivotTable result for branch A: verify it here with SUMIFS in D1 (the pivot itself is built in Excel/Sheets)." } },
  { id: "power-query", expectedKey: "total", targetRef: "D1", formulaPattern: "SUM", solution: "=SUM(B1:B5)",
    starter: { A1: "F1-1", B1: "20000", A2: "F1-2", B2: "25000", A3: "F2-1", B3: "15000", A4: "F2-2", B4: "20000", A5: "F2-3", B5: "15000", C1: "Merged+cleaned" },
    note: { ar: "بعد دمج الملفين وتنظيفهما بـ Power Query بقيت 5 صفوف: اجمع إجماليها في D1 للتحقق.", en: "After Power Query merge+clean, 5 rows remain: total them in D1 to verify." } },
  { id: "dashboard", expectedKey: "profit", targetRef: "D1", formulaPattern: "*25%", solution: "=B1*25%",
    starter: { A1: "Sales KPI", B1: "80000", C1: "Margin 25%" },
    note: { ar: "بطاقة KPI: احسب ربح هامش 25% من المبيعات في D1.", en: "KPI card: compute 25% margin profit on sales in D1." } },
  { id: "financial-model", expectedKey: "variance", targetRef: "D1", formulaPattern: "SUM", solution: "=SUM(B1:B1)-B2",
    starter: { A1: "Actual", B1: "195600", A2: "Budget", B2: "178000", C1: "Variance" },
    note: { ar: "انحراف الموازنة = الفعلي − الموازنة، في D1 وبصيغة لا رقم ثابت.", en: "Budget variance = actual − budget, in D1 as a formula, not a constant." } },
];

export const EXCEL_SHEET_TASKS: ExcelSheetTask[] = EXCEL_CURRICULUM.map((module, i) => {
  const def = DEFS[i];
  if (!def || def.id !== module.id) throw new Error(`excel-sheet-tasks: grid task mismatch for module ${module.id}`);
  const { id: _id, ...rest } = def;
  return { ...rest, module, expected: expectedOf(module.id, def.expectedKey) };
});
