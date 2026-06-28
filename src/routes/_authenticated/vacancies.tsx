import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { analyzeResume } from "@/lib/recruitment.functions";
import { Briefcase, Send, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/vacancies")({
  head: () => ({ meta: [{ title: "الشواغر — BMK" }] }),
  component: VacanciesPage,
});

type V = { id: string; title_en: string; title_ar: string; description: string | null; requirements: string[] | null; status: string; virtual_companies: { name_en: string; name_ar: string } | null };
type App = { id: string; vacancy_id: string; status: string; ai_score: number | null };

function VacanciesPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [vacancies, setVacancies] = useState<V[]>([]);
  const [apps, setApps] = useState<App[]>([]);
  const [active, setActive] = useState<V | null>(null);
  const [form, setForm] = useState({ resume_text: "", cover_letter: "" });
  const [busy, setBusy] = useState(false);
  const analyze = useServerFn(analyzeResume);

  async function load() {
    const { data: v } = await supabase
      .from("job_vacancies")
      .select("id, title_en, title_ar, description, requirements, status, virtual_companies(name_en, name_ar)")
      .eq("status", "open").order("posted_at", { ascending: false });
    setVacancies((v ?? []) as unknown as V[]);
    const { data: a } = await supabase.from("job_applications").select("id, vacancy_id, status, ai_score");
    setApps((a ?? []) as App[]);
  }
  useEffect(() => { load(); }, []);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setBusy(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not authenticated");
      const { data: app, error } = await supabase.from("job_applications").insert({
        vacancy_id: active.id, user_id: u.user.id,
        resume_text: form.resume_text, cover_letter: form.cover_letter,
      }).select().single();
      if (error) throw error;
      toast.success(ar ? "تم التقديم — جاري تحليل سيرتك" : "Applied — analyzing resume");
      await analyze({ data: { application_id: app.id } });
      toast.success(ar ? "اكتمل التحليل" : "Analysis complete");
      setForm({ resume_text: "", cover_letter: "" });
      setActive(null);
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Briefcase className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الشواغر الافتراضية" : "Virtual Vacancies"}</h1>
        <Link to="/applications" className="ms-auto text-sm text-gold hover:underline">{ar ? "طلباتي" : "My Applications"} →</Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-2 lg:col-span-2">
          {vacancies.map((v) => {
            const applied = apps.find((a) => a.vacancy_id === v.id);
            return (
              <div key={v.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-cream font-display text-lg">{ar ? v.title_ar : v.title_en}</h2>
                    <div className="text-xs text-cream/60">{ar ? v.virtual_companies?.name_ar : v.virtual_companies?.name_en}</div>
                    {v.description && <p className="text-sm text-cream/70 mt-2">{v.description}</p>}
                    {v.requirements && v.requirements.length > 0 && (
                      <ul className="mt-2 text-xs text-cream/60 list-disc list-inside">
                        {v.requirements.slice(0, 4).map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    )}
                  </div>
                  {applied ? (
                    <span className="rounded bg-emerald-500/20 text-emerald-300 px-2 py-1 text-xs">{ar ? "تم التقديم" : "Applied"} {applied.ai_score && `• ${applied.ai_score}/100`}</span>
                  ) : (
                    <button onClick={() => setActive(v)} className="rounded bg-gold text-navy-deep px-3 py-1.5 text-sm font-semibold">{ar ? "قدّم" : "Apply"}</button>
                  )}
                </div>
              </div>
            );
          })}
          {vacancies.length === 0 && <p className="text-cream/50">{ar ? "لا شواغر مفتوحة حالياً" : "No open vacancies"}</p>}
        </div>

        <div>
          {active && (
            <form onSubmit={apply} className="sticky top-20 rounded-xl border border-gold/40 bg-card/60 p-4 space-y-3">
              <h3 className="font-display text-cream">{ar ? "التقديم على:" : "Apply to:"} {ar ? active.title_ar : active.title_en}</h3>
              <textarea required rows={5} placeholder={ar ? "سيرتك الذاتية (نص)" : "Resume (text)"} value={form.resume_text} onChange={(e) => setForm({ ...form, resume_text: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
              <textarea rows={3} placeholder={ar ? "رسالة تقديم" : "Cover letter"} value={form.cover_letter} onChange={(e) => setForm({ ...form, cover_letter: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
              <div className="flex gap-2">
                <button disabled={busy} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {ar ? "إرسال" : "Submit"}</button>
                <button type="button" onClick={() => setActive(null)} className="rounded border border-border/60 px-3 py-2 text-sm text-cream/70">{ar ? "إلغاء" : "Cancel"}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
