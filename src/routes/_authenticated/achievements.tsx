import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Trophy, FileCheck2 } from "lucide-react";
import { achievementProgress } from "@/lib/thin-routes";

export const Route = createFileRoute("/_authenticated/achievements")({
  head: () => ({ meta: [{ title: "إنجازاتي — BMK" }] }),
  component: AchievementsPage,
});

type AchType = { code: string; name_en: string; name_ar: string; category: string; unit: string };
type AchRow = {
  achievement_code: string;
  amount: number;
  evidence_type: string | null;
  evidence_ref: string | null;
  occurred_at: string;
};

function AchievementsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [types, setTypes] = useState<AchType[]>([]);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [latest, setLatest] = useState<Record<string, AchRow>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: t } = await supabase.from("achievement_types").select("*").order("category");
      setTypes((t ?? []) as AchType[]);
      const { data: rows } = await supabase
        .from("user_achievements")
        .select("achievement_code, amount, evidence_type, evidence_ref, occurred_at")
        .order("occurred_at", { ascending: false });
      const sums: Record<string, number> = {};
      const last: Record<string, AchRow> = {};
      ((rows ?? []) as AchRow[]).forEach((r) => {
        sums[r.achievement_code] = (sums[r.achievement_code] ?? 0) + Number(r.amount);
        if (!last[r.achievement_code]) last[r.achievement_code] = r;
      });
      setTotals(sums);
      setLatest(last);
      setLoading(false);
    })();
  }, []);

  const byCategory = types.reduce<Record<string, AchType[]>>((acc, t) => {
    (acc[t.category] ??= []).push(t); return acc;
  }, {});
  const started = Object.values(totals).some((v) => v > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إنجازاتي القائمة على الأدلة" : "Evidence-Based Achievements"}</h1>
      </div>
      <p className="text-cream/70 text-sm mb-2">
        {ar
          ? "كل إنجاز موثق ببيانات حقيقية من نشاطك داخل المنصة، ولكل نوع مستوى وعتبة تالية واضحة. يساعدك مساعدك الذكي على اختيار الخطوة التالية بناءً على أقرب عتبة."
          : "Every achievement is backed by real activity in BMK, with a clear level and next threshold per type. Your smart assistant helps you pick the next step from the nearest threshold."}
      </p>
      <Link to="/transcript" className="inline-flex items-center gap-1 text-xs text-gold hover:underline mb-8">
        <FileCheck2 className="h-3.5 w-3.5" />
        {ar ? "عرض سجل الأدلة وشهادة الخبرة" : "View evidence transcript & experience certificate"}
      </Link>

      {!loading && !started && (
        <div className="border border-cream/10 rounded-lg p-8 text-center mb-8">
          <p className="text-cream/70 text-sm mb-3">
            {ar
              ? "لم تسجل إنجازات بعد. ابدأ بمهمة واحدة مقيّمة من لوحة التحكم، وسيظهر تقدمك هنا فوراً مع مستواك والعتبة التالية."
              : "No achievements recorded yet. Start with one assessed task from the dashboard and your progress, level and next threshold will appear here."}
          </p>
          <Link to="/dashboard" className="inline-block text-xs px-4 py-2 bg-gold text-navy rounded font-semibold">
            {ar ? "الذهاب إلى لوحة التحكم" : "Go to dashboard"}
          </Link>
        </div>
      )}

      {Object.entries(byCategory).map(([cat, list]) => (
        <div key={cat} className="mb-8">
          <h2 className="text-sm uppercase tracking-wider text-gold mb-3">{cat}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {list.map((t) => {
              const v = totals[t.code] ?? 0;
              const p = achievementProgress(v);
              const ev = latest[t.code];
              return (
                <div key={t.code} className="rounded-xl border border-border/40 bg-card/40 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm text-cream/70">{ar ? t.name_ar : t.name_en}</div>
                    <span className="text-[10px] px-2 py-0.5 bg-gold/15 text-gold rounded whitespace-nowrap">
                      {ar ? p.levelName.ar : p.levelName.en}
                    </span>
                  </div>
                  <div className="font-display text-3xl text-gold mt-1">{v}</div>
                  <div className="text-xs text-cream/50">{t.unit}</div>
                  <div className="mt-3 h-1.5 rounded bg-cream/10 overflow-hidden">
                    <div className="h-full bg-gold" style={{ width: `${p.percentToNext}%` }} />
                  </div>
                  <div className="text-[11px] text-cream/50 mt-1">
                    {p.nextThreshold === null
                      ? ar ? "بلغت أعلى عتبة في هذا النوع." : "Highest threshold reached for this type."
                      : ar
                        ? `تبقى ${p.remaining} للوصول إلى عتبة ${p.nextThreshold}.`
                        : `${p.remaining} to go to reach the ${p.nextThreshold} threshold.`}
                  </div>
                  {ev && (
                    <div className="text-[11px] text-cream/40 mt-2">
                      {ar ? "أحدث دليل" : "Latest evidence"}: {ev.evidence_type ?? "—"}
                      {ev.evidence_ref ? ` · ${ev.evidence_ref}` : ""} ·{" "}
                      {new Date(ev.occurred_at).toLocaleDateString(ar ? "ar-EG" : "en-GB")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
