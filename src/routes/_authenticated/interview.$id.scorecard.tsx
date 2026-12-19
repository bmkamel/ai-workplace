import { createFileRoute, useParams } from "@tanstack/react-router";
import { plainAnswerText } from "@/lib/plain-answer";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { scoreInterview } from "@/lib/recruitment.functions";
import { Award, Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/interview/$id/scorecard")({
  head: () => ({ meta: [{ title: "بطاقة المقابلة — BMK" }] }),
  component: ScorecardPage,
});

type SC = {
  id: string; behavioral_score: number; technical_score: number; accounting_score: number;
  erp_score: number; ifrs_score: number; ipsas_score: number; language_score: number;
  communication_score: number; overall_score: number; strengths: string[] | null;
  weaknesses: string[] | null; recommendation: string | null;
  recommended_path: { array?: { title: string; reason: string }[] } | null;
};

function ScorecardPage() {
  const { id } = useParams({ from: "/_authenticated/interview/$id/scorecard" });
  const { lang } = useLang();
  const ar = lang === "ar";
  const [sc, setSc] = useState<SC | null>(null);
  const [busy, setBusy] = useState(false);
  const score = useServerFn(scoreInterview);

  async function load() {
    const { data } = await supabase.from("interview_scorecards").select("*").eq("interview_id", id).maybeSingle();
    setSc(data as unknown as SC | null);
  }
  useEffect(() => { load(); }, [id]);

  async function generate() {
    setBusy(true);
    try { await score({ data: { interview_id: id } }); toast.success(ar ? "تم التقييم" : "Scored"); load(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  }

  const fields: { key: keyof SC; label_ar: string; label_en: string }[] = [
    { key: "behavioral_score", label_ar: "سلوكي", label_en: "Behavioral" },
    { key: "technical_score", label_ar: "تقني", label_en: "Technical" },
    { key: "accounting_score", label_ar: "محاسبي", label_en: "Accounting" },
    { key: "erp_score", label_ar: "ERP", label_en: "ERP" },
    { key: "ifrs_score", label_ar: "IFRS", label_en: "IFRS" },
    { key: "ipsas_score", label_ar: "IPSAS", label_en: "IPSAS" },
    { key: "language_score", label_ar: "اللغة", label_en: "Language" },
    { key: "communication_score", label_ar: "التواصل", label_en: "Communication" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Award className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "بطاقة تقييم المقابلة" : "Interview Scorecard"}</h1>
      </div>

      {!sc && (
        <div className="rounded-xl border border-border/40 p-8 text-center">
          <p className="text-cream/70 mb-4">{ar ? "لم يتم التقييم بعد" : "Not scored yet"}</p>
          <button onClick={generate} disabled={busy} className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {ar ? "توليد التقييم" : "Generate Scorecard"}
          </button>
        </div>
      )}

      {sc && (
        <div className="space-y-6">
          <div className="rounded-xl border border-gold/40 bg-gold/5 p-6 text-center">
            <div className="text-cream/70 text-sm">{ar ? "الدرجة الكلية" : "Overall Score"}</div>
            <div className="font-display text-6xl text-gold">{sc.overall_score}/100</div>
            <div className="mt-2 inline-block rounded bg-gold/20 px-3 py-1 text-sm text-gold">{sc.recommendation}</div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {fields.map((f) => (
              <div key={f.key} className="rounded-lg border border-border/40 bg-card/40 p-3">
                <div className="text-xs text-cream/60">{ar ? f.label_ar : f.label_en}</div>
                <div className="font-display text-2xl text-cream">{sc[f.key] as number}</div>
                <div className="mt-1 h-1.5 rounded bg-card overflow-hidden"><div className="h-full bg-gold" style={{ width: `${sc[f.key] as number}%` }} /></div>
              </div>
            ))}
          </div>

          {sc.strengths && sc.strengths.length > 0 && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
              <h3 className="font-display text-emerald-300 mb-2">{ar ? "نقاط القوة" : "Strengths"}</h3>
              <ul className="list-disc list-inside text-sm text-cream/80 space-y-1">{sc.strengths.map((s, i) => <li key={i}>{plainAnswerText(s)}</li>)}</ul>
            </div>
          )}

          {sc.weaknesses && sc.weaknesses.length > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4">
              <h3 className="font-display text-amber-300 mb-2">{ar ? "نقاط للتحسين" : "Areas to Improve"}</h3>
              <ul className="list-disc list-inside text-sm text-cream/80 space-y-1">{sc.weaknesses.map((s, i) => <li key={i}>{plainAnswerText(s)}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
