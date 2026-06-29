import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getMyInsights } from "@/lib/analytics.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { Award, Flame, Activity, Sparkles, AlertCircle, CheckCircle2, Info } from "lucide-react";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({ meta: [{ title: "Insights — BMK" }] }),
  component: InsightsPage,
});

type Payload = Awaited<ReturnType<typeof getMyInsights>>;

function InsightsPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const fn = useServerFn(getMyInsights);
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => { try { setData(await fn()); } finally { setLoading(false); } })(); }, [fn]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8 text-cream/60">Loading…</div>;
  if (!data) return <div className="max-w-5xl mx-auto px-4 py-8 text-cream/60">—</div>;

  const max = Math.max(1, ...data.xpByDay.map((d) => d.xp));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">ANALYTICS & INSIGHTS</span>
        <h1 className="font-display text-2xl text-cream flex items-center gap-2"><Sparkles className="h-6 w-6 text-gold" /> {ar ? "تحليلات ورؤى شخصية" : "Your insights"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "نشاطك خلال آخر 30 يوماً مع توصيات ذكية." : "Your last 30 days of activity with AI-driven recommendations."}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat icon={<Award className="h-4 w-4" />} label={ar ? "نقاط XP" : "XP"} value={data.totals.xp} accent="text-gold" />
        <Stat icon={<Flame className="h-4 w-4" />} label={ar ? "سلسلة" : "Streak"} value={`${data.totals.streak}d`} accent="text-orange-400" />
        <Stat icon={<Activity className="h-4 w-4" />} label={ar ? "أحداث" : "Events"} value={data.totals.events} accent="text-emerald-400" />
        <Stat icon={<Activity className="h-4 w-4" />} label={ar ? "قيود ERP" : "JEs posted"} value={data.totals.journalEntries} accent="text-sky-400" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/40 bg-card/40 p-4">
          <h3 className="font-display text-cream mb-3">{ar ? "نقاط XP خلال 14 يوماً" : "XP — last 14 days"}</h3>
          <div className="flex items-end gap-1 h-32">
            {data.xpByDay.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1" title={`${d.date}: ${d.xp} XP`}>
                <div className="w-full bg-gold/70 rounded-t" style={{ height: `${(d.xp / max) * 100}%`, minHeight: d.xp > 0 ? "4px" : "1px" }} />
                <span className="text-[8px] text-cream/40 font-mono">{d.date.slice(-2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border/40 bg-card/40 p-4">
          <h3 className="font-display text-cream mb-3">{ar ? "أكثر الأنشطة" : "Top activities"}</h3>
          {data.byCategory.length === 0 ? <div className="text-cream/50 text-sm">—</div> : (
            <ul className="space-y-2 text-sm">
              {data.byCategory.map(([cat, n]) => (
                <li key={cat}>
                  <div className="flex justify-between text-cream/80"><span>{cat}</span><span className="text-cream/60">{n}</span></div>
                  <div className="h-1.5 rounded bg-card mt-1"><div className="h-full bg-gold/60 rounded" style={{ width: `${Math.min(100, (n as number) / data.byCategory[0][1] as number * 100)}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid sm:grid-cols-3 gap-3">
        <Stat label={ar ? "مقابلات" : "Interviews"} value={data.totals.interviews} />
        <Stat label={ar ? "عقود" : "Contracts"} value={data.totals.contracts} />
        <Stat label={ar ? "دروس مكتملة" : "Lessons done"} value={data.totals.lessonsCompleted} />
      </div>

      <div className="mt-8">
        <h3 className="font-display text-cream mb-3 flex items-center gap-2"><Sparkles className="h-4 w-4 text-gold" /> {ar ? "توصيات ذكية" : "AI recommendations"}</h3>
        {data.insights.length === 0 ? (
          <div className="rounded-xl border border-border/40 bg-card/40 p-4 text-cream/60 text-sm">{ar ? "لا توجد توصيات حالياً — أنت في المسار الصحيح!" : "No recommendations — you're on track!"}</div>
        ) : (
          <ul className="space-y-2">
            {data.insights.map((i, idx) => {
              const Icon = i.type === "win" ? CheckCircle2 : i.type === "warn" ? AlertCircle : Info;
              const color = i.type === "win" ? "text-emerald-400 border-emerald-500/40" : i.type === "warn" ? "text-orange-400 border-orange-500/40" : "text-sky-400 border-sky-500/40";
              return (
                <li key={idx} className={`rounded-xl border ${color} bg-card/40 p-3 text-sm text-cream flex items-start gap-2`}>
                  <Icon className={`h-4 w-4 mt-0.5 ${color.split(" ")[0]}`} />
                  <span>{ar ? i.msg_ar : i.msg_en}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ icon, label, value, accent }: { icon?: React.ReactNode; label: string; value: React.ReactNode; accent?: string }) {
  return (
    <div className="rounded-xl border border-border/40 bg-card/40 p-3">
      <div className="text-[10px] uppercase tracking-wider text-cream/50 flex items-center gap-1">{icon}{label}</div>
      <div className={`text-2xl font-display mt-1 ${accent ?? "text-cream"}`}>{value}</div>
    </div>
  );
}
