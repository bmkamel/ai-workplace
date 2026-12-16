import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Download } from "lucide-react";
import { EMAIL_SCENARIOS, scoreEmail, type EmailScore } from "@/data/email-training";
import { EXCEL_TASKS, checkExcelTask, parseAnswersCsv, type ExcelCheck } from "@/data/excel-tasks";

const field = "w-full rounded-md border border-border/50 bg-background/60 px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none";

export function EmailPracticeTab({ ar }: { ar: boolean }) {
  const [id, setId] = useState(EMAIL_SCENARIOS[0]?.id ?? "");
  const scenario = EMAIL_SCENARIOS.find((s) => s.id === id) ?? EMAIL_SCENARIOS[0];
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [score, setScore] = useState<EmailScore | null>(null);
  const tr = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  if (!scenario) return null;
  const pick = (next: string) => { setId(next); setSubject(""); setBody(""); setScore(null); };

  return (
    <div data-testid="email-practice" dir={ar ? "rtl" : "ltr"}>
      <p className="mb-4 text-sm text-cream/70">
        {ar ? "اكتب رسالتك ثم اضغط «قيّم». التقييم قواعد ثابتة معلنة، وليس ذكاءً اصطناعيًا، وترى سبب كل درجة." : "Write your email, then press “Score”. Scoring uses fixed, published rules, not AI, and you see the reason for every mark."}
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {EMAIL_SCENARIOS.map((s) => (
          <button key={s.id} type="button" onClick={() => pick(s.id)} aria-pressed={s.id === scenario.id}
            className={`rounded-full border px-3 py-1 text-xs ${s.id === scenario.id ? "border-gold/60 bg-gold/15 text-gold" : "border-border/40 text-cream/70 hover:text-cream"}`}>
            {tr(s.title)}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border/40 bg-card/40 p-4">
          <p className="text-xs text-cream/60">{ar ? "من: " : "From: "}{tr(scenario.from)}</p>
          <p className="mt-1 text-sm font-semibold text-cream">{tr(scenario.incomingSubject)}</p>
          <p className="mt-2 text-sm leading-relaxed text-cream/85">{tr(scenario.incoming)}</p>
          <p className="mt-3 rounded-md border border-gold/30 bg-gold/5 p-2 text-sm text-cream"><span className="font-semibold text-gold">{scenario.kind === "reply" ? (ar ? "المطلوب (رد): " : "Task (reply): ") : (ar ? "المطلوب (كتابة): " : "Task (write): ")}</span>{tr(scenario.task)}</p>
        </div>
        <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setScore(scoreEmail(scenario, subject, body)); }}>
          <label className="grid gap-1 text-sm text-cream/80">{ar ? "عنوان الرسالة" : "Subject"}
            <input className={field} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} />
          </label>
          <label className="grid gap-1 text-sm text-cream/80">{ar ? "نص الرسالة" : "Message"}
            <textarea className={`${field} min-h-56 resize-y`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} />
          </label>
          <button type="submit" disabled={!body.trim()} className="justify-self-start rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">{ar ? "قيّم رسالتي" : "Score my email"}</button>
        </form>
      </div>
      {score && (
        <div role="status" data-testid="email-score" className="mt-5 rounded-xl border border-gold/40 bg-card/40 p-4">
          <p className="font-display text-xl text-gold">{score.total}/100 · {score.band === "strong" ? (ar ? "رسالة قوية" : "Strong email") : score.band === "good" ? (ar ? "جيدة مع ملاحظات" : "Good, with notes") : (ar ? "تحتاج تحسينًا" : "Needs work")}</p>
          <ul className="mt-3 grid gap-2">
            {score.lines.map((l) => (
              <li key={l.key} className="rounded-lg border border-border/40 bg-background/40 p-3 text-sm">
                <p className="flex items-center justify-between gap-3 font-semibold text-cream"><span>{tr(l.label)}</span><span className="text-gold">{l.earned}/{l.max}</span></p>
                {l.met.map((m) => <p key={m.en} className="mt-1 flex items-start gap-1.5 text-emerald-300"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />{tr(m)}</p>)}
                {l.missing.map((m) => <p key={m.en} className="mt-1 flex items-start gap-1.5 text-amber-300"><XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />{ar ? "ناقص: " : "Missing: "}{tr(m)}</p>)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function ExcelTasksTab({ ar }: { ar: boolean }) {
  const [id, setId] = useState(EXCEL_TASKS[0]?.id ?? "");
  const task = EXCEL_TASKS.find((t) => t.id === id) ?? EXCEL_TASKS[0];
  const [values, setValues] = useState<Record<string, string>>({});
  const [csv, setCsv] = useState("");
  const [result, setResult] = useState<ExcelCheck | null>(null);
  const tr = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  const rows = useMemo(() => (task ? task.starterCsv.trim().split("\n").map((r) => r.split(",")) : []), [task]);
  if (!task) return null;
  const pick = (next: string) => { setId(next); setValues({}); setCsv(""); setResult(null); };

  function download() {
    if (!task) return;
    const url = URL.createObjectURL(new Blob(["\uFEFF" + task.starterCsv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = task.filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div data-testid="excel-tasks" dir={ar ? "rtl" : "ltr"}>
      <p className="mb-4 text-sm text-cream/70">
        {ar ? "نزّل البيانات وافتحها في Excel أو أي جدول، احسب المطلوب، ثم أدخل النتائج هنا أو الصق ملف CSV بصيغة «الاسم,القيمة»." : "Download the data, open it in Excel or any spreadsheet, work out the answers, then enter them here or paste a CSV of “name,value” rows."}
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {EXCEL_TASKS.map((t) => (
          <button key={t.id} type="button" onClick={() => pick(t.id)} aria-pressed={t.id === task.id}
            className={`rounded-full border px-3 py-1 text-xs ${t.id === task.id ? "border-gold/60 bg-gold/15 text-gold" : "border-border/40 text-cream/70 hover:text-cream"}`}>
            {tr(t.title)}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border/40 bg-card/40 p-4">
          <p className="text-sm text-cream">{tr(task.brief)}</p>
          <div className="mt-3 overflow-x-auto" dir="ltr">
            <table className="w-full text-xs">
              <thead><tr>{(rows[0] ?? []).map((h) => <th key={h} className="border-b border-border/40 px-2 py-1 text-start text-gold">{h}</th>)}</tr></thead>
              <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border-b border-border/20 px-2 py-1 text-cream/85">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <button type="button" onClick={download} className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-border/50 px-3 py-1.5 text-xs text-cream hover:border-gold hover:text-gold">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />{ar ? "تنزيل البيانات (CSV)" : "Download data (CSV)"}
          </button>
        </div>
        <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setResult(checkExcelTask(task, { ...values, ...(csv.trim() ? parseAnswersCsv(task, csv) : {}) })); }}>
          {task.answers.map((a) => (
            <label key={a.key} className="grid gap-1 text-sm text-cream/80">
              <span>{tr(a.label)}{a.unit === "%" ? " (%)" : ""}</span>
              <input className={field} inputMode="decimal" dir="ltr" value={values[a.key] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [a.key]: e.target.value }))} />
            </label>
          ))}
          <label className="grid gap-1 text-sm text-cream/80">{ar ? "أو الصق CSV (اختياري)" : "Or paste CSV (optional)"}
            <textarea className={`${field} min-h-20 font-mono`} dir="ltr" value={csv} onChange={(e) => setCsv(e.target.value)} placeholder={task.answers.map((a) => `${a.key},`).join("\n")} />
          </label>
          <button type="submit" className="justify-self-start rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{ar ? "تحقق من إجاباتي" : "Check my answers"}</button>
        </form>
      </div>
      {result && (
        <div role="status" data-testid="excel-result" className="mt-5 rounded-xl border border-gold/40 bg-card/40 p-4">
          <p className="font-display text-xl text-gold">{result.correct}/{result.total} {ar ? "صحيحة" : "correct"}{result.passed ? (ar ? " — أحسنت" : " — well done") : ""}</p>
          <ul className="mt-3 grid gap-2">
            {result.lines.map((l) => (
              <li key={l.key} className="rounded-lg border border-border/40 bg-background/40 p-3 text-sm">
                <p className={`flex items-center gap-1.5 font-semibold ${l.correct ? "text-emerald-300" : "text-amber-300"}`}>
                  {l.correct ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}
                  {tr(l.label)} — {l.correct ? (ar ? "صحيح" : "correct") : l.entered === null ? (ar ? "لم تُدخل قيمة" : "no value entered") : (ar ? "غير صحيح" : "not correct")}
                </p>
                {!l.correct && <p className="mt-1 text-xs text-cream/70">{ar ? "تلميح: " : "Hint: "}<span dir="ltr" className="font-mono">{tr(l.hint)}</span></p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
