import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { TrendingUp, Award } from "lucide-react";

export const Route = createFileRoute("/_authenticated/performance-reviews")({
  component: PerfReviewsPage,
});

type Review = {
  id: string;
  period_start: string;
  period_end: string;
  overall_score: number;
  ai_assessment: string | null;
  manager_feedback: string | null;
  promotion_recommended: boolean;
  next_level: number | null;
  created_at: string;
};

function PerfReviewsPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [rows, setRows] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("performance_reviews")
      .select("*")
      .eq("user_id", u.user.id)
      .order("period_end", { ascending: false });
    setRows((data ?? []) as Review[]);
    setLoading(false);
  })(); }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">{ar ? "تقييمات الأداء" : "Performance Reviews"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "تقييمات دورية تجمع بين تقدير المدير الافتراضي وتحليل الذكاء الاصطناعي." : "Periodic reviews combining virtual manager rating and AI analysis."}</p>

      {loading ? <div className="text-cream/50 text-sm">…</div> : rows.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/60">
          {ar ? "لا توجد تقييمات بعد. أكمل دورة عمل لتلقي أول تقييم." : "No reviews yet. Complete a work cycle to receive your first review."}
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <div key={r.id} className="rounded-xl border border-gold/30 bg-card/40 p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="text-cream font-medium">{r.period_start} → {r.period_end}</div>
                  <div className="text-cream/50 text-xs">{ar ? "إصدار" : "Issued"} {new Date(r.created_at).toLocaleDateString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gold inline-flex items-center gap-1"><TrendingUp className="h-5 w-5" /> {Number(r.overall_score).toFixed(1)}</div>
                  {r.promotion_recommended && (
                    <div className="mt-1 inline-flex items-center gap-1 text-xs text-green-400"><Award className="h-3 w-3" /> {ar ? `ترقية مقترحة → المستوى ${r.next_level}` : `Promotion → L${r.next_level}`}</div>
                  )}
                </div>
              </div>
              {r.ai_assessment && (
                <div className="rounded bg-card/30 border border-border/30 p-3 text-sm text-cream/80 mb-2">
                  <div className="text-cream/50 text-xs mb-1">{ar ? "تحليل الذكاء الاصطناعي" : "AI Assessment"}</div>
                  {r.ai_assessment}
                </div>
              )}
              {r.manager_feedback && (
                <div className="rounded bg-card/30 border border-border/30 p-3 text-sm text-cream/80">
                  <div className="text-cream/50 text-xs mb-1">{ar ? "ملاحظات المدير" : "Manager Feedback"}</div>
                  {r.manager_feedback}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
