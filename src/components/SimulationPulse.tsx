import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlarmClock, ClipboardCheck, ShieldAlert, Users, Sunrise } from "lucide-react";
import { getLearnerSummary } from "@/lib/learner-summary.functions";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { buildManagerBrief, VIRTUAL_MANAGER } from "@/lib/manager-brief";
import {
  auditFeedback, auditStatus, closeOutcome, deadlineUrgency, MONTH_END_CHECKLIST, surpriseAudit,
  URGENCY_LABEL, virtualClock, VIRTUAL_MONTH_DAYS, type Urgency,
} from "@/lib/pressure";
import { COLLEAGUES_FICTION_NOTE, getColleague, VIRTUAL_COLLEAGUES } from "@/data/virtual-colleagues";

const TONE: Record<Urgency, string> = {
  calm: "border-emerald-500/40 text-emerald-300",
  watch: "border-amber-500/40 text-amber-300",
  urgent: "border-red-500/50 text-red-300",
  overdue: "border-red-500/60 text-red-300",
};

function useStoredKeys(storageKey: string | null) {
  const [keys, setKeys] = useState<string[]>([]);
  useEffect(() => {
    if (!storageKey) return;
    try { const v = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"); setKeys(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []); } catch { setKeys([]); }
  }, [storageKey]);
  const toggle = (k: string) => setKeys((prev) => {
    const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k];
    if (storageKey) { try { window.localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* storage unavailable */ } }
    return next;
  });
  return [keys, toggle] as const;
}

/**
 * Manager morning brief, virtual clock, month-end close, surprise audit and colleagues.
 * Everything is computed in the browser from the learner's own progress; no AI call is made.
 */
