import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";
import { Mail, Table as TableIcon } from "lucide-react";
import { EMAIL_SCENARIOS, scoreEmailReply, type EmailScore } from "@/data/email-training";
import { EXCEL_TASKS, checkExcelTask, type ExcelCheck } from "@/data/excel-tasks";

/** Professional-email practice with transparent deterministic rubric. */
export function EmailTrainingPanel({ ar }: { ar: boolean }) {
  const [idx, setIdx] = useState(0);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [result, setResult] = useState<EmailScore | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const s = EMAIL_SCENARIOS[idx];
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section className="rounded-2xl border border-border/50 bg-card/30 p-5">
      <div className="flex items-center gap-2 text-gold mb-3">
        <Mail className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "تدريب البريد المهني" : "Professional email training"}</h2>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {EMAIL_SCENARIOS.map((sc, i) => (
          <button key={sc.id} onClick={() => { setIdx(i); setResult(null); }} className={`text-xs rounded-full px-3 py-1 border ${i === idx ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/60"}`}>
            {L(sc.subject)} · {sc.level}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-border/40 bg-card/40 p-4 text-sm text-cream/85 mb-4">
        <p className="text-xs text-cream/55">{ar ? "من" : "From"}: {L(s.from)} — {L(s.subject)}</p>
        <p className="mt-2">{L(s.inbox)}</p>
        <p className="mt-2 text-gold">{L(s.task)}</p>
      </div>
      <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={ar ? "موضوع ردك" : "Your reply subject"} className="w-full rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream mb-2" />
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} placeholder={ar ? "اكتب ردك هنا: تحية، مضمون بأرقام، طلب محدد، خاتمة مهنية" : "Write your reply: greeting, body with numbers, specific ask, professional closing"} className="w-full rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream" />
      <button onClick={() => {
          setResult(scoreEmailReply(s, subject, body));
          setSaved("saving");
          const payload = { kind: "email" as const, scenarioId: s.id, subject, body };
          saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
            .then(() => { submission.reset(); setSaved("saved"); })
            .catch(() => setSaved("failed"));
        }} className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm">
        {ar ? "قيّم الرد واحفظ الدليل" : "Score & save evidence"}
      </button>
      {saved !== "idle" && (
        <p className="mt-2 text-xs text-cream/60">
          {saved === "saving" ? (ar ? "جاري حفظ الدليل في سجل كفاءاتك..." : "Saving evidence to your competency record...")
            : saved === "saved" ? (ar ? "حُفظ الدليل — سيظهر في شهادة خبرتك وسجل كفاءاتك." : "Evidence saved — it will appear on your experience certificate transcript.")
            : (ar ? "ظهرت نتيجتك لكن تعذر حفظ الدليل الآن؛ أعد المحاولة لاحقاً." : "Your score is shown but evidence could not be saved now; retry later.")}
        </p>
      )}
      {result && (
        <div className="mt-4 text-sm">
          <p className="text-gold font-semibold">{result.score}%</p>
          <ul className="mt-2 space-y-1 text-cream/80">
            {result.checks.map((c) => <li key={c.id}>{c.passed ? "✓" : "✗"} {L(c.label)}</li>)}
          </ul>
          <ul className="mt-2 space-y-1 text-cream/65">{result.feedback.map((f, i) => <li key={i}>{L(f)}</li>)}</ul>
          <p className="mt-3 text-xs text-cream/55">{ar ? "هيكل نموذجي: " : "Model outline: "}{s.modelOutline.map(L).join(" ← ")}</p>
        </div>
      )}
    </section>
  );
}

/** Excel file tasks: build in Excel, submit values/CSV, deterministic check. */
export function ExcelTasksPanel({ ar }: { ar: boolean }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ExcelCheck | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const t = EXCEL_TASKS[idx];
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section className="rounded-2xl border border-border/50 bg-card/30 p-5 mt-6">
      <div className="flex items-center gap-2 text-gold mb-3">
        <TableIcon className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "مهام Excel عملية بملفات" : "Practical Excel file tasks"}</h2>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {EXCEL_TASKS.map((task, i) => (
          <button key={task.id} onClick={() => { setIdx(i); setResult(null); setInput(""); }} className={`text-xs rounded-full px-3 py-1 border ${i === idx ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/60"}`}>
            {L(task.title)} · {task.level}
          </button>
        ))}
      </div>
      <p className="text-sm text-cream/85">{L(t.brief)}</p>
      <ul className="mt-2 space-y-1 text-sm text-cream/70 list-disc ps-5">{t.instructions.map((ins, i) => <li key={i}>{L(ins)}</li>)}</ul>
      <p className="mt-3 text-xs text-cream/55">{ar ? "بيانات البداية (انسخها إلى Excel):" : "Starter data (copy into Excel):"}</p>
      <pre dir="ltr" className="mt-1 rounded-lg border border-border/40 bg-card/40 p-3 text-xs text-cream/85 overflow-x-auto">{t.starterCsv}</pre>
      <p className="mt-3 text-xs text-cream/55">
        {ar ? "سلّم النتائج كل قيمة في سطر بالترتيب، أو بصيغة key,value — المطلوب: " : "Submit values one per line in order, or as key,value — required: "}
        {t.expected.map((e) => `${e.key} (${L(e.label)})`).join(" · ")}
      </p>
      <textarea dir="ltr" value={input} onChange={(e) => setInput(e.target.value)} rows={5} placeholder={t.expected.map((e) => `${e.key},`).join("\n")} className="mt-2 w-full rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream" />
      <button onClick={() => {
          setResult(checkExcelTask(t, input));
          setSaved("saving");
          const payload = { kind: "excel" as const, taskId: t.id, input };
          saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
            .then(() => { submission.reset(); setSaved("saved"); })
            .catch(() => setSaved("failed"));
        }} className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm">
        {ar ? "صحّح المهمة واحفظ الدليل" : "Check & save evidence"}
      </button>
      {saved !== "idle" && (
        <p className="mt-2 text-xs text-cream/60">
          {saved === "saving" ? (ar ? "جاري حفظ الدليل في سجل كفاءاتك..." : "Saving evidence to your competency record...")
            : saved === "saved" ? (ar ? "حُفظ الدليل — سيظهر في شهادة خبرتك وسجل كفاءاتك." : "Evidence saved — it will appear on your experience certificate transcript.")
            : (ar ? "ظهرت نتيجتك لكن تعذر حفظ الدليل الآن؛ أعد المحاولة لاحقاً." : "Your score is shown but evidence could not be saved now; retry later.")}
        </p>
      )}
      {result && (
        <div className="mt-4 text-sm">
          <p className="text-gold font-semibold">{result.score}%</p>
          <ul className="mt-2 space-y-1 text-cream/80">
            {result.results.map((r) => <li key={r.key}>{r.passed ? "✓" : "✗"} {L(r.label)}: {r.submitted ?? "—"}</li>)}
          </ul>
          <ul className="mt-2 space-y-1 text-cream/65">{result.feedback.map((f, i) => <li key={i}>{L(f)}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
