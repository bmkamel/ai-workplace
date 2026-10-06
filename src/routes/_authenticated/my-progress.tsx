import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Flame, Award, ClipboardCheck, GraduationCap, Briefcase, Star, ArrowLeft, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useActivityStreak } from "@/hooks/use-activity-streak";

export const Route = createFileRoute("/_authenticated/my-progress")({
  head: () => ({
    meta: [
      { title: "تقدّمي — BMK" },
      { name: "description", content: "Your assessment, training, tasks, certificates and next step in one place." },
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
  const [s, setS] = useState<Stats | null>(null);
  const { streak: sharedStreak } = useActivityStreak();

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const uid = u.user.id;
      const [pts, tasks, lessons, certs, comps, ob] = await Promise.all([
        supabase.from("points_ledger").select("delta,created_at").eq("user_id", uid),
        supabase.from("work_tasks").select("status,score").eq("user_id", uid),
        supabase.from("academy_progress").select("id", { count: "exact", head: true }).eq("user_id", uid),
        supabase.from("certificates").select("id,title_en,title_ar,issued_at").eq("user_id", uid).order("issued_at", { ascending: false }),
        supabase.from("user_competency_scores").select("id", { count: "exact", head: true }).eq("user_id", uid),
        supabase.from("user_onboarding").select("completed").eq("user_id", uid).maybeSingle(),
      ]);
      const p = (pts.data ?? []) as { delta: number; created_at: string }[];
      const t = (tasks.data ?? []) as { status: string; score: number | null }[];
      const done = t.filter((x) => ["completed", "reviewed", "submitted", "approved"].includes(x.status));
      const scored = done.filter((x) => typeof x.score === "number");
      setS({
        points: p.reduce((a, x) => a + x.delta, 0),
        streak: 0,
        tasksDone: done.length,
        tasksOpen: t.length - done.length,
        avgScore: scored.length ? Math.round(scored.reduce((a, x) => a + (x.score ?? 0), 0) / scored.length) : null,
        lessons: lessons.count ?? 0,
        certificates: (certs.data ?? []) as Stats["certificates"],
        competencies: comps.count ?? 0,
        onboarded: !!ob.data?.completed,
      });
    })();
  }, []);

  const next = !s
    ? null
    : !s.onboarded
      ? { to: "/onboarding" as const, ar: "أكمل الإعداد الأولي", en: "Finish onboarding" }
      : s.competencies === 0
        ? { to: "/assessment" as const, ar: "قم بالتقييم لمعرفة مستواك", en: "Take the assessment to find your level" }
        : s.lessons < 3
          ? { to: "/academies" as const, ar: "تابع خطتك التدريبية في الأكاديميات", en: "Continue your training plan in the academies" }
          : { to: "/workspace" as const, ar: "اعمل يومًا في الشركة الافتراضية", en: "Work a day in the virtual company" };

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

      {next && (
        <Link to={next.to} className="flex items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-gold/10 p-5 hover:bg-gold/15">
          <div>
            <div className="text-xs text-gold">{ar ? "خطوتك التالية" : "Your next step"}</div>
            <div className="text-lg font-semibold text-cream mt-1">{ar ? next.ar : next.en}</div>
          </div>
          <Arrow className="h-5 w-5 text-gold shrink-0" />
        </Link>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {!s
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
    </div>
  );
}
