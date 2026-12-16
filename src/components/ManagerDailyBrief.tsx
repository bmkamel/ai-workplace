import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, Users } from "lucide-react";
import { getExperienceTranscript } from "@/lib/progression.functions";
import { AI_MANAGER, VIRTUAL_COLLEAGUES, buildManagerDailyBrief } from "@/data/virtual-colleagues";
import { useLang } from "@/i18n/LanguageProvider";
import { loadPreferredAddress, formalGreeting } from "@/lib/preferred-name";

/** AI-manager daily brief + virtual colleagues. Deterministic from the
 *  learner's own progress — no paid AI call by default. */
export function ManagerDailyBrief({ hasWorkspace }: { hasWorkspace: boolean }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchTranscript = useServerFn(getExperienceTranscript);
  const [brief, setBrief] = useState(() =>
    buildManagerDailyBrief({ completedTasks: 0, journalEntries: 0, meetings: 0, certificates: 0, competencyCount: 0, hasWorkspace }),
  );
  useEffect(() => {
    let cancelled = false;
    fetchTranscript({} as never)
      .then((d) => {
        if (cancelled) return;
        const dayIndex = Math.floor(Date.now() / 86400000);
        setBrief(buildManagerDailyBrief({
          completedTasks: d.summary.completed_tasks,
          journalEntries: d.summary.journal_entries,
          meetings: d.summary.meetings,
          certificates: d.summary.certificates,
          competencyCount: d.competencies.length,
          hasWorkspace,
        }, dayIndex));
      })
      .catch(() => { /* keep deterministic fallback brief */ });
    return () => { cancelled = true; };
  }, [fetchTranscript, hasWorkspace]);

  return (
    <section className="mb-6 rounded-2xl border border-border/50 bg-card/30 p-5">
      <div className="flex items-center gap-2 text-gold mb-1">
        <Briefcase className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{formalGreeting(loadPreferredAddress(), ar)} — {ar ? "اجتماع الصباح مع المدير" : "Morning stand-up with the manager"}</h2>
      </div>
      <p className="text-xs text-cream/55 mb-3">{ar ? AI_MANAGER.function.ar : AI_MANAGER.function.en}</p>
      <p className="text-cream/90 text-sm font-medium mb-3">{ar ? brief.focus.ar : brief.focus.en}</p>
      <ol className="grid gap-2 sm:grid-cols-2 text-sm text-cream/80 mb-4">
        {brief.priorities.map((p, i) => (
          <li key={i} className="rounded-lg border border-border/40 bg-card/40 px-3 py-2">{i + 1}. {ar ? p.ar : p.en}</li>
        ))}
      </ol>
      <div className="flex items-center gap-2 text-gold mb-2">
        <Users className="h-4 w-4" />
        <h3 className="text-sm font-semibold text-cream">{ar ? "زملاؤك الافتراضيون" : "Your virtual colleagues"}</h3>
        <span className="text-[11px] text-cream/50">{ar ? "(شخصيات خيالية معلنة)" : "(declared fictional personas)"}</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {VIRTUAL_COLLEAGUES.map((c) => (
          <div key={c.id} className={`rounded-lg border p-3 ${c.id === brief.colleague.id ? "border-gold/60 bg-gold/10" : "border-border/40 bg-card/40"}`}>
            <div className="text-sm font-semibold text-cream">{ar ? c.name.ar : c.name.en}</div>
            <div className="text-xs text-gold mt-0.5">{ar ? c.role.ar : c.role.en}</div>
            <p className="text-xs text-cream/65 mt-1 leading-relaxed">{ar ? c.function.ar : c.function.en}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        <Link to="/office" className="text-gold underline">{ar ? "فتح المكتب الافتراضي" : "Open the virtual office"}</Link>
        <Link to="/transcript" className="text-gold underline">{ar ? "شهادة الخبرة وسجل الكفاءات" : "Experience certificate & competency transcript"}</Link>
      </div>
    </section>
  );
}
