import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Circle, Star, Target, ChevronRight, Trophy, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";
import { JOURNEY_QUESTS } from "@/data/journey-quests";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { useJourneyProgress } from "@/hooks/use-journey-progress";

type StageStat = {
  key: string;
  done: number;
  total: number;
  earnedXP: number;
  maxXP: number;
  bonusEarned: boolean;
  isComplete: boolean;
};

export function JourneyProgressPanel() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StageStat[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const { data: liveProgress } = useJourneyProgress();

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setLoadError(false);
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u.user?.id;
      if (!uid) throw new Error("Not signed in");
      const [{ data: progress, error: progressError }, { data: bonuses, error: bonusError }] = await Promise.all([
        supabase.from("journey_quest_progress").select("stage_key, task_key").eq("user_id", uid),
        supabase
          .from("points_ledger")
          .select("reason")
          .eq("user_id", uid)
          .like("reason", "journey.%.bonus"),
      ]);
      if (cancelled) return;
      if (progressError || bonusError) throw new Error("Could not load journey");
      const done = new Map<string, Set<string>>();
      (progress ?? []).forEach((r) => {
        if (!done.has(r.stage_key)) done.set(r.stage_key, new Set());
        done.get(r.stage_key)?.add(r.task_key);
      });
      for (const [stage, tasks] of Object.entries(liveProgress?.questTasks ?? {})) {
        if (!done.has(stage)) done.set(stage, new Set());
        tasks.forEach((t) => done.get(stage)?.add(t));
      }
      const bonusSet = new Set((bonuses ?? []).map((b) => b.reason.split(".")[1]));
      const computed: StageStat[] = JOURNEY_QUESTS.map((s) => {
        const doneKeys = done.get(s.key) ?? new Set<string>();
        const tasksDone = s.tasks.filter((t) => doneKeys.has(t.key));
        const earnedXP = tasksDone.reduce((sum, t) => sum + t.xp, 0);
        const maxXP = s.tasks.reduce((sum, t) => sum + t.xp, 0) + s.bonusXp;
        const isComplete = tasksDone.length === s.tasks.length;
        return {
          key: s.key,
          done: tasksDone.length,
          total: s.tasks.length,
          earnedXP: earnedXP + (bonusSet.has(s.key) ? s.bonusXp : 0),
          maxXP,
          bonusEarned: bonusSet.has(s.key),
          isComplete,
        };
      });
      setStats(computed);
      setLoading(false);
    })().catch(() => { if (!cancelled) { setLoadError(true); setLoading(false); } });
    return () => {
      cancelled = true;
    };
  }, [retry, liveProgress]);

  const totalDone = stats.reduce((s, x) => s + x.done, 0);
  const totalTasks = stats.reduce((s, x) => s + x.total, 0);
  const totalXP = stats.reduce((s, x) => s + x.earnedXP, 0);
  const maxXP = stats.reduce((s, x) => s + x.maxXP, 0);
  const overallPct = totalTasks > 0 ? Math.round((totalDone / totalTasks) * 100) : 0;

  // Find next actionable stage = first stage not yet complete
  const nextStageIdx = stats.findIndex((s) => !s.isComplete);
  const nextStage = nextStageIdx >= 0 ? JOURNEY_QUESTS[nextStageIdx] : null;
  const nextStageStat = nextStageIdx >= 0 ? stats[nextStageIdx] : null;
  if (loading) return <p role="status" className="py-5 text-sm text-muted-foreground">{ar ? "جارٍ تحميل مهام الرحلة…" : "Loading journey quests…"}</p>;
  if (loadError) return <div role="alert" className="py-5 text-sm text-destructive">{ar ? "تعذر تحميل مهام الرحلة." : "Could not load journey quests."}<Button variant="outline" className="ms-2" onClick={() => setRetry((v) => v + 1)}>{ar ? "إعادة المحاولة" : "Retry"}</Button></div>;

  return (
    <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-navy/70 to-navy/30 p-5 md:p-6 backdrop-blur">
      <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gold/15 border border-gold/40 flex items-center justify-center">
            <Target className="w-5 h-5 text-gold" />
          </div>
          <div>
            <h3 className="font-display text-lg text-cream">
              {ar ? "قائمة مهام الرحلة المهنية" : "Career journey task checklist"}
            </h3>
            <p className="text-xs text-cream/60">
              {ar
                ? `أنجزت ${totalDone} من ${totalTasks} مهمة عبر ${JOURNEY_QUESTS.length} مراحل`
                : `${totalDone} of ${totalTasks} tasks done across ${JOURNEY_QUESTS.length} stages`}
            </p>
            <p className="text-xs text-cream/60">
              {ar ? "تُحتسب المهام المنجزة من نفس أدلة صفحة الرحلة، فلا تتناقض الحالتان." : "Completed tasks are counted from the same evidence as the journey page, so both views agree."}
            </p>
          </div>
        </div>
      </div>


      {/* Overall bar */}
      <div className="h-2 bg-cream/10 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-gold via-amber-300 to-gold transition-all duration-700"
          style={{ width: `${overallPct}%` }}
        />
      </div>

      {/* Stage chips grid */}
      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
        {JOURNEY_QUESTS.map((s, i) => {
          const stat = stats[i];
          const pct = stat && stat.total > 0 ? Math.round((stat.done / stat.total) * 100) : 0;
          const isNext = i === nextStageIdx;
          return (
            <Link
              key={s.key}
              to="/journey/$stage"
              params={{ stage: s.key }}
              className={`group rounded-lg border p-2.5 transition-all ${
                stat?.isComplete
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : isNext
                    ? "border-gold/60 bg-gold/10 shadow-[0_0_0_1px_rgba(201,168,76,0.3)]"
                    : "border-cream/10 bg-navy/40 hover:border-gold/40"
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                {stat?.isComplete ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-cream/40 shrink-0" />
                )}
                <span className="text-[11px] text-cream/60">
                  {ar ? `مرحلة ${i + 1}` : `Stage ${i + 1}`}
                </span>
              </div>
              <div className="text-xs font-medium text-cream truncate mb-1.5">
                {ar ? s.titleAr.replace(/^[٠-٩\d]+\.\s*/, "") : s.titleEn.replace(/^\d+\.\s*/, "")}
              </div>
              <div className="h-1 bg-cream/10 rounded overflow-hidden">
                <div
                  className={`h-full transition-all ${stat?.isComplete ? "bg-emerald-400" : "bg-gold"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-1 text-[10px] text-cream/60">
                {stat ? `${stat.done}/${stat.total}` : "—"}
              </div>

            </Link>
          );
        })}
      </ol>

      {/* Next-step CTA */}
      {!loading && nextStage && nextStageStat ? (
        <div className="rounded-xl border border-gold/40 bg-gold/5 p-3 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[12rem]">
            <div className="text-[11px] uppercase tracking-wider text-gold/80 mb-0.5">
              {ar ? "الخطوة التالية" : "Next step"}
            </div>
            <div className="text-sm text-cream font-medium">
              {ar ? nextStage.titleAr : nextStage.titleEn}
            </div>
            <div className="text-xs text-cream/60">
              {ar
                ? `بقي ${nextStageStat.total - nextStageStat.done} من ${nextStageStat.total} مهمة`
                : `${nextStageStat.total - nextStageStat.done} of ${nextStageStat.total} tasks remaining`}
            </div>
          </div>
          <Link
            to="/journey/$stage"
            params={{ stage: nextStage.key }}
            className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy hover:bg-gold/90"
          >
            {ar ? "افتح مهام المرحلة" : "Open stage quests"}
            <Arrow className="w-4 h-4" />
          </Link>
        </div>
      ) : !loading && !nextStage ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3 flex items-center gap-2 text-emerald-300">
          <Trophy className="w-4 h-4" />
          <span className="text-sm">
            {ar ? "أكملت كل المراحل! استلم شهادتك." : "All stages complete! Claim your certificate."}
          </span>
          <Link to="/certificates" className="ms-auto text-xs underline">
            {ar ? "شهاداتي" : "Certificates"} <ChevronRight className="inline w-3 h-3" />
          </Link>
        </div>
      ) : null}

      <div className="mt-3 flex items-center justify-between text-xs">
        <Link to="/journey" className="text-cream/70 hover:text-gold inline-flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> {ar ? "عرض الرحلة الكاملة" : "View full journey"}
        </Link>
        <span className="text-cream/50">
          {overallPct}% {ar ? "إكمال" : "complete"}
        </span>
      </div>
    </div>
  );
}
