import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Brain, CalendarClock, Sparkles } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getInteractiveLabState } from "@/lib/interactive-learning.functions";
import { getTaskFirstState } from "@/lib/task-first-mvp.functions";

/**
 * Dashboard entry to the interactive learning system: FSRS due state from
 * the task-first unit plus the learning engine's next activity. Read-only;
 * grading and evidence stay in the lab/unit server functions.
 */
export function InteractiveDueCard() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const fetchLab = useServerFn(getInteractiveLabState);
  const fetchUnit = useServerFn(getTaskFirstState);
  const lab = useQuery({ queryKey: ["interactive-lab-state"], queryFn: () => fetchLab() });
  const unit = useQuery({ queryKey: ["task-first-state"], queryFn: () => fetchUnit() });

  const weakest = lab.data?.skills
    .filter((s) => s.attempts > 0)
    .sort((a, b) => a.pKnown - b.pKnown)[0];

  return (
    <Card className="p-5 space-y-3">
      <h2 className="font-display text-lg flex items-center gap-2">
        <Brain className="w-5 h-5 text-gold" />
        {t("التعلم التفاعلي الذكي", "Smart interactive learning")}
      </h2>
      {lab.isPending || unit.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t("جارٍ تحميل نشاطك التالي…", "Loading your next activity…")}
        </p>
      ) : lab.isError || unit.isError ? (
        <p role="alert" className="text-sm">
          {t("تعذر تحميل حالة التعلم.", "Could not load learning state.")}{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void lab.refetch();
              void unit.refetch();
            }}
          >
            {t("إعادة المحاولة", "Retry")}
          </Button>
        </p>
      ) : (
        <>
          <p className="text-sm flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-gold" />
            {unit.data?.reviewDue
              ? t(
                  "مراجعة FSRS مستحقة الآن — راجع قبل أن تنسى.",
                  "Your FSRS review is due now — review before you forget.",
                )
              : unit.data?.fsrs
                ? t(
                    `المراجعة التالية في ${new Date(unit.data.fsrs.dueAt).toLocaleDateString(ar ? "ar-AE" : "en-GB")}.`,
                    `Next review on ${new Date(unit.data.fsrs.dueAt).toLocaleDateString("en-GB")}.`,
                  )
                : t(
                    "ابدأ وحدة المهمة أولاً لجدولة مراجعتك الأولى.",
                    "Start the task-first unit to schedule your first review.",
                  )}
          </p>
          {lab.data?.next && (
            <p className="text-sm text-muted-foreground">
              {t("النشاط التالي من محرك التعلم", "Next activity from the learning engine")}:{" "}
              <strong>{lab.data.next.kind}</strong>
              {weakest
                ? ` · ${t("أضعف مهارة مقاسة", "Weakest measured skill")}: ${ar ? weakest.title.ar : weakest.title.en}`
                : ""}
            </p>
          )}
        </>
      )}
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link to="/interactive-lab">
            <Sparkles className="w-4 h-4 me-1" />
            {t("مختبر التعلم التفاعلي", "Interactive learning lab")}
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to="/task-first">{t("وحدة المهمة أولاً", "Task-first unit")}</Link>
        </Button>
      </div>
    </Card>
  );
}
