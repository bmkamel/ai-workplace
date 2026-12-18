import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { getChallengeCatalog, getMyChallengeStats, type PublicMiniChallenge } from "@/lib/mini-challenges.functions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Brain, Target, TrendingDown, Zap, CheckCircle2, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/challenges")({
  head: () => ({ meta: [{ title: "تحديات مصغرة — Mini Challenges" }] }),
  component: ChallengesPage,
});

const TYPE_META: Record<PublicMiniChallenge["type"], { ar: string; en: string; tone: string }> = {
  mcq: { ar: "اختيار سريع", en: "Quick MCQ", tone: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
  journal: { ar: "قيد محاسبي", en: "Journal Entry", tone: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  interview: { ar: "مقابلة مصغرة", en: "Mini Interview", tone: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
};

function ChallengesPage() {
  const { lang } = useLang();
  const fetchStats = useServerFn(getMyChallengeStats);
  const fetchCatalog = useServerFn(getChallengeCatalog);
  const { data: catalog } = useQuery({
    queryKey: ["mini-challenge-catalog"],
    queryFn: () => fetchCatalog(),
  });
  const MINI_CHALLENGES = catalog ?? [];
  const { data: stats } = useQuery({
    queryKey: ["mini-challenge-stats"],
    queryFn: () => fetchStats(),
  });

  const perChallenge = (stats?.perChallenge ?? {}) as Record<
    string,
    { best: number; passed: boolean; attempts: number }
  >;

  const byStage = MINI_CHALLENGES.reduce<Record<string, PublicMiniChallenge[]>>((acc, c) => {
    (acc[c.stage] ??= []).push(c);
    return acc;
  }, {});

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="h-7 w-7 text-primary" />
            {lang === "ar" ? "تحديات مصغرة داخل الرحلة" : "In-Journey Mini Challenges"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {lang === "ar"
              ? "مقابلات قصيرة، قيود سريعة وأسئلة IFRS مع نتائج فورية وعرض نقاط ضعفك."
              : "Short interviews, quick journal entries, and IFRS questions with instant feedback and weakness insights."}
          </p>
        </div>
        <Link to="/journey">
          <Button variant="outline">{lang === "ar" ? "العودة للرحلة" : "Back to Journey"}</Button>
        </Link>
      </div>

      {/* Stats panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Target className="h-4 w-4" /> {lang === "ar" ? "محاولات" : "Attempts"}
          </div>
          <div className="text-3xl font-bold mt-1">{stats?.totalAttempts ?? 0}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Zap className="h-4 w-4" /> {lang === "ar" ? "متوسط الدرجة" : "Avg. score"}
          </div>
          <div className="text-3xl font-bold mt-1">{stats?.averageScore ?? 0}%</div>
          <Progress value={stats?.averageScore ?? 0} className="mt-2 h-2" />
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <CheckCircle2 className="h-4 w-4" /> {lang === "ar" ? "تحديات مكتملة" : "Passed"}
          </div>
          <div className="text-3xl font-bold mt-1">
            {stats?.passedChallenges ?? 0}
            <span className="text-base text-muted-foreground"> / {MINI_CHALLENGES.length}</span>
          </div>
        </Card>
      </div>

      {/* Weaknesses */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingDown className="h-5 w-5 text-destructive" />
          <h2 className="text-lg font-semibold">
            {lang === "ar" ? "نقاط ضعفي الأكثر تكراراً" : "My most frequent weak areas"}
          </h2>
        </div>
        {(stats?.topWeaknesses?.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">
            {lang === "ar" ? "لم تخض تحديات بعد — ابدأ من الأسفل." : "No attempts yet — start a challenge below."}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {stats!.topWeaknesses.map((w) => (
              <Badge key={w.label} variant="outline" className="border-destructive/40 text-destructive">
                {w.label} · {w.count}
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {/* Catalog */}
      {Object.entries(byStage).map(([stage, list]) => (
        <div key={stage} className="space-y-3">
          <h2 className="text-xl font-semibold capitalize">
            {lang === "ar" ? "مرحلة:" : "Stage:"} {stage}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((c) => {
              const my = perChallenge[c.key];
              const meta = TYPE_META[c.type];
              return (
                <Link
                  key={c.key}
                  to="/challenges/$key"
                  params={{ key: c.key }}
                  className="group"
                >
                  <Card className="p-4 h-full transition hover:border-primary/60 hover:shadow-md">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className={meta.tone}>
                        {lang === "ar" ? meta.ar : meta.en}
                      </Badge>
                      <Badge variant="secondary">{c.topic}</Badge>
                    </div>
                    <h3 className="font-semibold mt-2 group-hover:text-primary">
                      {lang === "ar" ? c.titleAr : c.titleEn}
                    </h3>
                    <div className="flex items-center gap-3 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5" /> {c.xp} XP
                      </span>
                      {my && (
                        <>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {my.attempts}
                          </span>
                          <span
                            className={
                              my.passed ? "text-emerald-600 font-medium" : "text-amber-600 font-medium"
                            }
                          >
                            {my.best}%
                          </span>
                        </>
                      )}
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
