import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Flame, Award, ClipboardCheck, GraduationCap, Briefcase, Star, ArrowLeft, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { LearnerNextStep } from "@/components/LearnerNextStep";
import { lessonPassed, FINAL_TASK_STATUSES, OPEN_TASK_STATUSES } from "@/lib/learning-rules";
import { Button } from "@/components/ui/button";
import { useActivityStreak } from "@/hooks/use-activity-streak";

export const Route = createFileRoute("/_authenticated/my-progress")({
  head: () => ({
    meta: [
      { title: "تقدّمي — BMK" },
      { name: "description", content: "Your assessment, training, tasks, certificates and next step in one place." },
      { property: "og:title", content: "My Learning Progress — BMK" },
      { property: "og:description", content: "Real learning results, assessed skills and certificates." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyProgress,
});

type Stats = {
  points: number;
  streak: number;
  tasksDone: number;
  tasksOpen: number;
  avgScore: number | null;
  lessons: number;
  certificates: { id: string; title_en: string | null; title_ar: string | null; issued_at: string }[];
  competencies: number;
  onboarded: boolean;
};

function MyProgress() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [s, setS] = useState<Stats | null>(null);
  const { streak: sharedStreak } = useActivityStreak();

  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const uid = u.user.id;
      const [pts, tasks, lessons, certs, comps, ob] = await Promise.all([
        supabase.from("points_ledger").select("delta,created_at").eq("user_id", uid),
        supabase.from("work_tasks").select("status,score").eq("user_id", uid),
        supabase.from("academy_progress").select("score,total").eq("user_id", uid),
        supabase.from("certificates").select("id,title_en,title_ar,issued_at").eq("user_id", uid).order("issued_at", { ascending: false }),
        supabase.from("user_competency_scores").select("id", { count: "exact", head: true }).eq("user_id", uid),
        supabase.from("user_onboarding").select("completed").eq("user_id", uid).maybeSingle(),
      ]);
      if (cancelled) return;
      for (const result of [pts, tasks, lessons, certs, comps, ob]) if (result.error) throw new Error(result.error.message);
      const p = (pts.data ?? []) as { delta: number; created_at: string }[];
      const t = (tasks.data ?? []) as { status: string; score: number | null }[];
      const done = t.filter((x) => FINAL_TASK_STATUSES.includes(x.status));
      const scored = done.filter((x) => typeof x.score === "number");
      setS({
        points: p.reduce((a, x) => a + x.delta, 0),
        streak: 0,
        tasksDone: done.length,
        tasksOpen: t.filter((x) => OPEN_TASK_STATUSES.includes(x.status)).length,
        avgScore: scored.length ? Math.round(scored.reduce((a, x) => a + (x.score ?? 0), 0) / scored.length) : null,
        lessons: (lessons.data ?? []).filter(lessonPassed).length,
        certificates: (certs.data ?? []) as Stats["certificates"],
        competencies: comps.count ?? 0,
        onboarded: !!ob.data?.completed,
      });
    })().catch(() => { if (!cancelled) setLoadError(true); });
    return () => { cancelled = true; };
  }, [retry]);

  const cards = s
    ? [
        { icon: Flame, label: ar ? "أيام متتالية" : "Day streak", value: sharedStreak },
        { icon: Star, label: ar ? "النقاط" : "Points", value: s.points },
        { icon: ClipboardCheck, label: ar ? "مهام مكتملة" : "Tasks done", value: s.tasksDone },
        { icon: Briefcase, label: ar ? "مهام مفتوحة" : "Open tasks", value: s.tasksOpen },
        { icon: GraduationCap, label: ar ? "دروس مكتملة" : "Lessons done", value: s.lessons },
        { icon: Award, label: ar ? "متوسط التقييم" : "Average score", value: s.avgScore ?? "—" },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-cream">{ar ? "تقدّمي" : "My progress"}</h1>
        <p className="text-cream/70 text-sm mt-1">
          {ar ? "التقييم والتدريب والمهام والشهادات وخطوتك التالية في مكان واحد." : "Assessment, training, tasks, certificates and your next step in one place."}
        </p>
      </div>

      <LearnerNextStep />
      {loadError && <div role="alert" className="text-sm text-destructive">{ar ? "تعذر تحميل تقدمك." : "Could not load your progress."} <Button variant="outline" onClick={() => setRetry((v) => v + 1)}>{ar ? "إعادة المحاولة" : "Retry"}</Button></div>}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {!s && !loadError
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-24 rounded-xl bg-muted/30 animate-pulse" />)
          : cards.map((c) => (
              <div key={c.label} className="rounded-xl border border-border/40 bg-card/40 p-4">
                <c.icon className="h-5 w-5 text-gold" />
                <div className="text-2xl font-bold text-cream mt-2">{c.value}</div>
                <div className="text-xs text-cream/70">{c.label}</div>
              </div>
            ))}
      </div>

      <section>
        <h2 className="font-semibold text-cream mb-3">{ar ? "شهاداتي" : "My certificates"}</h2>
        {s && s.certificates.length === 0 ? (
          <p className="text-sm text-cream/70">
            {ar ? "لم تحصل على شهادات بعد — أكمل المهام والدروس لتُصدر تلقائيًا." : "No certificates yet — complete tasks and lessons and they are issued automatically."}
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {s?.certificates.map((c) => (
              <li key={c.id} className="rounded-lg border border-border/40 bg-card/40 p-3 text-sm text-cream">
                <Award className="inline h-4 w-4 text-gold me-2" />
                {(ar ? c.title_ar : c.title_en) || c.title_en || c.title_ar}
                <span className="block text-xs text-cream/60 mt-1">{new Date(c.issued_at).toLocaleDateString(ar ? "ar" : "en")}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/certificates" className="inline-block mt-3 text-sm text-gold hover:underline">
          {ar ? "كل الشهادات" : "All certificates"}
        </Link>
      </section>

      <section className="rounded-xl border border-gold/40 bg-card/40 p-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-semibold text-cream">{ar ? "تقرير الجاهزية المهنية" : "Career readiness report"}</h2>
          <p className="text-sm text-cream/70">{ar ? "درجة شفافة من نشاطك الفعلي، قابلة للطباعة كملف PDF." : "A transparent score from your real activity, printable as a PDF."}</p>
        </div>
        <Link to="/readiness" className="rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep">
          {ar ? "عرض التقرير" : "View report"}
        </Link>
      </section>
    </div>
  );
}
