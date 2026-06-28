import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { TrendingUp, Award } from "lucide-react";

export const Route = createFileRoute("/_authenticated/career-progression")({
  head: () => ({ meta: [{ title: "مسار التطور المهني — BMK" }] }),
  component: CareerProgressionPage,
});

type Hist = { id: string; start_date: string; end_date: string | null; performance_score: number | null; virtual_companies: { name_en: string; name_ar: string } | null; job_levels: { name_en: string; name_ar: string } | null; job_grades: { level: number; title_en: string; title_ar: string } | null };
type Score = { competency_id: string; current_level: number; evidence_count: number; competencies: { code: string; name_en: string; name_ar: string; category: string } };
type Grade = { id: string; level: number; title_en: string; title_ar: string; min_salary: number; max_salary: number };

function CareerProgressionPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [history, setHistory] = useState<Hist[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [currentLevel, setCurrentLevel] = useState(1);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data: h } = await supabase
        .from("user_career_history")
        .select("id, start_date, end_date, performance_score, virtual_companies(name_en, name_ar), job_levels(name_en, name_ar), job_grades(level, title_en, title_ar)")
        .eq("user_id", u.user.id).order("start_date", { ascending: false });
      setHistory((h ?? []) as unknown as Hist[]);

      const { data: s } = await supabase
        .from("user_competency_scores")
        .select("competency_id, current_level, evidence_count, competencies(code, name_en, name_ar, category)")
        .eq("user_id", u.user.id);
      setScores((s ?? []) as unknown as Score[]);

      const { data: g } = await supabase.from("job_grades").select("*").is("company_id", null).order("level");
      setGrades((g ?? []) as Grade[]);

      const current = h?.find((x: { end_date: string | null }) => !x.end_date) as Hist | undefined;
      setCurrentLevel(current?.job_grades?.level ?? 1);
    })();
  }, []);

  const byCategory = (cat: string) => scores.filter((s) => s.competencies?.category === cat);
  const avgLevel = (cat: string) => {
    const items = byCategory(cat);
    if (items.length === 0) return 0;
    return items.reduce((s, x) => s + x.current_level, 0) / items.length;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <TrendingUp className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مسار التطور المهني" : "Career Progression"}</h1>
      </div>

      <div className="rounded-xl border border-gold/40 bg-gold/5 p-6">
        <div className="text-cream/70 text-sm">{ar ? "المستوى الحالي" : "Current Level"}</div>
        <div className="font-display text-4xl text-gold">L{currentLevel}</div>
        <div className="text-cream/80">{ar ? grades.find(g => g.level === currentLevel)?.title_ar : grades.find(g => g.level === currentLevel)?.title_en}</div>
      </div>

      <div>
        <h2 className="font-display text-xl text-gold mb-3">{ar ? "السلم الوظيفي" : "Career Ladder"}</h2>
        <div className="grid sm:grid-cols-3 gap-2">
          {grades.map((g) => (
            <div key={g.id} className={`rounded-lg border p-3 ${g.level === currentLevel ? "border-gold bg-gold/10" : g.level < currentLevel ? "border-emerald-500/40 bg-emerald-500/5" : "border-border/40 bg-card/40"}`}>
              <div className="flex items-center justify-between"><div className="font-display text-cream">L{g.level}</div>{g.level < currentLevel && <Award className="h-4 w-4 text-emerald-400" />}</div>
              <div className="text-sm text-cream mt-1">{ar ? g.title_ar : g.title_en}</div>
              <div className="text-xs text-cream/50 mt-1 font-mono">{Number(g.min_salary).toLocaleString()}—{Number(g.max_salary).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl text-gold mb-3">{ar ? "ملف الكفاءات" : "Competency Profile"}</h2>
        <div className="grid sm:grid-cols-5 gap-3">
          {["technical","erp","accounting","communication","behavior"].map((cat) => {
            const avg = avgLevel(cat);
            return (
              <div key={cat} className="rounded-lg border border-border/40 bg-card/40 p-4">
                <div className="text-xs text-cream/60 uppercase">{cat}</div>
                <div className="font-display text-2xl text-gold">{avg.toFixed(1)}/5</div>
                <div className="mt-2 h-2 rounded bg-card overflow-hidden"><div className="h-full bg-gold" style={{ width: `${(avg / 5) * 100}%` }} /></div>
                <div className="text-xs text-cream/50 mt-1">{byCategory(cat).length} {ar ? "كفاءة" : "skills"}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl text-gold mb-3">{ar ? "السجل المهني" : "Career History"}</h2>
        <div className="space-y-2">
          {history.map((h) => (
            <div key={h.id} className="rounded-lg border border-border/40 bg-card/40 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-cream font-semibold">{ar ? h.job_levels?.name_ar : h.job_levels?.name_en} {h.job_grades && <span className="text-gold">• L{h.job_grades.level}</span>}</div>
                  <div className="text-sm text-cream/70">{ar ? h.virtual_companies?.name_ar : h.virtual_companies?.name_en}</div>
                  <div className="text-xs text-cream/50">{h.start_date} — {h.end_date ?? (ar ? "الآن" : "Present")}</div>
                </div>
                {h.performance_score && <div className="text-gold font-display">{Number(h.performance_score).toFixed(1)}</div>}
              </div>
            </div>
          ))}
          {history.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا توجد وظائف بعد — اقبل عرضاً لتبدأ مسارك" : "No positions yet — accept an offer to start your career"}</p>}
        </div>
      </div>
    </div>
  );
}
