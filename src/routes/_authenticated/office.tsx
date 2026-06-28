import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { generateDailySchedule, runWeeklyMeeting, evaluatePerformance } from "@/lib/office.functions";
import { Monitor, Calendar, FileText, Users, Sparkles, Loader2, ClipboardCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/office")({
  head: () => ({ meta: [{ title: "المكتب الرقمي — BMK" }] }),
  component: OfficePage,
});

type Sched = { id: string; schedule_date: string; items: { time: string; title: string; type: string; duration_min: number }[] };
type Meeting = { id: string; meeting_date: string; ai_summary: string | null; action_items: string[] | null };
type Review = { id: string; overall_score: number | null; ai_assessment: string | null; promotion_recommended: boolean; period_start: string; period_end: string };
type Doc = { id: string; name: string; description: string | null; category: string; content: string | null };

function OfficePage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [tab, setTab] = useState<"schedule" | "meetings" | "reviews" | "documents">("schedule");
  const [schedule, setSchedule] = useState<Sched | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [busy, setBusy] = useState(false);
  const genSched = useServerFn(generateDailySchedule);
  const genMeeting = useServerFn(runWeeklyMeeting);
  const genReview = useServerFn(evaluatePerformance);

  async function load() {
    const today = new Date().toISOString().slice(0, 10);
    const { data: s } = await supabase.from("daily_schedules").select("*").eq("schedule_date", today).maybeSingle();
    setSchedule(s as unknown as Sched | null);
    const { data: m } = await supabase.from("weekly_meetings").select("*").order("meeting_date", { ascending: false }).limit(10);
    setMeetings((m ?? []) as unknown as Meeting[]);
    const { data: r } = await supabase.from("performance_reviews").select("*").order("period_end", { ascending: false }).limit(10);
    setReviews((r ?? []) as Review[]);
    const { data: d } = await supabase.from("company_documents").select("id, name, description, category, content").order("category");
    setDocs((d ?? []) as Doc[]);
  }
  useEffect(() => { load(); }, []);

  async function action(fn: () => Promise<unknown>, msg: string) {
    setBusy(true);
    try { await fn(); toast.success(msg); load(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Monitor className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "المكتب الرقمي" : "Digital Office"}</h1>
      </div>

      <div className="mb-4 flex gap-1 border-b border-border/40">
        {[
          { k: "schedule", l_ar: "جدولي اليوم", l_en: "Today", icon: Calendar },
          { k: "meetings", l_ar: "اجتماعاتي", l_en: "Meetings", icon: Users },
          { k: "reviews", l_ar: "تقييماتي", l_en: "Reviews", icon: ClipboardCheck },
          { k: "documents", l_ar: "المستندات", l_en: "Documents", icon: FileText },
        ].map(({ k, l_ar, l_en, icon: Icon }) => (
          <button key={k} onClick={() => setTab(k as typeof tab)} className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm border-b-2 transition ${tab === k ? "border-gold text-gold" : "border-transparent text-cream/60 hover:text-cream"}`}>
            <Icon className="h-4 w-4" /> {ar ? l_ar : l_en}
          </button>
        ))}
      </div>

      {tab === "schedule" && (
        <div>
          {!schedule && (
            <div className="rounded-xl border border-border/40 p-8 text-center">
              <p className="text-cream/70 mb-4">{ar ? "لم يُولَّد جدول اليوم بعد" : "Today's schedule not generated"}</p>
              <button disabled={busy} onClick={() => action(() => genSched({ data: {} }), ar ? "تم التوليد" : "Generated")} className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {ar ? "توليد جدول اليوم" : "Generate Today"}
              </button>
            </div>
          )}
          {schedule && (
            <div className="space-y-2">
              {schedule.items?.map((it, i) => (
                <div key={i} className="rounded-lg border border-border/40 bg-card/40 p-3 flex items-center gap-3">
                  <div className="font-mono text-gold w-20">{it.time}</div>
                  <div className="flex-1">
                    <div className="text-cream">{it.title}</div>
                    <div className="text-xs text-cream/50">{it.type} • {it.duration_min} min</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "meetings" && (
        <div>
          <button disabled={busy} onClick={() => action(() => genMeeting({ data: {} as never }), ar ? "تم إنشاء الاجتماع" : "Meeting created")} className="mb-4 inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {ar ? "اجتماع أسبوعي جديد" : "Run Weekly 1:1"}
          </button>
          <div className="space-y-2">
            {meetings.map((m) => (
              <div key={m.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
                <div className="text-xs text-cream/50">{m.meeting_date}</div>
                {m.ai_summary && <p className="text-cream/80 mt-2 text-sm">{m.ai_summary}</p>}
                {m.action_items && m.action_items.length > 0 && (
                  <ul className="mt-2 text-xs text-gold list-disc list-inside">{m.action_items.map((a, i) => <li key={i}>{a}</li>)}</ul>
                )}
              </div>
            ))}
            {meetings.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا اجتماعات" : "No meetings yet"}</p>}
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <div>
          <button disabled={busy} onClick={() => action(() => genReview({ data: {} as never }), ar ? "تم التقييم" : "Reviewed")} className="mb-4 inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {ar ? "تقييم أداء جديد" : "Run Performance Review"}
          </button>
          <div className="space-y-2">
            {reviews.map((r) => (
              <div key={r.id} className={`rounded-xl border p-4 ${r.promotion_recommended ? "border-gold bg-gold/5" : "border-border/40 bg-card/40"}`}>
                <div className="flex justify-between">
                  <div className="text-cream font-semibold">{r.period_start} → {r.period_end}</div>
                  <div className="font-display text-2xl text-gold">{Number(r.overall_score ?? 0).toFixed(1)}</div>
                </div>
                {r.ai_assessment && <p className="text-cream/80 mt-2 text-sm">{r.ai_assessment}</p>}
                {r.promotion_recommended && <div className="mt-2 inline-block rounded bg-gold/20 text-gold px-2 py-0.5 text-xs">⭐ {ar ? "موصى بالترقية" : "Promotion recommended"}</div>}
              </div>
            ))}
            {reviews.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا تقييمات" : "No reviews"}</p>}
          </div>
        </div>
      )}

      {tab === "documents" && (
        <div className="grid sm:grid-cols-2 gap-3">
          {docs.map((d) => (
            <div key={d.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <div className="flex justify-between items-start">
                <div className="font-semibold text-cream">{d.name}</div>
                <span className="rounded bg-card/60 px-2 py-0.5 text-xs text-cream/70">{d.category}</span>
              </div>
              {d.description && <p className="text-sm text-cream/70 mt-1">{d.description}</p>}
              {d.content && <details className="mt-2"><summary className="text-xs text-gold cursor-pointer">{ar ? "عرض" : "View"}</summary><pre className="mt-2 text-xs text-cream/70 whitespace-pre-wrap">{d.content}</pre></details>}
            </div>
          ))}
          {docs.length === 0 && <p className="text-cream/50 text-sm sm:col-span-2">{ar ? "لا مستندات" : "No documents"}</p>}
        </div>
      )}
    </div>
  );
}
