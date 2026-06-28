import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { submitOfficeExercise } from "@/lib/intelligence.functions";
import { toast } from "sonner";
import { Loader2, Sparkles, Table, FileText, Presentation } from "lucide-react";

export const Route = createFileRoute("/_authenticated/office-skills")({
  head: () => ({ meta: [{ title: "مهارات Office — BMK" }] }),
  component: OfficeSkillsPage,
});

type Ex = { id: string; slug: string; app: string; title_en: string; title_ar: string; brief_en: string; brief_ar: string; difficulty: string; estimated_minutes: number };
type Sub = { id: string; exercise_id: string; ai_score: number | null; ai_feedback: string | null; created_at: string };

const ICONS: Record<string, typeof Table> = { excel: Table, word: FileText, powerpoint: Presentation };

function OfficeSkillsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [exs, setExs] = useState<Ex[]>([]);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [activeApp, setActiveApp] = useState<"all" | "excel" | "word" | "powerpoint">("all");
  const [current, setCurrent] = useState<Ex | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = useServerFn(submitOfficeExercise);

  async function load() {
    const { data } = await supabase.from("office_exercises").select("*").order("sort_order");
    setExs((data ?? []) as Ex[]);
    const { data: s } = await supabase.from("office_submissions").select("id, exercise_id, ai_score, ai_feedback, created_at").order("created_at", { ascending: false });
    setSubs((s ?? []) as Sub[]);
  }
  useEffect(() => { load(); }, []);

  async function send() {
    if (!current || text.length < 20) { toast.error(ar ? "اكتب التسليم" : "Write your submission"); return; }
    setBusy(true);
    try {
      await submit({ data: { exerciseId: current.id, submission: text } });
      toast.success(ar ? "تم التقييم" : "Evaluated");
      setText(""); setCurrent(null); load();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  }

  const filtered = activeApp === "all" ? exs : exs.filter((e) => e.app === activeApp);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <h1 className="font-display text-2xl font-bold text-cream mb-2">{ar ? "تدريبات Excel / Word / PowerPoint" : "Excel / Word / PowerPoint Drills"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "نفّذ المهمة، ألصق ملخص حلك، وسيقيّمك المدير AI ويعيد لك ملاحظات." : "Do the task, paste a summary of your solution, and the AI manager will score it and give feedback."}</p>

      <div className="mb-4 flex gap-1 border-b border-border/40">
        {[
          { k: "all", l: ar ? "الكل" : "All" },
          { k: "excel", l: "Excel" },
          { k: "word", l: "Word" },
          { k: "powerpoint", l: "PowerPoint" },
        ].map((t) => (
          <button key={t.k} onClick={() => setActiveApp(t.k as typeof activeApp)} className={`px-3 py-2 text-sm border-b-2 ${activeApp === t.k ? "border-gold text-gold" : "border-transparent text-cream/60"}`}>{t.l}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {filtered.map((e) => {
          const Icon = ICONS[e.app] ?? FileText;
          const mySub = subs.find((s) => s.exercise_id === e.id);
          return (
            <div key={e.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-gold/10 p-2"><Icon className="h-5 w-5 text-gold" /></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div className="font-semibold text-cream">{ar ? e.title_ar : e.title_en}</div>
                    <span className="text-xs rounded bg-card/60 px-2 py-0.5 text-cream/70">{e.difficulty} · {e.estimated_minutes}m</span>
                  </div>
                  <p className="text-sm text-cream/70 mt-1">{ar ? e.brief_ar : e.brief_en}</p>
                  {mySub && (
                    <div className="mt-2 rounded bg-card/60 p-2 text-xs">
                      <span className="text-gold font-display text-base mr-2">{Number(mySub.ai_score ?? 0).toFixed(0)}</span>
                      <span className="text-cream/70">{mySub.ai_feedback}</span>
                    </div>
                  )}
                  <button onClick={() => { setCurrent(e); setText(""); }} className="mt-2 text-xs rounded border border-gold/40 px-3 py-1 text-gold hover:bg-gold/10">{mySub ? (ar ? "إعادة المحاولة" : "Retry") : (ar ? "ابدأ" : "Start")}</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setCurrent(null)}>
          <div className="bg-card rounded-xl border border-border/40 p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-xl text-cream mb-2">{ar ? current.title_ar : current.title_en}</h2>
            <p className="text-sm text-cream/70 mb-3">{ar ? current.brief_ar : current.brief_en}</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} placeholder={ar ? "صف حلك خطوة بخطوة..." : "Describe your solution step by step..."} className="w-full rounded bg-navy-deep border border-border/40 px-3 py-2 text-cream text-sm" />
            <div className="mt-3 flex justify-end gap-2">
              <button onClick={() => setCurrent(null)} className="rounded border border-border/40 px-4 py-2 text-sm text-cream/70">{ar ? "إلغاء" : "Cancel"}</button>
              <button disabled={busy} onClick={send} className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {ar ? "إرسال للتقييم" : "Submit for AI review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
