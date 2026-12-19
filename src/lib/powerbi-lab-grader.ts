/** Server-side deterministic grader for the Power BI + Power Query lab.
 * Never import from client components. */
import type { PowerBiAnswers } from "@/lib/powerbi-lab-shared";
type Check = { id: string; label: { ar: string; en: string }; passed: boolean };
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const hasAll = (picked: string[], required: string[]) => required.every((r) => picked.includes(r));
const hasNone = (picked: string[], banned: string[]) => banned.every((b) => !picked.includes(b));
export function gradePowerBiLab(a: PowerBiAnswers) {
  const checks: Check[] = [
    {
      id: "pq-steps",
      label: {
        ar: "خطوات Power Query الأساسية كاملة دون خطوات ضارة",
        en: "Core Power Query steps, no harmful steps",
      },
      passed:
        hasAll(a.querySteps, ["headers", "types", "trim", "duplicates", "errors"]) &&
        hasNone(a.querySteps, ["delete-source", "hardcode"]),
    },
    {
      id: "star-fact",
      label: {
        ar: "جدول الحقائق FactSales في مخطط نجمي",
        en: "FactSales as the fact table in a star schema",
      },
      passed: a.factTable === "FactSales",
    },
    {
      id: "relationship",
      label: {
        ar: "علاقة واحد-إلى-كثير من البعد إلى الحقيقة باتجاه واحد",
        en: "One-to-many dimension-to-fact, single direction",
      },
      passed: a.relationship === "one-to-many-single",
    },
    {
      id: "date-table",
      label: {
        ar: "جدول تاريخ مخصص موسوم كجدول تاريخ",
        en: "Dedicated date table marked as date table",
      },
      passed: a.dateTable === "dedicated-marked",
    },
    {
      id: "dax-sales",
      label: { ar: "مقياس إجمالي المبيعات بـSUM", en: "Total Sales measure with SUM" },
      passed: /sum\(factsales\[sales\]\)/.test(norm(a.daxSales)),
    },
    {
      id: "dax-margin",
      label: {
        ar: "هامش الربح بـDIVIDE دون قسمة على صفر",
        en: "Margin % with DIVIDE, safe from zero division",
      },
      passed:
        norm(a.daxMargin).includes("divide(") &&
        norm(a.daxMargin).includes("sales") &&
        norm(a.daxMargin).includes("cost"),
    },
    {
      id: "dax-yoy",
      label: {
        ar: "النمو السنوي بـSAMEPERIODLASTYEAR أو DATEADD",
        en: "YoY with SAMEPERIODLASTYEAR or DATEADD",
      },
      passed:
        /sameperiodlastyear|dateadd/.test(norm(a.daxYoy)) && norm(a.daxYoy).includes("divide("),
    },
    {
      id: "total",
      label: {
        ar: "إجمالي المبيعات بعد التنظيف صحيح (6,800)",
        en: "Cleaned total sales correct (6,800)",
      },
      passed: Math.abs(a.totalSales - 6800) < 0.01,
    },
    {
      id: "margin",
      label: { ar: "نسبة الهامش صحيحة (نحو 39.7%)", en: "Margin % correct (about 39.7%)" },
      passed: Math.abs(a.marginPct - 39.71) < 0.2,
    },
    {
      id: "visuals",
      label: {
        ar: "مرئيات مناسبة: مؤشرات وأعمدة واتجاه وجدول تدقيق",
        en: "Fit visuals: KPI, bar, trend, audit table",
      },
      passed: hasAll(a.visuals, ["kpi", "bar", "line", "table"]) && hasNone(a.visuals, ["pie20"]),
    },
    {
      id: "slicers",
      label: { ar: "شرائح تصفية المنطقة والفترة والمنتج", en: "Region, date and product slicers" },
      passed: hasAll(a.slicers, ["region", "date", "product"]) && hasNone(a.slicers, ["password"]),
    },
    {
      id: "governance",
      label: {
        ar: "حوكمة النشر: RLS وتحديث وصلاحيات وتصنيف حساسية",
        en: "Publishing governance: RLS, refresh, roles, sensitivity",
      },
      passed:
        hasAll(a.governance, ["rls", "refresh", "workspace", "sensitivity"]) &&
        hasNone(a.governance, ["public-link"]),
    },
    {
      id: "transfer",
      label: {
        ar: "مهمة نقل دون مساعدة: إجمالي الملف الجديد وخطوة Refresh",
        en: "Unaided transfer: new-file total and Refresh step",
      },
      passed: Math.abs(a.transferTotal - 4500) < 0.01 && a.transferStep === "refresh",
    },
  ];
  const score = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);
  return { score, passed: score >= 70, checks };
}
