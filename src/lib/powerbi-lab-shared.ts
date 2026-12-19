/** Shared Power BI + Power Query lab data. No grading answers here:
 * correctness is decided server-side in powerbi-lab-grader.ts. */
export type PowerBiAnswers = {
  querySteps: string[];
  factTable: string;
  relationship: string;
  dateTable: string;
  daxSales: string;
  daxMargin: string;
  daxYoy: string;
  totalSales: number;
  marginPct: number;
  visuals: string[];
  slicers: string[];
  governance: string[];
  transferTotal: number;
  transferStep: string;
};
export const MESSY_ROWS = [
  { date: "2026-01-05", region: " UAE ", product: "A", sales: "1000", cost: "600" },
  { date: "2026-01-05", region: " UAE ", product: "A", sales: "1000", cost: "600" },
  { date: "05/02/2026", region: "Saudi", product: "B", sales: "2000", cost: "1200" },
  { date: "2026-03-10", region: "Egypt", product: "A", sales: "ERROR", cost: "900" },
  { date: "2026-03-15", region: "Egypt", product: "C", sales: "3000", cost: "1800" },
  { date: "2025-01-05", region: "UAE", product: "A", sales: "800", cost: "500" },
];
export const QUERY_STEPS = [
  { id: "headers", ar: "ترقية الصف الأول إلى عناوين", en: "Promote first row as headers" },
  {
    id: "types",
    ar: "تعيين أنواع البيانات (تاريخ/رقم/نص)",
    en: "Set data types (date/number/text)",
  },
  { id: "trim", ar: "إزالة المسافات الزائدة Trim/Clean", en: "Trim/Clean stray spaces" },
  { id: "duplicates", ar: "إزالة الصفوف المكررة", en: "Remove duplicate rows" },
  { id: "errors", ar: "معالجة الأخطاء والقيم المفقودة", en: "Handle errors and missing values" },
  {
    id: "delete-source",
    ar: "حذف ملف المصدر بعد الاستيراد",
    en: "Delete the source file after import",
  },
  {
    id: "hardcode",
    ar: "كتابة الإجمالي يدوياً داخل الاستعلام",
    en: "Hard-code the total inside the query",
  },
];
export const VISUALS = [
  { id: "kpi", ar: "بطاقات مؤشرات KPI", en: "KPI cards" },
  { id: "bar", ar: "أعمدة المبيعات حسب المنطقة", en: "Sales by region bar chart" },
  { id: "line", ar: "خط الاتجاه الشهري", en: "Monthly trend line" },
  { id: "table", ar: "جدول تفصيلي قابل للتدقيق", en: "Auditable detail table" },
  { id: "pie20", ar: "دائرة بعشرين شريحة", en: "20-slice pie chart" },
];
export const SLICERS = [
  { id: "region", ar: "المنطقة", en: "Region" },
  { id: "date", ar: "الفترة الزمنية", en: "Date period" },
  { id: "product", ar: "المنتج", en: "Product" },
  { id: "password", ar: "كلمة مرور المستخدم", en: "User password" },
];
export const GOVERNANCE = [
  { id: "rls", ar: "أمان على مستوى الصف RLS حسب المنطقة", en: "Row-level security by region" },
  { id: "refresh", ar: "تحديث مجدول ومراقبة فشله", en: "Scheduled refresh with failure alerts" },
  {
    id: "workspace",
    ar: "مساحة عمل وصلاحيات مشاهدة/تحرير منفصلة",
    en: "Workspace with separate view/edit roles",
  },
  { id: "sensitivity", ar: "تصنيف حساسية البيانات", en: "Sensitivity labels" },
  {
    id: "public-link",
    ar: "رابط عام مفتوح للبيانات المالية",
    en: "Open public link for financial data",
  },
];
/** Preview only: applies the learner's chosen cleaning steps to the sample. */
export function previewCleaned(steps: string[]) {
  let rows = MESSY_ROWS.map((r) => ({ ...r }));
  if (steps.includes("trim")) rows = rows.map((r) => ({ ...r, region: r.region.trim() }));
  if (steps.includes("duplicates")) {
    const seen = new Set<string>();
    rows = rows.filter((r) => {
      const k = JSON.stringify(r);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  if (steps.includes("errors")) rows = rows.filter((r) => Number.isFinite(Number(r.sales)));
  const numeric = rows.filter((r) => Number.isFinite(Number(r.sales)));
  const sales = numeric.reduce((s, r) => s + Number(r.sales), 0);
  const cost = numeric.reduce((s, r) => s + Number(r.cost), 0);
  return { rows, sales, cost, marginPct: sales ? ((sales - cost) / sales) * 100 : 0 };
}
export function salesByRegion(steps: string[], region: string) {
  const { rows } = previewCleaned(steps);
  const map = new Map<string, number>();
  for (const r of rows) {
    if (!Number.isFinite(Number(r.sales))) continue;
    const key = r.region.trim();
    if (region !== "all" && key !== region) continue;
    map.set(key, (map.get(key) ?? 0) + Number(r.sales));
  }
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}
