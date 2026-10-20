import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Printer, RefreshCw } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { getReadinessData } from "@/lib/learner-summary.functions";
import { computeReadiness, type ReadinessResult } from "@/lib/readiness";

export const Route = createFileRoute("/_authenticated/readiness")({
  head: () => ({
    meta: [
      { title: "تقرير الجاهزية المهنية — BMK" },
      { name: "description", content: "Career readiness report based on your real assessment, lessons, tasks and certificates — printable as PDF." },
      { property: "og:title", content: "Career Readiness Report — BMK" },
      { property: "og:description", content: "A transparent readiness score built only from your actual platform activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReadinessPage,
});

type Data = Awaited<ReturnType<typeof getReadinessData>>;

const BAND_LABEL: Record<ReadinessResult["band"], { ar: string; en: string }> = {
  start: { ar: "في البداية", en: "Getting started" },
  building: { ar: "في طور البناء", en: "Building readiness" },
  ready: { ar: "جاهز مهنيًا", en: "Professionally ready" },
};

function ReadinessPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setData(await getReadinessData());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await getReadinessData();
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const r: ReadinessResult | null = data ? computeReadiness(data) : null;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10" dir={ar ? "rtl" : "ltr"}>
      <div className="flex items-start justify-between gap-4 flex-wrap print:hidden">
        <div>
          <h1 className="font-display text-3xl font-bold text-cream">{ar ? "تقرير الجاهزية المهنية" : "Career Readiness Report"}</h1>
          <p className="mt-2 text-sm text-cream/70">
            {ar
              ? "درجة شفافة تُحسب فقط من نشاطك الفعلي: التقييم، الدروس، المهام، والشهادات. لا توجد بيانات مختلقة."
              : "A transparent score computed only from your actual activity: assessment, lessons, tasks and certificates. No invented data."}
          </p>
        </div>
        {r && (
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep">
            <Printer className="h-4 w-4" />{ar ? "طباعة / حفظ PDF" : "Print / Save PDF"}
          </button>
        )}
      </div>

      {loading && <p className="mt-10 text-cream/60">{ar ? "جارٍ تحميل بياناتك…" : "Loading your data…"}</p>}
      {error && (
        <div className="mt-10 rounded-xl border border-destructive/50 p-4 text-sm text-destructive">
          <p>{ar ? "تعذر تحميل التقرير:" : "Could not load the report:"} {error}</p>
          <button onClick={load} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border/60 px-4 py-2 text-cream hover:border-gold">
            <RefreshCw className="h-4 w-4" />{ar ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      )}

      {r && data && (
        <article className="mt-8 rounded-2xl border border-border/40 bg-card/40 p-6 print:border-0 print:bg-white print:text-black">
          <header className="border-b border-border/40 pb-4 print:border-gray-300">
            <h2 className="text-xl font-bold text-cream print:text-black">BMK — {ar ? "تقرير الجاهزية المهنية" : "Career Readiness Report"}</h2>
            <p className="mt-1 text-sm text-cream/60 print:text-gray-600">
              {ar ? "التاريخ" : "Date"}: {today}
              {data.target && <> · {ar ? "الدور المستهدف" : "Target role"}: {data.target}</>}
            </p>
          </header>

          <div className="mt-6 flex items-center gap-6 flex-wrap">
            <div className="text-center">
              <div className="text-5xl font-bold text-gold print:text-black">{r.score}</div>
              <div className="text-xs text-cream/60 print:text-gray-600">/ 100</div>
            </div>
            <div>
              <div className="text-lg font-semibold text-cream print:text-black">{ar ? BAND_LABEL[r.band].ar : BAND_LABEL[r.band].en}</div>
              <p className="text-sm text-cream/70 print:text-gray-700 max-w-md">
                {r.band === "ready"
                  ? (ar ? "نشاطك يغطي التقييم والتعلم والتطبيق والاعتماد — جاهز لإرفاق التقرير بسيرتك." : "Your activity covers assessment, learning, practice and credentials — ready to attach to your CV.")
                  : r.band === "building"
                    ? (ar ? "أساس جيد؛ أكمل الدروس والمهام المتبقية لرفع الدرجة." : "A solid base; finish the remaining lessons and tasks to raise the score.")
                    : (ar ? "ابدأ بالتقييم ثم خطة التدريب لبناء درجتك خطوة بخطوة." : "Start with the assessment, then the training plan, to build your score step by step.")}
              </p>
            </div>
          </div>

          <table className="mt-6 w-full text-sm text-cream print:text-black">
            <thead className="text-cream/60 print:text-gray-600">
              <tr>
                <th className="p-2 text-start font-medium">{ar ? "المكوّن" : "Component"}</th>
                <th className="p-2 text-end font-medium">{ar ? "التحقق" : "Evidence"}</th>
                <th className="p-2 text-end font-medium">{ar ? "النقاط" : "Points"}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border/30 print:border-gray-200">
                <td className="p-2">{ar ? "التقييم (سيرة ذاتية أو مهارات)" : "Assessment (CV or skills)"}</td>
                <td className="p-2 text-end">{r.parts.assessment > 0 ? (ar ? "مكتمل" : "Done") : (ar ? "لم يبدأ" : "Not started")}</td>
                <td className="p-2 text-end font-semibold">{r.parts.assessment}/20</td>
              </tr>
              <tr className="border-t border-border/30 print:border-gray-200">
                <td className="p-2">{ar ? "الدروس المجتازة (≥70%)" : "Lessons passed (≥70%)"}</td>
                <td className="p-2 text-end">{r.lessonsPassed}/{r.lessonsTotal}</td>
                <td className="p-2 text-end font-semibold">{r.parts.lessons}/30</td>
              </tr>
              <tr className="border-t border-border/30 print:border-gray-200">
                <td className="p-2">{ar ? "مهام العمل المنجزة" : "Work tasks completed"}</td>
                <td className="p-2 text-end">{r.tasksDone}/{r.tasksTotal}</td>
                <td className="p-2 text-end font-semibold">{r.parts.tasks}/30</td>
              </tr>
              <tr className="border-t border-border/30 print:border-gray-200">
                <td className="p-2">{ar ? "الشهادات" : "Certificates"}</td>
                <td className="p-2 text-end">{data.certificates}</td>
                <td className="p-2 text-end font-semibold">{r.parts.credentials}/20</td>
              </tr>
            </tbody>
          </table>

          <p className="mt-6 text-xs text-cream/50 print:text-gray-500">
            {ar
              ? "هذا التقرير يلخص نشاطك التدريبي على منصة BMK فقط، وليس شهادة أكاديمية أو اعتمادًا مهنيًا."
              : "This report summarizes your training activity on the BMK platform only; it is not an academic degree or a professional certification."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            <Link to="/my-progress" className="rounded-xl border border-border/60 px-4 py-2 text-sm text-cream hover:border-gold">{ar ? "تقدمي" : "My progress"}</Link>
            <Link to="/journey" className="rounded-xl border border-border/60 px-4 py-2 text-sm text-cream hover:border-gold">{ar ? "رحلتي التدريبية" : "My journey"}</Link>
            <Link to="/certificates" className="rounded-xl border border-border/60 px-4 py-2 text-sm text-cream hover:border-gold">{ar ? "شهاداتي" : "My certificates"}</Link>
          </div>
        </article>
      )}
    </div>
  );
}
