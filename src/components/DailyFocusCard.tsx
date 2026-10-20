import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flame, Target, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { useActivityStreak } from "@/hooks/use-activity-streak";

type Task = { id: string; title: string; session_id: string | null; due_at: string | null };

export function DailyFocusCard() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const { streak, activeToday: doneToday } = useActivityStreak();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(false); setLoaded(false);
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const [{ data: tasks, error: taskError }] = await Promise.all([
        supabase
          .from("work_tasks")
          .select("id,title,session_id,due_at")
          .eq("user_id", u.user.id)
          .in("status", ["pending", "in_progress", "assigned", "todo"])
          .order("due_at", { ascending: true, nullsFirst: false })
          .limit(1),
      ]);
      if (taskError) throw taskError;
      if (cancelled) return;
      setTask(((tasks ?? [])[0] as Task) ?? null);
      setLoaded(true);
    })().catch(() => { if (!cancelled) { setError(true); setLoaded(true); } });
    return () => { cancelled = true; };
  }, [retry]);

  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr] rounded-2xl border border-gold/30 bg-card/50 p-5">
      <div className="flex items-center gap-3 sm:border-e sm:border-border/40 sm:pe-5">
        <Flame className={`h-10 w-10 ${streak > 0 ? "text-gold" : "text-muted-foreground"}`} />
        <div>
          <div className="text-3xl font-bold text-cream leading-none">{streak}</div>
          <div className="text-xs text-cream/70 mt-1">{ar ? "أيام متتالية" : "day streak"}</div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm text-gold">
          <Target className="h-4 w-4" /> {ar ? "مهمة اليوم" : "Today's task"}
          {doneToday && (
            <span className="inline-flex items-center gap-1 text-xs text-cream/70">
              <CheckCircle2 className="h-3.5 w-3.5 text-gold" /> {ar ? "نشِط اليوم" : "Active today"}
            </span>
          )}
        </div>
        {error ? <div role="alert" className="mt-2 text-sm text-destructive">{ar ? "تعذر تحميل المهمة." : "Could not load your task."}<Button variant="outline" size="sm" className="ms-2" onClick={() => setRetry((v) => v + 1)}>{ar ? "إعادة" : "Retry"}</Button></div> : !loaded ? (
          <div className="h-6 mt-2 w-2/3 rounded bg-muted/40 animate-pulse" />
        ) : task ? (
          <>
            <p className="mt-1 font-semibold text-cream truncate">{task.title}</p>
            <Link
              to={task.session_id ? "/workspace/$id" : "/workspace"}
              params={task.session_id ? { id: task.session_id } : undefined as never}
              className="mt-2 inline-flex items-center gap-1 text-sm text-gold hover:underline"
            >
              {ar ? "أكمل المهمة" : "Continue task"} <Arrow className="h-4 w-4" />
            </Link>
          </>
        ) : (
          <>
            <p className="mt-1 text-cream">
              {ar ? "لا توجد مهام مفتوحة — ابدأ يوم عمل جديد لتحافظ على سلسلتك." : "No open tasks — start a new workday to keep your streak."}
            </p>
            <Link to="/workspace" className="mt-2 inline-flex items-center gap-1 text-sm text-gold hover:underline">
              {ar ? "ابدأ يوم العمل" : "Start a workday"} <Arrow className="h-4 w-4" />
            </Link>
          </>
        )}
        <div className="mt-3">
          <Link to="/my-progress" className="text-xs text-cream/70 hover:text-gold">
            {ar ? "عرض تقدّمي الكامل" : "View my full progress"}
          </Link>
        </div>
      </div>
    </div>
  );
}
