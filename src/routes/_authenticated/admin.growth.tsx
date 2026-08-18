import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { getGrowthStats, getTopActions, type GrowthStats, type GrowthAction } from "@/lib/growth.functions";

export const Route = createFileRoute("/_authenticated/admin/growth")({
  head: () => ({ meta: [{ title: "لوحة النمو — BMK" }, { name: "robots", content: "noindex" }] }),
  component: GrowthPage,
});

function GrowthPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const statsFn = useServerFn(getGrowthStats);
  const actionsFn = useServerFn(getTopActions);
  const [stats, setStats] = useState<GrowthStats | null>(null);
  const [actions, setActions] = useState<GrowthAction[]>([]);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    statsFn().then(setStats).catch(() => setDenied(true));
    actionsFn().then(setActions).catch(() => {});
  }, [statsFn, actionsFn]);

  if (denied) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-cream/70">
        {ar ? "هذه الصفحة متاحة للمشرفين فقط." : "This page is available to administrators only."}
      </div>
    );
  }

  const cards: Array<{ ar: string; en: string; value: number | string }> = stats
    ? [
        { ar: "المستخدمون", en: "Users", value: stats.users },
        { ar: "مستخدمون جدد (30 يوم)", en: "New users (30d)", value: stats.newUsers30d },
        { ar: "أحداث (30 يوم)", en: "Events (30d)", value: stats.events30d },
        { ar: "جلسات محاكاة", en: "Simulation starts", value: stats.simulationStarts },
        { ar: "محاكاة مكتملة", en: "Completions", value: stats.simulationCompletions },
        { ar: "الشهادات", en: "Certificates", value: stats.certificates },
        { ar: "طلبات التوظيف", en: "Applications", value: stats.applications },
        { ar: "معدل التحويل", en: "Conversion", value: `${stats.conversionRate}%` },
      ]
    : [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">{ar ? "التحليلات والنمو" : "Analytics & Growth"}</h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "مؤشرات المسار من الزائر حتى الشهادة، وأهم الإجراءات المقترحة هذا الأسبوع بناءً على إشارات فعلية."
          : "Funnel metrics from visitor to certificate, plus this week's top actions derived from real signals."}
      </p>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 mb-8">
        {cards.map((c) => (
          <div key={c.en} className="rounded-xl border border-border/50 p-4">
            <div className="text-cream/60 text-xs mb-1">{ar ? c.ar : c.en}</div>
            <div className="text-cream text-xl font-semibold">{c.value}</div>
          </div>
        ))}
        {!stats && <div className="text-cream/50 text-sm col-span-full">{ar ? "جارٍ التحميل…" : "Loading…"}</div>}
      </div>

      <h2 className="font-display text-lg text-cream mb-3">
        {ar ? "أهم 10 إجراءات هذا الأسبوع" : "Top 10 actions this week"}
      </h2>
      <ol className="space-y-2">
        {actions.map((a, i) => (
          <li key={a.key} className="rounded-xl border border-border/50 p-3 flex flex-wrap items-center gap-3">
            <span className="text-gold font-semibold">{i + 1}</span>
            <span className="text-cream/90 text-sm flex-1">{ar ? a.title_ar : a.title_en}</span>
            <span className="text-xs text-cream/60">
              {ar ? "الأثر" : "impact"}: {a.impact} · {ar ? "الجهد" : "effort"}: {a.effort} ·{" "}
              {Math.round(a.confidence * 100)}%
            </span>
          </li>
        ))}
        {actions.length === 0 && (
          <li className="text-cream/50 text-sm">{ar ? "لا توجد إجراءات مقترحة حالياً." : "No suggested actions right now."}</li>
        )}
      </ol>

      {stats && stats.topEvents.length > 0 && (
        <>
          <h2 className="font-display text-lg text-cream mt-8 mb-3">{ar ? "أكثر الأحداث" : "Top events"}</h2>
          <div className="rounded-xl border border-border/50 divide-y divide-border/40">
            {stats.topEvents.map((e) => (
              <div key={e.event_type} className="flex justify-between p-2 text-sm text-cream/85">
                <span className="font-mono text-xs">{e.event_type}</span>
                <span>{e.count}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
