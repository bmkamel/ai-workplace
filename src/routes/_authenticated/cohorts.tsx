import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Calendar, Users, Trophy } from "lucide-react";
import { toast } from "sonner";
import { cohortSeats, type RankedRow } from "@/lib/thin-routes";
import { getCohortStats, leaveCohort, enrollCohort } from "@/lib/thin-routes.functions";

export const Route = createFileRoute("/_authenticated/cohorts")({
  head: () => ({ meta: [{ title: "الأفواج التدريبية — BMK" }] }),
  component: CohortsPage,
});

type Cohort = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number | null;
  curriculum_slug: string | null;
};
type Stats = {
  cohortId: string;
  enrolled: number | null;
  leaderboard: RankedRow[];
  myRank: number | null;
};

function CohortsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchStats = useServerFn(getCohortStats);
  const leaveFn = useServerFn(leaveCohort);
  const enrollFn = useServerFn(enrollCohort);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [stats, setStats] = useState<Record<string, Stats>>({});
  const [joined, setJoined] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("live_cohorts").select("*").order("starts_at");
    const list = (data ?? []) as Cohort[];
    setCohorts(list);
    const { data: mine } = await supabase.from("cohort_enrollments").select("cohort_id");
    setJoined(new Set(((mine ?? []) as { cohort_id: string }[]).map((r) => r.cohort_id)));
    if (list.length > 0) {
      try {
        const { stats: rows } = await fetchStats({ data: { cohortIds: list.map((c) => c.id) } });
        setStats(Object.fromEntries(rows.map((s) => [s.cohortId, s])));
      } catch {
        /* seat counts stay hidden rather than guessed */
      }
    }
  }, [fetchStats]);

  useEffect(() => { void load(); }, [load]);

  async function enroll(c: Cohort) {
    setBusy(c.id);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setBusy(null); return; }
    const seats = cohortSeats(c.capacity, stats[c.id]?.enrolled ?? 0);
    if (seats.full) {
      toast.error(ar ? "اكتملت مقاعد هذا الفوج." : "This cohort is full.");
      setBusy(null);
      return;
    }
    let error: Error | null = null;
    try { await enrollFn({ data: { cohortId: c.id } }); } catch (e) { error = e as Error; }
    setBusy(null);
    if (error) toast.error(error.message);
    else {
      toast.success(ar ? "تم الانضمام إلى الفوج." : "Joined the cohort.");
      void load();
    }
  }

  async function leave(id: string) {
    setBusy(id);
    try {
      await leaveFn({ data: { cohortId: id } });
      toast.success(ar ? "غادرت الفوج." : "You left the cohort.");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <Users className="h-6 w-6 text-gold" /> {ar ? "الأفواج التدريبية المباشرة" : "Live Cohorts"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "دورات جماعية بمواعيد محددة ومقاعد محدودة، مع لوحة متصدرين أسبوعية حقيقية من نقاط خبرة المشاركين. يرشدك مساعدك الذكي إلى الفوج المناسب لمستواك."
          : "Scheduled group bootcamps with limited seats and a real weekly leaderboard from participants' XP. Your smart assistant guides you to the cohort that fits your level."}
      </p>

      {cohorts.length === 0 ? (
        <div className="text-cream/60 text-sm border border-cream/10 rounded-lg p-8 text-center">
          <p className="mb-3">
            {ar
              ? "لا توجد أفواج مجدولة حالياً. تابع تقدمك الفردي من لوحة التحكم، وستظهر الأفواج هنا فور جدولتها بمقاعدها ومواعيدها."
              : "No cohorts are scheduled yet. Keep progressing from your dashboard; cohorts will appear here with seats and dates as soon as they are scheduled."}
          </p>
          <Link to="/dashboard" className="inline-block text-xs px-4 py-2 bg-gold text-navy rounded font-semibold">
            {ar ? "الذهاب إلى لوحة التحكم" : "Go to dashboard"}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {cohorts.map((c) => {
            const s = stats[c.id];
            const seats = cohortSeats(c.capacity, s?.enrolled ?? 0);
            const isJoined = joined.has(c.id);
            return (
              <article key={c.id} className="border border-cream/10 rounded-lg p-4 bg-navy/30">
                <h3 className="text-cream font-semibold">{c.title}</h3>
                <p className="text-cream/60 text-xs mt-1">{c.description}</p>
                <div className="text-[11px] text-cream/50 mt-2 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />{" "}
                  {new Date(c.starts_at).toLocaleDateString(ar ? "ar-EG" : "en-GB")} →{" "}
                  {new Date(c.ends_at).toLocaleDateString(ar ? "ar-EG" : "en-GB")}
                </div>
                {c.curriculum_slug && (
                  <div className="text-[11px] text-cream/50 mt-1">
                    {ar ? "المنهج" : "Curriculum"}: {c.curriculum_slug}
                  </div>
                )}
                {s && (
                  <div className="mt-3">
                    <div className="text-[11px] text-cream/60">
                      {seats.capacity === null
                        ? ar ? `المنضمون: ${seats.enrolled}` : `Enrolled: ${seats.enrolled}`
                        : ar
                          ? `المقاعد: ${seats.enrolled}/${seats.capacity} — المتبقي ${seats.remaining}`
                          : `Seats: ${seats.enrolled}/${seats.capacity} — ${seats.remaining} left`}
                    </div>
                    {seats.percentFull !== null && (
                      <div className="mt-1 h-1.5 rounded bg-cream/10 overflow-hidden">
                        <div className="h-full bg-gold" style={{ width: `${seats.percentFull}%` }} />
                      </div>
                    )}
                  </div>
                )}
                {s && s.leaderboard.length > 0 && (
                  <div className="mt-3 border-t border-cream/10 pt-2">
                    <div className="text-[11px] text-gold flex items-center gap-1 mb-1">
                      <Trophy className="h-3 w-3" />
                      {ar ? "لوحة المتصدرين الأسبوعية" : "Weekly leaderboard"}
                      {s.myRank !== null && (
                        <span className="text-cream/50">
                          {ar ? `— ترتيبك ${s.myRank}` : `— your rank ${s.myRank}`}
                        </span>
                      )}
                    </div>
                    <ol className="text-[11px] text-cream/60 space-y-0.5">
                      {s.leaderboard.map((r, i) => (
                        <li key={i} className={r.isMe ? "text-gold" : undefined}>
                          {r.rank}. {r.isMe ? (ar ? "أنت" : "You") : ar ? "مشارك" : "Participant"} — {r.weeklyXp} XP
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {isJoined ? (
                  <button
                    onClick={() => void leave(c.id)}
                    disabled={busy === c.id}
                    className="w-full mt-3 text-xs py-2 border border-gold/50 text-gold rounded font-semibold disabled:opacity-50"
                  >
                    {ar ? "أنت منضم — مغادرة الفوج" : "Joined — leave cohort"}
                  </button>
                ) : (
                  <button
                    onClick={() => void enroll(c)}
                    disabled={busy === c.id || seats.full}
                    className="w-full mt-3 text-xs py-2 bg-gold text-navy rounded font-semibold disabled:opacity-50"
                  >
                    {seats.full
                      ? ar ? "اكتملت المقاعد" : "Full"
                      : ar ? "انضم إلى الفوج" : "Enroll"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
