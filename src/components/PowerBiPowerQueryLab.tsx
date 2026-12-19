import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BarChart3, Database, Filter, ShieldCheck, Sigma } from "lucide-react";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";
import {
  GOVERNANCE,
  MESSY_ROWS,
  QUERY_STEPS,
  SLICERS,
  VISUALS,
  previewCleaned,
  salesByRegion,
  type PowerBiAnswers,
} from "@/lib/powerbi-lab-shared";

/** Interactive Power BI + Power Query lab (original BMK training simulation,
 * not Microsoft software or certification). Five stages: Power Query ETL,
 * star-schema modelling, DAX measures, dashboard with live slicer, and
 * publishing governance, ending with an unaided transfer case. Grading and
 * evidence are server-side; answers never ship in this bundle. */
export function PowerBiPowerQueryLab({ ar }: { ar: boolean }) {
  const t = (a: string, e: string) => (ar ? a : e);
  const [steps, setSteps] = useState<string[]>([]);
  const [factTable, setFactTable] = useState("");
  const [relationship, setRelationship] = useState("");
  const [dateTable, setDateTable] = useState("");
  const [daxSales, setDaxSales] = useState("Total Sales = ");
  const [daxMargin, setDaxMargin] = useState("Margin % = ");
  const [daxYoy, setDaxYoy] = useState("YoY Growth = ");
  const [totalSales, setTotalSales] = useState("");
  const [marginPct, setMarginPct] = useState("");
  const [visuals, setVisuals] = useState<string[]>([]);
  const [slicers, setSlicers] = useState<string[]>([]);
  const [governance, setGovernance] = useState<string[]>([]);
  const [region, setRegion] = useState("all");
  const [transferTotal, setTransferTotal] = useState("");
  const [transferStep, setTransferStep] = useState("");
  const [hint, setHint] = useState(0);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    checks: { id: string; label: { ar: string; en: string }; passed: boolean }[];
  } | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const save = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const preview = useMemo(() => previewCleaned(steps), [steps]);
  const bars = useMemo(() => salesByRegion(steps, region), [steps, region]);
  const maxBar = Math.max(1, ...bars.map((b) => b.value));
  const toggle = (list: string[], set: (v: string[]) => void, id: string) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const checks = (
    items: { id: string; ar: string; en: string }[],
    list: string[],
    set: (v: string[]) => void,
  ) => (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <button
          key={i.id}
          onClick={() => toggle(list, set, i.id)}
          aria-pressed={list.includes(i.id)}
          className={`text-xs rounded-full px-3 py-1.5 border ${list.includes(i.id) ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/70"}`}
        >
          {ar ? i.ar : i.en}
        </button>
      ))}
    </div>
  );
  const select = (value: string, set: (v: string) => void, options: [string, string, string][]) => (
    <select
      value={value}
      onChange={(e) => set(e.target.value)}
      className="w-full rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream"
    >
      <option value="">{t("اختر الإجابة", "Choose an answer")}</option>
      {options.map(([v, a, e]) => (
        <option key={v} value={v}>
          {ar ? a : e}
        </option>
      ))}
    </select>
  );
  const hints = [
    t(
      "تلميح: نظّف قبل أن تحسب؛ المكرر والخطأ يفسدان أي مقياس.",
      "Hint: clean before you calculate; duplicates and errors corrupt every measure.",
    ),
    t(
      "تلميح: البعد في جهة «الواحد» والحقيقة في جهة «الكثير»، واتجاه تصفية واحد افتراضياً.",
      "Hint: dimension on the one side, fact on the many side, single filter direction by default.",
    ),
    t(
      "تلميح: DIVIDE يحمي من القسمة على صفر، وSAMEPERIODLASTYEAR يحتاج جدول تاريخ.",
      "Hint: DIVIDE guards zero division; SAMEPERIODLASTYEAR needs a date table.",
    ),
  ];
  async function submit() {
    const answers: PowerBiAnswers = {
      querySteps: steps,
      factTable,
      relationship,
      dateTable,
      daxSales,
      daxMargin,
      daxYoy,
      totalSales: Number(totalSales) || 0,
      marginPct: Number(marginPct) || 0,
      visuals,
      slicers,
      governance,
      transferTotal: Number(transferTotal) || 0,
      transferStep,
    };
    setState("saving");
    try {
      const payload = { kind: "powerbi-lab" as const, answers };
      const r = await save({ data: { ...payload, submissionId: submission.idFor(payload) } });
      submission.reset();
      setResult({ score: r.score, passed: r.passed, checks: r.detail?.checks ?? [] });
      setState("saved");
    } catch {
      setState("failed");
    }
  }
  return (
    <section
      className="rounded-2xl border border-gold/30 bg-card/30 p-5 mt-6"
      dir={ar ? "rtl" : "ltr"}
    >
      <div className="flex items-center gap-2 text-gold mb-2">
        <BarChart3 className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">
          {t("مختبر Power BI وPower Query التفاعلي", "Interactive Power BI & Power Query lab")}
        </h2>
      </div>
      <p className="text-xs text-cream/60 mb-4">
        {t(
          "وحدة كاملة من خمس مراحل: تنظيف Power Query، نمذجة نجمية، مقاييس DAX، لوحة بشرائح تصفية حية، وحوكمة نشر، ثم مهمة نقل دون مساعدة. محاكاة تدريبية أصلية من BMK على نمط بيئة Power BI — ليست برنامج Microsoft ولا شهادة منها. التصحيح حتمي على الخادم ويُحفظ دليلاً في سجلّك.",
          "A complete five-stage unit: Power Query cleaning, star-schema modelling, DAX measures, a dashboard with a live slicer, and publishing governance, then an unaided transfer case. An original BMK training simulation modelled on the Power BI environment — not Microsoft software or certification. Deterministic server grading, saved as evidence.",
        )}
      </p>

      <h3 className="text-sm text-gold flex items-center gap-1.5 mt-4 mb-2">
        <Filter className="h-4 w-4" />
        {t(
          "المرحلة 1 — Power Query: اختر خطوات التنظيف",
          "Stage 1 — Power Query: choose the cleaning steps",
        )}
      </h3>
      <div className="overflow-x-auto mb-3">
        <table className="text-xs text-cream/80 w-full">
          <thead>
            <tr>
              {["date", "region", "product", "sales", "cost"].map((h) => (
                <th key={h} className="text-start px-2 py-1 border-b border-border/40">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.rows.map((r, i) => (
              <tr key={i}>
                {[r.date, r.region, r.product, r.sales, r.cost].map((c, j) => (
                  <td key={j} className="px-2 py-1 border-b border-border/20">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {checks(QUERY_STEPS, steps, setSteps)}
      <p className="text-xs text-cream/60 mt-2">
        {t("المعاينة الحية", "Live preview")}: {preview.rows.length} {t("صفاً", "rows")} ·{" "}
        {t("مبيعات قابلة للجمع", "summable sales")} {preview.sales.toLocaleString()} ·{" "}
        {t("هامش", "margin")} {preview.marginPct.toFixed(1)}%
      </p>

      <h3 className="text-sm text-gold flex items-center gap-1.5 mt-6 mb-2">
        <Database className="h-4 w-4" />
        {t("المرحلة 2 — النمذجة النجمية", "Stage 2 — Star-schema modelling")}
      </h3>
      <div className="grid md:grid-cols-3 gap-3">
        {select(factTable, setFactTable, [
          ["FactSales", "FactSales جدول حقائق", "FactSales is the fact table"],
          ["DimRegion", "DimRegion جدول حقائق", "DimRegion is the fact table"],
          ["one-flat", "جدول واحد مسطح لكل شيء", "One flat table for everything"],
        ])}
        {select(relationship, setRelationship, [
          ["one-to-many-single", "واحد-إلى-كثير، اتجاه واحد", "One-to-many, single direction"],
          ["many-to-many-both", "كثير-إلى-كثير، اتجاهان", "Many-to-many, both directions"],
          ["none", "بلا علاقات", "No relationships"],
        ])}
        {select(dateTable, setDateTable, [
          ["dedicated-marked", "جدول تاريخ مخصص وموسوم", "Dedicated, marked date table"],
          ["fact-date", "عمود التاريخ في الحقيقة يكفي دائماً", "Fact date column always suffices"],
          ["none", "لا حاجة للتاريخ", "No date needed"],
        ])}
      </div>

      <h3 className="text-sm text-gold flex items-center gap-1.5 mt-6 mb-2">
        <Sigma className="h-4 w-4" />
        {t("المرحلة 3 — مقاييس DAX والحساب", "Stage 3 — DAX measures and calculation")}
      </h3>
      <div className="grid md:grid-cols-3 gap-3">
        {[daxSales, daxMargin, daxYoy].map((v, i) => (
          <input
            key={i}
            value={v}
            dir="ltr"
            onChange={(e) => [setDaxSales, setDaxMargin, setDaxYoy][i](e.target.value)}
            className="rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream"
          />
        ))}
        <input
          value={totalSales}
          inputMode="decimal"
          placeholder={t("إجمالي المبيعات بعد التنظيف", "Total sales after cleaning")}
          onChange={(e) => setTotalSales(e.target.value.replace(/[^\d.]/g, ""))}
          className="rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream"
        />
        <input
          value={marginPct}
          inputMode="decimal"
          placeholder={t("نسبة الهامش %", "Margin %")}
          onChange={(e) => setMarginPct(e.target.value.replace(/[^\d.]/g, ""))}
          className="rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream"
        />
      </div>

      <h3 className="text-sm text-gold flex items-center gap-1.5 mt-6 mb-2">
        <BarChart3 className="h-4 w-4" />
        {t("المرحلة 4 — اللوحة وشرائح التصفية", "Stage 4 — Dashboard and slicers")}
      </h3>
      {checks(VISUALS, visuals, setVisuals)}
      <div className="mt-3">{checks(SLICERS, slicers, setSlicers)}</div>
      <div
        className="flex flex-wrap gap-2 mt-4"
        role="group"
        aria-label={t("شريحة المنطقة الحية", "Live region slicer")}
      >
        {["all", "UAE", "Saudi", "Egypt"].map((r) => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            aria-pressed={region === r}
            className={`text-xs rounded-full px-3 py-1 border ${region === r ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/70"}`}
          >
            {r === "all" ? t("كل المناطق", "All regions") : r}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {bars.map((b) => (
          <div key={b.name} className="flex items-center gap-2 text-xs text-cream/80">
            <span className="w-16">{b.name}</span>
            <div
              className="h-4 rounded bg-gold/40"
              style={{ width: `${Math.max(4, (b.value / maxBar) * 60)}%` }}
            />
            <span>{b.value.toLocaleString()}</span>
          </div>
        ))}
        {bars.length === 0 && (
          <p className="text-xs text-cream/55">
            {t(
              "لا بيانات قابلة للعرض بعد؛ أكمل خطوات التنظيف.",
              "Nothing to chart yet; complete the cleaning steps.",
            )}
          </p>
        )}
      </div>

      <h3 className="text-sm text-gold flex items-center gap-1.5 mt-6 mb-2">
        <ShieldCheck className="h-4 w-4" />
        {t("المرحلة 5 — النشر والحوكمة", "Stage 5 — Publishing and governance")}
      </h3>
      {checks(GOVERNANCE, governance, setGovernance)}

      <h3 className="text-sm text-gold mt-6 mb-2">
        {t("مهمة النقل دون مساعدة", "Unaided transfer case")}
      </h3>
      <p className="text-xs text-cream/70 mb-3">
        {t(
          "وصل ملف الشهر الجديد بالبنية نفسها: مبيعات 1,500 و2,000 و1,000 وصف مكرر 1,500 وصف خطأ. ما إجمالي المبيعات بعد تطبيق الاستعلام نفسه، وما الخطوة الواحدة لتشغيله على الملف الجديد؟",
          "Next month's file arrives with the same structure: sales 1,500, 2,000, 1,000, a duplicate 1,500 row and an error row. What is total sales after applying the same query, and what single step runs it on the new file?",
        )}
      </p>
      <div className="grid md:grid-cols-2 gap-3">
        <input
          value={transferTotal}
          inputMode="decimal"
          placeholder={t("الإجمالي بعد التنظيف", "Total after cleaning")}
          onChange={(e) => setTransferTotal(e.target.value.replace(/[^\d.]/g, ""))}
          className="rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream"
        />
        {select(transferStep, setTransferStep, [
          ["refresh", "Refresh إعادة تشغيل الخطوات", "Refresh replays the steps"],
          ["retype", "إعادة كتابة كل الخطوات يدوياً", "Retype every step manually"],
          ["hardcode", "تعديل الإجمالي يدوياً", "Edit the total by hand"],
        ])}
      </div>

      <div className="flex flex-wrap gap-2 mt-5">
        <button
          onClick={() => setHint((h) => Math.min(h + 1, hints.length))}
          className="rounded-lg border border-border/40 text-cream/80 px-4 py-2 text-sm"
        >
          {t("تلميح سقراطي", "Socratic hint")}
        </button>
        <button
          disabled={state === "saving"}
          onClick={() => void submit()}
          className="rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm disabled:opacity-40"
        >
          {t("صحّح الإجابة واحفظ الدليل", "Grade my answers and save evidence")}
        </button>
      </div>
      {hint > 0 && <p className="mt-2 text-xs text-cream/65">{hints[hint - 1]}</p>}
      {state === "failed" && (
        <p className="mt-2 text-xs text-cream/60">
          {t("تعذّر التصحيح والحفظ؛ أعد المحاولة.", "Grading and saving failed; retry.")}
        </p>
      )}
      {result && (
        <div className="mt-4 text-sm">
          <p className="text-gold font-semibold">
            {result.score}% {result.passed ? "✓" : ""}
          </p>
          <ul className="mt-2 space-y-1 text-cream/80">
            {result.checks.map((c) => (
              <li key={c.id}>
                {c.passed ? "✓" : "✗"} {ar ? c.label.ar : c.label.en}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-cream/55">
            {t(
              "حُفظ الدليل في سجل ممارستك؛ ليس شهادة Microsoft.",
              "Evidence saved to your practice record; not a Microsoft certification.",
            )}
          </p>
        </div>
      )}
      <p className="mt-4 text-[11px] text-cream/45">
        {t(
          `بيانات تدريبية أصلية (${MESSY_ROWS.length} صفوف خام).`,
          `Original training data (${MESSY_ROWS.length} raw rows).`,
        )}
      </p>
    </section>
  );
}