export function SimulationPulse({ ar, compact = false }: { ar: boolean; compact?: boolean }) {
  const { user } = useAuth();
  const fetchSummary = useServerFn(getLearnerSummary);
  const { data, isPending, isError } = useQuery({ queryKey: ["learner-summary"], queryFn: () => fetchSummary(), staleTime: 30000 });
  // The clock needs today's date, so it is set after the page loads in the browser.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);

  const clock = useMemo(() => (user && now ? virtualClock(new Date(user.created_at), now) : null), [user, now]);
  const audit = useMemo(() => (user && clock ? surpriseAudit(user.id, clock.monthIndex) : null), [user, clock]);
  const scope = user && clock ? `${user.id}.${clock.monthIndex}` : null;
  const [closeDone, toggleClose] = useStoredKeys(scope ? `bmk.close.${scope}` : null);
  const [auditDone, toggleAudit] = useStoredKeys(scope ? `bmk.audit.${scope}` : null);
  const tr = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);

  if (isPending || !clock || !audit) {
    return <section aria-busy="true" className="mb-8 rounded-2xl border border-border/40 bg-card/30 p-5"><span role="status" className="sr-only">{ar ? "جارٍ تحميل موجز اليوم" : "Loading today's brief"}</span><Skeleton className="h-6 w-56" /><Skeleton className="mt-3 h-4 w-full" /><Skeleton className="mt-2 h-4 w-2/3" /></section>;
  }
  if (isError || !data) return null;

  const status = auditStatus(audit, clock.day);
  const auditVisible = status !== "upcoming";
  const auditOpen = status === "open" && auditDone.length < audit.requests.length;
  const brief = buildManagerBrief({
    step: data.step, taskTitle: data.task?.title ?? null, tasksDone: data.tasksDone,
    lessonsPassed: data.lessonsPassed, certificates: data.certificates, clock, auditOpen,
  });
  const outcome = closeOutcome(closeDone, clock.daysToMonthEnd);
  const closeUrgency = deadlineUrgency(clock.daysToMonthEnd);
  const ask = getColleague(brief.askColleague);

  return (
    <section data-testid="simulation-pulse" dir={ar ? "rtl" : "ltr"} className="mb-8 rounded-2xl border border-gold/40 bg-card/30 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-gold"><Sunrise className="h-5 w-5" aria-hidden="true" /><h2 className="font-display text-lg text-cream">{ar ? "موجز الصباح من مديرك" : "Your manager's morning brief"}</h2></div>
          <p className="mt-1 text-xs text-cream/60">{tr(VIRTUAL_MANAGER.name)} · {tr(VIRTUAL_MANAGER.role)}</p>
        </div>
        <div data-testid="virtual-clock" className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${TONE[brief.urgency]}`}>
          <AlarmClock className="h-4 w-4" aria-hidden="true" />
          <span>{ar ? `اليوم ${clock.day} من ${VIRTUAL_MONTH_DAYS}` : `Day ${clock.day} of ${VIRTUAL_MONTH_DAYS}`} · {tr(URGENCY_LABEL[brief.urgency])}</span>
        </div>
      </div>
      <p className="mt-3 text-sm text-cream/85">{tr(brief.greeting)}</p>
      <p className="mt-1 font-semibold text-cream break-words">{tr(brief.priority)}</p>
      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-cream/80">
        {brief.points.map((p) => <li key={p.en}>{tr(p)}</li>)}
      </ul>
      <p className="mt-3 text-sm text-cream/80">
        {ar ? "إن احتجت مساعدة اليوم: " : "If you need help today: "}
        <span className="font-semibold text-gold">{tr(ask.name)}</span> — {tr(ask.role)}. {tr(ask.escalation)}
      </p>

      {auditVisible && (
        <div data-testid="surprise-audit" className={`mt-5 rounded-xl border p-4 ${status === "overdue" ? "border-red-500/50" : "border-amber-500/40"}`}>
          <div className="flex items-center gap-2 text-cream"><ShieldAlert className="h-4 w-4 text-gold" aria-hidden="true" /><h3 className="text-sm font-semibold">{tr(audit.title)}</h3></div>
          <p className="mt-1 text-xs text-cream/60">{ar ? `مهلة التسليم: اليوم ${audit.dueDay} من الشهر الافتراضي` : `Due: day ${audit.dueDay} of the virtual month`}</p>
          <ul className="mt-2 grid gap-1.5">
            {audit.requests.map((r, i) => (
              <li key={r.en}><label className="flex items-start gap-2 text-sm text-cream/85"><input type="checkbox" className="mt-1 accent-[var(--gold)]" checked={auditDone.includes(String(i))} onChange={() => toggleAudit(String(i))} /><span>{tr(r)}</span></label></li>
            ))}
          </ul>
          <p role="status" className="mt-2 text-xs text-cream/75">{tr(auditFeedback(auditDone.length, audit.requests.length, status))}</p>
        </div>
      )}

      {(clock.closeOpen || !compact) && (
        <div data-testid="month-end-close" className="mt-5 rounded-xl border border-border/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-cream"><ClipboardCheck className="h-4 w-4 text-gold" aria-hidden="true" /><h3 className="text-sm font-semibold">{ar ? "إقفال الشهر" : "Month-end close"} · {outcome.done}/{outcome.total}</h3></div>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] ${TONE[closeUrgency]}`}>
              {clock.closeOpen ? (ar ? `بقي ${clock.daysToMonthEnd} يومًا افتراضيًا` : `${clock.daysToMonthEnd} virtual day(s) left`) : (ar ? `يبدأ الإقفال في اليوم 26` : `Close opens on day 26`)}
            </span>
          </div>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {MONTH_END_CHECKLIST.map((item) => (
              <li key={item.key}><label className="flex items-start gap-2 text-sm text-cream/85"><input type="checkbox" className="mt-1 accent-[var(--gold)]" checked={closeDone.includes(item.key)} onChange={() => toggleClose(item.key)} /><span>{tr(item.label)}</span></label></li>
            ))}
          </ul>
          <p role="status" className="mt-2 text-xs text-cream/80">{tr(outcome.consequence)} {tr(outcome.feedback)}</p>
        </div>
      )}

      {!compact && (
        <details className="mt-5">
          <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-cream"><Users className="h-4 w-4 text-gold" aria-hidden="true" />{ar ? "زملاؤك الافتراضيون ومسار التصعيد" : "Your virtual colleagues and escalation path"}</summary>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {VIRTUAL_COLLEAGUES.map((c) => (
              <li key={c.key} className="rounded-lg border border-border/40 bg-background/40 p-3 text-sm">
                <p className="font-semibold text-cream">{tr(c.name)} <span className="font-normal text-gold">· {tr(c.role)}</span></p>
                <p className="mt-1 text-cream/75">{tr(c.helpsWith)}</p>
                <p className="mt-1 text-xs text-cream/60">{tr(c.escalation)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-cream/60">{tr(COLLEAGUES_FICTION_NOTE)}</p>
        </details>
      )}
      <p className="mt-4 text-[11px] leading-relaxed text-cream/55">
        {ar ? "الساعة والإقفال والتدقيق والعواقب كلها داخل المحاكاة التدريبية فقط، وتُحفظ علامات الإنجاز على هذا الجهاز." : "The clock, close, audit and consequences exist only inside the training simulation; your ticks are saved on this device."}
      </p>
    </section>
  );
}
