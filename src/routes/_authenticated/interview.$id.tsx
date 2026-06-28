import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, Loader2, Award, ArrowLeft, ArrowRight, Briefcase, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { sendInterviewMessage } from "@/lib/interview.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/interview/$id")({
  head: () => ({ meta: [{ title: "المقابلة الافتراضية — ACCOUNTECH" }] }),
  component: InterviewChatPage,
});

type Msg = { id: string; role: "system" | "assistant" | "user"; content: string; created_at: string };
type Interview = {
  id: string;
  status: string;
  decision: string | null;
  language: string;
  overall_score: number | null;
  technical_score: number | null;
  communication_score: number | null;
  strengths: unknown;
  weaknesses: unknown;
  training_plan: unknown;
  summary: string | null;
};

function InterviewChatPage() {
  const { id } = Route.useParams();
  const { lang } = useLang();
  const navigate = useNavigate();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const send = useServerFn(sendInterviewMessage);

  const [interview, setInterview] = useState<Interview | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const t = ar
    ? {
        loading: "جاري التحميل...",
        placeholder: "اكتب إجابتك هنا...",
        send: "إرسال",
        completed: "اكتملت المقابلة",
        decision: "القرار",
        accepted: "مقبول ✅",
        needsTraining: "يحتاج تدريب 📚",
        rejected: "غير مقبول ❌",
        overall: "النتيجة الإجمالية",
        technical: "التقني",
        communication: "التواصل",
        strengths: "نقاط القوة",
        weaknesses: "نقاط للتحسين",
        plan: "الخطة التدريبية",
        summary: "ملخص اللجنة",
        viewOffer: "عرض العمل الافتراضي",
        backToJobs: "العودة للوظائف",
        you: "أنت",
        panel: "اللجنة",
      }
    : {
        loading: "Loading...",
        placeholder: "Type your answer here...",
        send: "Send",
        completed: "Interview Completed",
        decision: "Decision",
        accepted: "Accepted ✅",
        needsTraining: "Needs Training 📚",
        rejected: "Not Selected ❌",
        overall: "Overall Score",
        technical: "Technical",
        communication: "Communication",
        strengths: "Strengths",
        weaknesses: "Areas to Improve",
        plan: "Training Plan",
        summary: "Panel Summary",
        viewOffer: "View Virtual Offer",
        backToJobs: "Back to Jobs",
        you: "You",
        panel: "Panel",
      };

  async function refresh() {
    const [{ data: iv }, { data: ms }] = await Promise.all([
      supabase.from("interviews").select("*").eq("id", id).maybeSingle(),
      supabase.from("interview_messages").select("id,role,content,created_at").eq("interview_id", id).order("created_at", { ascending: true }),
    ]);
    setInterview(iv as Interview | null);
    setMessages(((ms ?? []) as Msg[]).filter((m) => m.role !== "system"));
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    setMessages((prev) => [
      ...prev,
      { id: `tmp-${Date.now()}`, role: "user", content: text, created_at: new Date().toISOString() },
    ]);
    try {
      const res = await send({ data: { interviewId: id, content: text } });
      await refresh();
      if (res.done) {
        toast.success(ar ? "اكتملت المقابلة!" : "Interview complete!");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">{t.loading}</div>;
  if (!interview) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">404</div>;

  const isDone = interview.status === "completed";

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-8">
      <button onClick={() => navigate({ to: "/virtual-jobs" })} className="text-sm text-cream/60 hover:text-gold inline-flex items-center gap-1 mb-4">
        <Arrow className="h-3.5 w-3.5" /> {t.backToJobs}
      </button>

      {isDone && (
        <Evaluation interview={interview} t={t} />
      )}

      <div ref={scrollRef} className="rounded-2xl border border-border/40 bg-card/30 p-4 sm:p-6 h-[60vh] overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "bg-gold text-navy-deep" : "bg-navy-deep border border-gold/30 text-cream"}`}>
              <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1">
                {m.role === "user" ? t.you : t.panel}
              </div>
              {m.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-cream/60 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> {t.panel}...
          </div>
        )}
      </div>

      {!isDone && (
        <form onSubmit={onSend} className="mt-4 flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.placeholder}
            rows={2}
            disabled={sending}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend(e as unknown as React.FormEvent);
              }
            }}
            className="flex-1 resize-none rounded-md border border-border/60 bg-background px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t.send}
          </button>
        </form>
      )}
    </div>
  );
}

function Evaluation({ interview, t }: { interview: Interview; t: Record<string, string> }) {
  const strengths = (interview.strengths as string[] | null) ?? [];
  const weaknesses = (interview.weaknesses as string[] | null) ?? [];
  const plan = (interview.training_plan as string[] | null) ?? [];
  const decisionText =
    interview.decision === "accepted" ? t.accepted : interview.decision === "needs_training" ? t.needsTraining : t.rejected;
  const Icon = interview.decision === "accepted" ? CheckCircle2 : interview.decision === "rejected" ? AlertCircle : Award;

  return (
    <div className="mb-6 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/10 to-navy-deep p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-gold">
          <Icon className="h-5 w-5" />
          <h2 className="font-display text-xl text-cream">{t.completed}</h2>
        </div>
        <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          {t.decision}: {decisionText}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <Score label={t.overall} v={interview.overall_score} />
        <Score label={t.technical} v={interview.technical_score} />
        <Score label={t.communication} v={interview.communication_score} />
      </div>

      {interview.summary && <p className="text-sm text-cream/80 leading-relaxed mb-4">{interview.summary}</p>}

      <div className="grid sm:grid-cols-3 gap-3 text-sm">
        <Box title={t.strengths} items={strengths} color="text-emerald-400" />
        <Box title={t.weaknesses} items={weaknesses} color="text-amber-400" />
        <Box title={t.plan} items={plan} color="text-gold" />
      </div>

      {(interview.decision === "accepted" || interview.decision === "needs_training") && (
        <Link to="/virtual-offers" className="mt-4 inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
          <Briefcase className="h-4 w-4" /> {t.viewOffer}
        </Link>
      )}
    </div>
  );
}

function Score({ label, v }: { label: string; v: number | null }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3 text-center">
      <div className="text-2xl font-bold text-gold">{v ?? 0}</div>
      <div className="text-[11px] uppercase tracking-wider text-cream/60 mt-1">{label}</div>
    </div>
  );
}

function Box({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3">
      <div className={`text-xs font-semibold mb-2 ${color}`}>{title}</div>
      <ul className="space-y-1 text-cream/75 text-xs leading-relaxed list-disc ps-4">
        {items.map((s, i) => <li key={i}>{s}</li>)}
      </ul>
    </div>
  );
}
