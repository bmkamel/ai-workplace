import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { generateCorporateEvent, listCorporateEvents, resolveCorporateEvent } from "@/lib/corporate-events.functions";
import { AlertTriangle, Sparkles, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/events")({
  head: () => ({ meta: [{ title: "Corporate Events — BMK" }] }),
  component: EventsPage,
});

type Ev = {
  id: string; event_type: string; severity: string; status: string;
  title_en: string; title_ar: string; body_en: string | null; body_ar: string | null;
  xp_reward: number; due_at: string | null; resolved_at: string | null; created_at: string;
};

const SEV_COLOR: Record<string, string> = {
  low: "border-green-400/40 text-green-300",
  medium: "border-amber-400/40 text-amber-300",
  high: "border-orange-400/40 text-orange-300",
  critical: "border-red-400/40 text-red-300",
};

function EventsPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [events, setEvents] = useState<Ev[]>([]);
  const [busy, setBusy] = useState(false);
  const list = useServerFn(listCorporateEvents);
  const gen = useServerFn(generateCorporateEvent);
  const resolve = useServerFn(resolveCorporateEvent);

  const refresh = useCallback(async () => { setEvents((await list({})) as Ev[]); }, [list]);
  useEffect(() => { void refresh(); }, [refresh]);

  async function trigger() {
    setBusy(true);
    try { await gen({}); toast.success(ar ? "تم توليد حدث جديد" : "New event generated"); await refresh(); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  async function done(id: string) {
    const submission = window.prompt(
      ar
        ? "صف بإيجاز الإجراء الذي اتخذته لحل هذا الحدث (40 حرفاً على الأقل)"
        : "Briefly describe the action you took to resolve this event (at least 40 chars)",
    );
    if (!submission || submission.trim().length < 40) {
      toast.error(ar ? "يجب كتابة 40 حرفاً على الأقل" : "At least 40 characters required");
      return;
    }
    try {
      const r = (await resolve({ data: { id, submission: submission.trim() } })) as { awarded: number; cappedDaily: boolean };
      toast.success(
        r.cappedDaily
          ? (ar ? `أُنجز — الحد اليومي تم بلوغه (+${r.awarded})` : `Resolved — daily cap reached (+${r.awarded})`)
          : (ar ? `أُنجز — كسبت ${r.awarded} نقاط` : `Resolved — earned ${r.awarded} XP`),
      );
      await refresh();
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-7 w-7 text-amber-400" />
          <div>
            <h1 className="font-display text-2xl text-cream">{ar ? "أحداث مؤسسية" : "Corporate Events"}</h1>
            <p className="text-cream/60 text-sm">{ar ? "أزمات وتدقيقات واجتماعات تُحقن في يومك — تعامل معها لكسب نقاط الخبرة." : "Crises, audits, and meetings injected into your day — resolve them to earn XP."}</p>
          </div>
        </div>
        <button onClick={() => void trigger()} disabled={busy} className="rounded bg-gold px-4 py-2 text-navy-deep font-semibold inline-flex items-center gap-2 disabled:opacity-50">
          <Sparkles className="h-4 w-4" />{ar ? "توليد حدث" : "Trigger Event"}
        </button>
      </div>

      <div className="grid gap-3">
        {events.length === 0 && <p className="text-cream/50 text-sm text-center py-10">{ar ? "لا توجد أحداث بعد. اضغط «توليد حدث»." : "No events yet. Click Trigger Event."}</p>}
        {events.map((e) => (
          <div key={e.id} className={`rounded-xl border bg-card/40 p-4 ${SEV_COLOR[e.severity] ?? ""}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded border border-current/40">{e.severity}</span>
                  <span className="text-[10px] text-cream/40">{e.event_type}</span>
                </div>
                <h3 className="font-display text-cream text-lg">{ar ? e.title_ar : e.title_en}</h3>
                <p className="text-cream/70 text-sm mt-1">{ar ? e.body_ar : e.body_en}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-cream/50">
                  {e.due_at && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(e.due_at).toLocaleString()}</span>}
                  <span>+{e.xp_reward} XP</span>
                </div>
              </div>
              {e.status === "open" ? (
                <button onClick={() => void done(e.id)} className="rounded border border-gold/40 text-gold px-3 py-1.5 text-sm hover:bg-gold/10">{ar ? "إنجاز" : "Resolve"}</button>
              ) : (
                <span className="inline-flex items-center gap-1 text-green-400 text-xs"><CheckCircle2 className="h-4 w-4" />{ar ? "مُنجز" : "Done"}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
