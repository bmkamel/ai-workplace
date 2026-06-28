import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Inbox, ListTodo, MessageSquare, Loader2, Send, Plus, ArrowLeft, ArrowRight, Mail, CheckCircle2, Clock,
  AppWindow, Database, Receipt, Wallet, Briefcase, Package, Boxes, Building2, ShoppingCart, Users2, BarChart3,
  FileSpreadsheet, ShieldAlert, FileSignature, Workflow, BookOpen, Calculator, Landmark, GraduationCap, Bot,
  Banknote, FileCheck2, PieChart, Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { generateNextTask, submitTask, sendManagerMessage } from "@/lib/workspace.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/workspace/$id")({
  head: () => ({ meta: [{ title: "المكتب الافتراضي — BMK" }] }),
  component: WorkspacePage,
});

type Session = {
  id: string; job_title: string; status: string; tasks_completed: number;
  performance_score: number | null;
  virtual_companies: { name_ar: string; name_en: string } | null;
};
type Email = { id: string; direction: string; from_name: string; from_role: string | null; subject: string; body: string; is_read: boolean; created_at: string };
type Task = { id: string; title: string; description: string; category: string | null; difficulty: string; status: string; score: number | null; ai_feedback: string | null; points_awarded: number | null; created_at: string };
type MgrMsg = { id: string; role: string; content: string; created_at: string };

type Tab = "apps" | "inbox" | "tasks" | "manager";

function WorkspacePage() {
  const { id } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const [session, setSession] = useState<Session | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [mgrMsgs, setMgrMsgs] = useState<MgrMsg[]>([]);
  const [tab, setTab] = useState<Tab>("apps");
  const [loading, setLoading] = useState(true);

  const t = ar
    ? { back: "كل المكاتب", apps: "البرامج", inbox: "البريد", tasks: "المهام", manager: "المدير", newTask: "مهمة جديدة", submit: "إرسال للمراجعة", placeholder: "اكتب إجابتك التفصيلية...", review: "مراجعة المدير", score: "النتيجة", points: "نقاط", pending: "بانتظار التنفيذ", reviewed: "تمت المراجعة", noEmails: "لا توجد رسائل", noTasks: "لا توجد مهام بعد", mgrPlaceholder: "اسأل مديرك...", from: "من", you: "أنت", company: "الشركة", appsTitle: "محاكيات البرامج", appsDesc: "افتح أي وحدة من نظام BMK المتكامل لتنفيذ مهامك بشكل عملي." }
    : { back: "All offices", apps: "Apps", inbox: "Inbox", tasks: "Tasks", manager: "Manager", newTask: "New task", submit: "Submit for review", placeholder: "Type your detailed answer...", review: "Manager review", score: "Score", points: "pts", pending: "Pending", reviewed: "Reviewed", noEmails: "No messages", noTasks: "No tasks yet", mgrPlaceholder: "Ask your manager...", from: "From", you: "You", company: "Company", appsTitle: "Software simulators", appsDesc: "Open any BMK module to practice the task hands-on." };

  async function refresh() {
    const [se, em, tk, mm] = await Promise.all([
      supabase.from("workspace_sessions").select("id,job_title,status,tasks_completed,performance_score,virtual_companies(name_ar,name_en)").eq("id", id).maybeSingle(),
      supabase.from("internal_emails").select("*").eq("session_id", id).order("created_at", { ascending: false }),
      supabase.from("work_tasks").select("*").eq("session_id", id).order("created_at", { ascending: false }),
      supabase.from("manager_messages").select("id,role,content,created_at").eq("session_id", id).order("created_at", { ascending: true }),
    ]);
    setSession(se.data as unknown as Session);
    setEmails((em.data ?? []) as Email[]);
    setTasks((tk.data ?? []) as Task[]);
    setMgrMsgs((mm.data ?? []) as MgrMsg[]);
    setLoading(false);
  }
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [id]);

  if (loading || !session) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-cream/60">…</div>;
  }

  const companyName = session.virtual_companies ? (ar ? session.virtual_companies.name_ar : session.virtual_companies.name_en) : "—";
  const unread = emails.filter((e) => e.direction === "inbound" && !e.is_read).length;
  const pendingTasks = tasks.filter((x) => x.status !== "reviewed").length;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-6">
      <button onClick={() => navigate({ to: "/workspace" })} className="text-sm text-cream/60 hover:text-gold inline-flex items-center gap-1 mb-3">
        <Arrow className="h-3.5 w-3.5" /> {t.back}
      </button>

      {/* Desktop header */}
      <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-navy-deep to-card/40 p-5 mb-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gold/70">{t.company}</p>
            <h1 className="font-display text-2xl text-cream">{companyName}</h1>
            <p className="text-gold text-sm mt-1">{session.job_title}</p>
          </div>
          <div className="flex gap-2 text-center">
            <div className="rounded-lg border border-border/40 bg-background/40 px-4 py-2"><div className="text-xl font-bold text-gold">{session.tasks_completed ?? 0}</div><div className="text-[10px] uppercase text-cream/60">{t.tasks}</div></div>
            <div className="rounded-lg border border-border/40 bg-background/40 px-4 py-2"><div className="text-xl font-bold text-gold">{session.performance_score ?? "—"}</div><div className="text-[10px] uppercase text-cream/60">{ar ? "أداء" : "Perf"}</div></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-card/40 border border-border/40 p-1 mb-4">
        <TabBtn icon={<ListTodo className="h-4 w-4" />} label={t.tasks} active={tab === "tasks"} onClick={() => setTab("tasks")} badge={pendingTasks} />
        <TabBtn icon={<Inbox className="h-4 w-4" />} label={t.inbox} active={tab === "inbox"} onClick={() => setTab("inbox")} badge={unread} />
        <TabBtn icon={<MessageSquare className="h-4 w-4" />} label={t.manager} active={tab === "manager"} onClick={() => setTab("manager")} />
      </div>

      {tab === "tasks" && <TasksPanel sessionId={id} tasks={tasks} onChange={refresh} t={t} ar={ar} />}
      {tab === "inbox" && <InboxPanel emails={emails} onRead={refresh} t={t} ar={ar} />}
      {tab === "manager" && <ManagerPanel sessionId={id} messages={mgrMsgs} onChange={refresh} t={t} ar={ar} />}
    </div>
  );
}

