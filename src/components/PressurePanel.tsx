import { useEffect, useState } from "react";
import { AlarmClock } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { buildPressureEvent, pressureFeedback, virtualClock } from "@/lib/pressure-mechanics";
import { useServerFn } from "@tanstack/react-start";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";

/** Virtual clock + month-end close / surprise-audit pressure event.
 *  Deterministic from calendar day; saving records learner-attested
 *  checklist evidence for the experience-certificate transcript. */
export function PressurePanel() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [done, setDone] = useState<boolean[]>([]);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const virtualDay = Math.floor(Date.now() / 86400000) % 365 + 1;
  const clock = virtualClock(virtualDay);
  const task = buildPressureEvent({ completedTasks: 10, journalEntries: 20, openTasks: 3, virtualDay });
  useEffect(() => { setDone(task.checklist.map(() => false)); }, [task.id]);
  const completed = done.filter(Boolean).length;
  const fb = pressureFeedback(task, completed);
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-5">
      <div className="flex items-center gap-2 text-amber-500 mb-1">
        <AlarmClock className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "ضغط العمل الفعلي" : "Real-work pressure"}</h2>
      </div>
      <p className="text-xs text-cream/60 mb-2">{L(clock.label)} · {ar ? `الاستحقاق خلال ${task.dueInVirtualDays} يوم افتراضي` : `Due in ${task.dueInVirtualDays} virtual day(s)`}</p>
      <p className="text-cream/90 text-sm font-semibold">{L(task.title)}</p>
      <p className="text-sm text-cream/75 mt-1 mb-3">{L(task.brief)}</p>
      <ul className="grid gap-2 sm:grid-cols-2 text-sm text-cream/85">
        {task.checklist.map((c, i) => (
          <li key={i}>
            <label className="flex items-start gap-2 rounded-lg border border-border/40 bg-card/40 px-3 py-2 cursor-pointer">
              <input type="checkbox" checked={!!done[i]} onChange={() => setDone(done.map((d, j) => (j === i ? !d : d)))} className="mt-1" />
              <span>{L(c)}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="text-xs text-cream/60 mt-3">{ar ? "العاقبة داخل المحاكاة: " : "In-simulation consequence: "}{L(task.consequence)}</p>
      <p className="text-sm text-gold mt-2">{fb.score}% — {L(fb.message)}</p>
      <button
        onClick={() => {
          setSaved("saving");
          const payload = { kind: "pressure" as const, virtualDay, checklist: done };
          saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
            .then(() => { submission.reset(); setSaved("saved"); })
            .catch(() => setSaved("failed"));
        }}
        className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm"
      >
        {ar ? "اعتماد الدليل في سجل كفاءاتي" : "Record evidence on my transcript"}
      </button>
      <p className="text-[11px] text-cream/50 mt-2">
        {ar ? "دليل الضغط إقرار ذاتي بإتمام قائمة التحقق، ويوسم كذلك في شهادة الخبرة." : "Pressure evidence is a self-reported checklist completion and is labelled as such on the certificate."}
      </p>
      {saved !== "idle" && (
        <p className="mt-1 text-xs text-cream/60">
          {saved === "saving" ? (ar ? "جاري الحفظ..." : "Saving...")
            : saved === "saved" ? (ar ? "حُفظ الدليل في سجل كفاءاتك." : "Evidence saved to your competency record.")
            : (ar ? "تعذر حفظ الدليل الآن؛ أعد المحاولة لاحقاً." : "Evidence could not be saved now; retry later.")}
        </p>
      )}
    </section>
  );
}
