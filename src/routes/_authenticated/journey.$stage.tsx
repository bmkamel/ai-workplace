import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Star,
  Trophy,
  ArrowLeft,
  ArrowRight,
  Target,
  Zap,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { JourneyInterviewAction } from "@/components/JourneyInterviewAction";
import { JOURNEY_QUESTS, getStage } from "@/data/journey-quests";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { awardQuestXP } from "@/lib/quests.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/journey/$stage")({
  head: () => ({ meta: [{ title: "مهام المرحلة — Stage Quests" }] }),
  component: StageQuestPage,
});

function StageQuestPage() {
  const { stage: stageKey } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const stage = getStage(stageKey);
  const award = useServerFn(awardQuestXP);

  const [completedKeys, setCompletedKeys] = useState<Set<string>>(new Set());
  const [bonusAwarded, setBonusAwarded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data: userRes } = await supabase.auth.getUser();
      const uid = userRes.user?.id;
      if (!uid || !stage) {
        setLoading(false);
        return;
      }
      const [{ data: progress }, { data: bonusRow }] = await Promise.all([
        supabase
          .from("journey_quest_progress")
          .select("task_key")
          .eq("user_id", uid)
          .eq("stage_key", stageKey),
        supabase
          .from("points_ledger")
          .select("id")
          .eq("user_id", uid)
          .eq("reason", `journey.${stageKey}.bonus`)
          .limit(1),
      ]);
      if (cancelled) return;
      setCompletedKeys(new Set((progress ?? []).map((p) => p.task_key)));
      setBonusAwarded((bonusRow ?? []).length > 0);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [stageKey, stage]);

  if (!stage) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-cream/70">{ar ? "المرحلة غير موجودة" : "Stage not found"}</p>
        <Button asChild className="mt-4 bg-gold text-navy hover:bg-gold/90">
          <Link to="/journey">{ar ? "العودة للرحلة" : "Back to journey"}</Link>
        </Button>
      </div>
    );
  }

  const stageIndex = JOURNEY_QUESTS.findIndex((s) => s.key === stageKey);
  const prevStage = JOURNEY_QUESTS[stageIndex - 1];
  const nextStage = JOURNEY_QUESTS[stageIndex + 1];
  const stageBonus = stage.bonusXp;

  const totalTasks = stage.tasks.length;
  const doneCount = stage.tasks.filter((t) => completedKeys.has(t.key)).length;
  const earnedXP = stage.tasks
    .filter((t) => completedKeys.has(t.key))
    .reduce((s, t) => s + t.xp, 0);
  const maxXP = stage.tasks.reduce((s, t) => s + t.xp, 0) + stageBonus;
  const totalEarned = earnedXP + (bonusAwarded ? stageBonus : 0);
  const progressPct = Math.round((doneCount / totalTasks) * 100);
  const allDone = doneCount === totalTasks;

  async function toggleTask(taskKey: string, xp: number) {
    const { data: userRes } = await supabase.auth.getUser();
    const uid = userRes.user?.id;
    if (!uid) return;
    const isDone = completedKeys.has(taskKey);
    setBusyKey(taskKey);
    try {
      if (isDone) {
        // Uncheck: remove from progress (XP stays awarded — XP is non-reversible)
        const { error } = await supabase
          .from("journey_quest_progress")
          .delete()
          .eq("user_id", uid)
          .eq("stage_key", stageKey)
          .eq("task_key", taskKey);
        if (error) throw error;
        const next = new Set(completedKeys);
        next.delete(taskKey);
        setCompletedKeys(next);
      } else {
        const { error } = await supabase.from("journey_quest_progress").insert({
          user_id: uid,
          stage_key: stageKey,
          task_key: taskKey,
        });
        if (error) throw error;
        const next = new Set(completedKeys);
        next.add(taskKey);
        setCompletedKeys(next);

        // Award task XP (idempotent server-side by reason)
        const res = await award({
          data: {
            kind: "journey_task",
            stageKey,
            taskKey,
          },
        });
        if (res.awarded) {
          toast.success(ar ? `+${xp} XP 🎉` : `+${xp} XP 🎉`);
        }

        // If all done now, award the bonus
        const becameAll = next.size === totalTasks;
        if (becameAll && !bonusAwarded) {
          const bonus = await award({
            data: {
              kind: "journey_bonus",
              stageKey,
            },
          });
          if (bonus.awarded) {
            setBonusAwarded(true);
            toast.success(
              ar
                ? `🏆 مكافأة إكمال المرحلة: +${stageBonus} XP`
                : `🏆 Stage completion bonus: +${stageBonus} XP`,
            );
          }
        }
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(msg);
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-2 text-sm text-cream/60">
        <Link to="/journey" className="hover:text-gold inline-flex items-center gap-1">
          {ar ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
          {ar ? "الرحلة" : "Journey"}
        </Link>
        <span>/</span>
        <span className="text-cream">{ar ? stage.titleAr : stage.titleEn}</span>
      </div>

      {/* Header */}
      <header className="rounded-2xl border border-gold/30 bg-gradient-to-br from-navy/80 to-navy/40 p-6 md:p-8 mb-6 backdrop-blur">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl bg-gold/20 border border-gold/40 flex items-center justify-center">
            <Target className="w-6 h-6 text-gold" />
          </div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-wider text-gold/80 mb-1">
              {ar ? `المرحلة ${stageIndex + 1} من ${JOURNEY_QUESTS.length}` : `Stage ${stageIndex + 1} of ${JOURNEY_QUESTS.length}`}
            </div>
            <h1 className="font-display text-2xl md:text-3xl text-cream">
              {ar ? stage.titleAr : stage.titleEn}
            </h1>
          </div>
          <div className="text-end shrink-0">
            <div className="inline-flex items-center gap-1.5 text-gold">
              <Star className="w-4 h-4" />
              <span className="text-sm font-semibold">
                {totalEarned} / {maxXP} XP
              </span>
            </div>
            <div className="text-xs text-cream/60 mt-0.5">
              {doneCount} / {totalTasks} {ar ? "مهمة" : "tasks"}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-cream/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-gold via-amber-300 to-gold transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-cream/60 inline-flex items-center gap-1">
            <Zap className="w-3 h-3 text-gold" />
            {progressPct}%
          </span>
          <span className="text-cream/60 inline-flex items-center gap-1">
            <Trophy className="w-3 h-3 text-gold" />
            {ar ? `مكافأة الإكمال: +${stage.bonusXp} XP` : `Completion bonus: +${stage.bonusXp} XP`}
          </span>
        </div>
      </header>

      {stageKey === "interview" && (
        <div className="mb-6"><JourneyInterviewAction /></div>
      )}
      {/* Tasks */}
      <section className="space-y-3">
        {stage.tasks.map((task) => {
          const done = completedKeys.has(task.key);
          const busy = busyKey === task.key;
          return (
            <div
              key={task.key}
              className={`rounded-xl border p-4 transition-all flex items-start gap-3 ${
                done
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-cream/10 bg-navy/50 hover:border-gold/30"
              }`}
            >
              <button
                disabled={busy || loading}
                onClick={() => toggleTask(task.key, task.xp)}
                className="mt-0.5 shrink-0 disabled:opacity-50"
                aria-label={done ? "uncheck" : "check"}
              >
                {done ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Circle className="w-6 h-6 text-cream/40 hover:text-gold transition-colors" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div
                  className={`text-sm md:text-base ${
                    done ? "text-cream/70 line-through" : "text-cream"
                  }`}
                >
                  {ar ? task.ar : task.en}
                </div>
                <div className="mt-1 flex items-center gap-3 flex-wrap text-xs">
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Star className="w-3 h-3" /> +{task.xp} XP
                  </span>
                  {task.link && (
                    <Link
                      to={task.link.to as never}
                      className="inline-flex items-center gap-1 text-cream/70 hover:text-gold underline underline-offset-2"
                    >
                      <ExternalLink className="w-3 h-3" />
                      {ar ? task.link.ar : task.link.en}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Completion banner */}
      {allDone && (
        <div className="mt-6 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/25 to-amber-500/10 p-6 text-center">
          <Trophy className="w-10 h-10 text-gold mx-auto mb-2" />
          <h3 className="font-display text-xl text-cream mb-1">
            {ar ? "أنهيت المرحلة! 🎉" : "Stage complete! 🎉"}
          </h3>
          <p className="text-cream/80 text-sm mb-4">
            {ar
              ? `جمعت ${totalEarned} XP من هذه المرحلة.`
              : `You collected ${totalEarned} XP from this stage.`}
            {!bonusAwarded && (ar ? " مكافأة الإكمال قيد المعالجة…" : " Bonus is processing…")}
          </p>
          {nextStage ? (
            <Button
              onClick={() => navigate({ to: "/journey/$stage", params: { stage: nextStage.key } })}
              className="bg-gold text-navy hover:bg-gold/90"
            >
              <Sparkles className="w-4 h-4" />
              {ar ? `التالي: ${nextStage.titleAr}` : `Next: ${nextStage.titleEn}`}
            </Button>
          ) : (
            <Button asChild className="bg-gold text-navy hover:bg-gold/90">
              <Link to="/certificates">{ar ? "اعرض شهاداتي" : "View my certificates"}</Link>
            </Button>
          )}
        </div>
      )}

      {/* Stage nav */}
      <div className="mt-6 flex items-center justify-between gap-3">
        {prevStage ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: "/journey/$stage", params: { stage: prevStage.key } })}
          >
            {ar ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            {ar ? prevStage.titleAr : prevStage.titleEn}
          </Button>
        ) : (
          <span />
        )}
        {nextStage ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: "/journey/$stage", params: { stage: nextStage.key } })}
          >
            {ar ? nextStage.titleAr : nextStage.titleEn}
            {ar ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </Button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