function TabBtn({ icon, label, active, onClick, badge }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void; badge?: number }) {
  return (
    <button onClick={onClick} className={`relative flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-gold text-navy-deep" : "text-cream/70 hover:text-cream"}`}>
      {icon} {label}
      {!!badge && <span className={`absolute -top-1 -end-1 min-w-5 h-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${active ? "bg-navy-deep text-gold" : "bg-gold text-navy-deep"}`}>{badge}</span>}
    </button>
  );
}

function TasksPanel({ sessionId, tasks, onChange, t, ar }: { sessionId: string; tasks: Task[]; onChange: () => void; t: Record<string, string>; ar: boolean }) {
  const [generating, setGenerating] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [submission, setSubmission] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const callGen = useServerFn(generateNextTask);
  const callSubmit = useServerFn(submitTask);

  async function gen() {
    setGenerating(true);
    try { await callGen({ data: { sessionId } }); toast.success(ar ? "تم توليد مهمة" : "Task generated"); onChange(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setGenerating(false); }
  }

  async function submit(taskId: string) {
    if (submission.trim().length < 5) return;
    setSubmitting(true);
    try {
      const r = await callSubmit({ data: { taskId, submission, language: ar ? "ar" : "en" } });
      toast.success(`${t.score}: ${r.score}/100 (+${r.points} ${t.points})`);
      setOpen(null); setSubmission(""); onChange();
    } catch (e) { toast.error((e as Error).message); }
    finally { setSubmitting(false); }
  }

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={gen} disabled={generating} className="inline-flex items-center gap-1.5 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} {t.newTask}
        </button>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/60">{t.noTasks}</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const isOpen = open === task.id;
            const isDone = task.status === "reviewed";
            return (
              <div key={task.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
                <button onClick={() => { setOpen(isOpen ? null : task.id); setSubmission(""); }} className="w-full text-start">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Clock className="h-4 w-4 text-gold" />}
                        <h3 className="font-display text-cream">{task.title}</h3>
                        <span className="text-[10px] uppercase rounded px-1.5 py-0.5 bg-background/40 border border-border/40 text-cream/60">{task.difficulty}</span>
                      </div>
                      {!isOpen && <p className="text-xs text-cream/60 line-clamp-2">{task.description}</p>}
                    </div>
                    {isDone && task.score !== null && (
                      <div className="text-end">
                        <div className="text-lg font-bold text-gold">{task.score}/100</div>
                        <div className="text-[10px] text-cream/60">+{task.points_awarded} {t.points}</div>
                      </div>
                    )}
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-3 border-t border-border/30 pt-3 space-y-3">
                    <p className="text-sm text-cream/80 whitespace-pre-wrap leading-relaxed">{task.description}</p>
                    {isDone ? (
                      <div className="rounded-md border border-gold/30 bg-gold/5 p-3">
                        <div className="text-[11px] uppercase text-gold mb-1">{t.review}</div>
                        <p className="text-sm text-cream/80 whitespace-pre-wrap">{task.ai_feedback}</p>
                      </div>
                    ) : (
                      <>
                        <textarea value={submission} onChange={(e) => setSubmission(e.target.value)} placeholder={t.placeholder} rows={5} className="w-full resize-y rounded-md border border-border/60 bg-background px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold" />
                        <button onClick={() => submit(task.id)} disabled={submitting || submission.trim().length < 5} className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
                          {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} {t.submit}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InboxPanel({ emails, onRead, t, ar }: { emails: Email[]; onRead: () => void; t: Record<string, string>; ar: boolean }) {
  const [open, setOpen] = useState<string | null>(null);

  async function toggle(id: string, was: boolean) {
    setOpen(open === id ? null : id);
    if (!was && open !== id) {
      await supabase.from("internal_emails").update({ is_read: true }).eq("id", id);
      onRead();
    }
  }

  if (emails.length === 0) return <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/60">{t.noEmails}</div>;

  return (
    <div className="rounded-xl border border-border/40 bg-card/40 divide-y divide-border/30">
      {emails.map((e) => {
        const isOpen = open === e.id;
        const unread = e.direction === "inbound" && !e.is_read;
        return (
          <div key={e.id}>
            <button onClick={() => toggle(e.id, e.is_read)} className="w-full text-start p-4 hover:bg-background/30 transition-colors">
              <div className="flex items-start gap-3">
                <Mail className={`h-4 w-4 mt-1 ${unread ? "text-gold" : "text-cream/40"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm truncate ${unread ? "text-cream font-semibold" : "text-cream/70"}`}>
                      {e.direction === "inbound" ? `${e.from_name}${e.from_role ? ` · ${e.from_role}` : ""}` : `${t.you} → ${e.from_name}`}
                    </p>
                    <span className="text-[10px] text-cream/50 shrink-0">{new Date(e.created_at).toLocaleString(ar ? "ar" : "en", { dateStyle: "short", timeStyle: "short" })}</span>
                  </div>
                  <p className={`text-sm truncate mt-0.5 ${unread ? "text-cream" : "text-cream/60"}`}>{e.subject}</p>
                </div>
              </div>
            </button>
            {isOpen && (
              <div className="px-4 pb-4 pt-1 text-sm text-cream/80 whitespace-pre-wrap leading-relaxed">{e.body}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ManagerPanel({ sessionId, messages, onChange, t, ar }: { sessionId: string; messages: MgrMsg[]; onChange: () => void; t: Record<string, string>; ar: boolean }) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const callSend = useServerFn(sendManagerMessage);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages.length]);

  async function send() {
    if (!input.trim() || sending) return;
    const text = input.trim(); setInput(""); setSending(true);
    try { await callSend({ data: { sessionId, content: text, language: ar ? "ar" : "en" } }); onChange(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setSending(false); }
  }

  return (
    <div className="rounded-xl border border-border/40 bg-card/40 p-3 flex flex-col h-[65vh]">
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 p-2">
        {messages.length === 0 && <p className="text-cream/50 text-sm text-center py-8">{ar ? "ابدأ محادثة مع مديرك" : "Start a conversation with your manager"}</p>}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap leading-relaxed ${m.role === "user" ? "bg-gold text-navy-deep" : "bg-navy-deep border border-gold/30 text-cream"}`}>
              <div className="text-[10px] uppercase tracking-wider opacity-60 mb-0.5">{m.role === "user" ? t.you : ar ? "خالد · مدير" : "Khaled · Manager"}</div>
              {m.content}
            </div>
          </div>
        ))}
        {sending && <div className="flex items-center gap-2 text-cream/60 text-sm"><Loader2 className="h-4 w-4 animate-spin" /> …</div>}
      </div>
      <div className="flex gap-2 mt-2 border-t border-border/30 pt-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.mgrPlaceholder} rows={1} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} className="flex-1 resize-none rounded-md border border-border/60 bg-background px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold" />
        <button onClick={send} disabled={sending || !input.trim()} className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
