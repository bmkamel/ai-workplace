import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getPracticeCatalogue, submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import type { PracticeResultDetail } from "@/lib/practice-catalogue";
import { useSubmissionId } from "@/components/use-submission-id";
import { Mail, Table as TableIcon } from "lucide-react";

/**
 * Practice panels render the authenticated server catalogue (prompts and
 * starter data only). Grading material — required facts, expected values,
 * model outlines — never ships to the browser; the score and bilingual
 * feedback come back from `submitPracticeEvidence` after the attempt.
 */
export function usePracticeCatalogue() {
  const fetchCatalogue = useServerFn(getPracticeCatalogue);
  return useQuery({
    queryKey: ["practice-catalogue"],
    queryFn: () => fetchCatalogue(),
    staleTime: 5 * 60 * 1000,
  });
}

export function CatalogueState({ ar, isError }: { ar: boolean; isError: boolean }) {
  return (
    <p className="text-sm text-cream/65">
      {isError
        ? ar
          ? "تعذّر تحميل مهام التدريب الآن. أعد المحاولة بعد قليل."
          : "Could not load the practice tasks now. Please retry shortly."
        : ar
          ? "جارٍ تحميل مهام التدريب..."
          : "Loading practice tasks..."}
    </p>
  );
}

type Scored = { score: number; detail: PracticeResultDetail | null };

/** Professional-email practice with transparent deterministic rubric. */
export function EmailTrainingPanel({ ar }: { ar: boolean }) {
  const [idx, setIdx] = useState(0);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [result, setResult] = useState<Scored | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const { data: catalogue, isError } = usePracticeCatalogue();
  const scenarios = catalogue?.emailScenarios ?? [];
  const s = scenarios[idx];
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section className="rounded-2xl border border-border/50 bg-card/30 p-5">
      <div className="flex items-center gap-2 text-gold mb-3">
        <Mail className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "تدريب البريد المهني" : "Professional email training"}</h2>
      </div>
      {!s ? <CatalogueState ar={ar} isError={isError} /> : (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {scenarios.map((sc, i) => (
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
          <button disabled={!body.trim() || saved === "saving"} onClick={() => {
              setSaved("saving");
              const payload = { kind: "email" as const, scenarioId: s.id, subject, body };
              saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
                .then((r) => { submission.reset(); setResult({ score: r.score, detail: r.detail }); setSaved("saved"); })
                .catch(() => setSaved("failed"));
            }} className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm disabled:opacity-40">
            {ar ? "قيّم الرد واحفظ الدليل" : "Score & save evidence"}
          </button>
          {saved !== "idle" && (
            <p className="mt-2 text-xs text-cream/60">
              {saved === "saving" ? (ar ? "جاري التقييم وحفظ الدليل في سجل كفاءاتك..." : "Scoring and saving evidence to your competency record...")
                : saved === "saved" ? (ar ? "حُفظ الدليل — سيظهر في شهادة خبرتك وسجل كفاءاتك." : "Evidence saved — it will appear on your experience certificate transcript.")
                : (ar ? "تعذّر التقييم والحفظ الآن؛ أعد المحاولة لاحقاً." : "Scoring and saving failed now; retry later.")}
            </p>
          )}
          {result && (
            <div className="mt-4 text-sm">
              <p className="text-gold font-semibold">{result.score}%</p>
              <ul className="mt-2 space-y-1 text-cream/80">
                {(result.detail?.checks ?? []).map((c) => <li key={c.id}>{c.passed ? "✓" : "✗"} {L(c.label)}</li>)}
              </ul>
              <ul className="mt-2 space-y-1 text-cream/65">{(result.detail?.feedback ?? []).map((f, i) => <li key={i}>{L(f)}</li>)}</ul>
              {result.detail?.modelOutline && (
                <p className="mt-3 text-xs text-cream/55">{ar ? "هيكل نموذجي: " : "Model outline: "}{result.detail.modelOutline.map(L).join(" ← ")}</p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** Excel file tasks: build in Excel, submit values/CSV, deterministic check. */
export function ExcelTasksPanel({ ar }: { ar: boolean }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Scored | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const { data: catalogue, isError } = usePracticeCatalogue();
  const tasks = catalogue?.excelTasks ?? [];
  const t = tasks[idx];
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section className="rounded-2xl border border-border/50 bg-card/30 p-5 mt-6">
      <div className="flex items-center gap-2 text-gold mb-3">
        <TableIcon className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "مهام Excel عملية بملفات" : "Practical Excel file tasks"}</h2>
      </div>
      {!t ? <CatalogueState ar={ar} isError={isError} /> : (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {tasks.map((task, i) => (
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
            {t.required.map((e) => `${e.key} (${L(e.label)})`).join(" · ")}
          </p>
          <textarea dir="ltr" value={input} onChange={(e) => setInput(e.target.value)} rows={5} placeholder={t.required.map((e) => `${e.key},`).join("\n")} className="mt-2 w-full rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream" />
          <button disabled={!input.trim() || saved === "saving"} onClick={() => {
              setSaved("saving");
              const payload = { kind: "excel" as const, taskId: t.id, input };
              saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
                .then((r) => { submission.reset(); setResult({ score: r.score, detail: r.detail }); setSaved("saved"); })
                .catch(() => setSaved("failed"));
            }} className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm disabled:opacity-40">
            {ar ? "صحّح المهمة واحفظ الدليل" : "Check & save evidence"}
          </button>
          {saved !== "idle" && (
            <p className="mt-2 text-xs text-cream/60">
              {saved === "saving" ? (ar ? "جاري التصحيح وحفظ الدليل في سجل كفاءاتك..." : "Checking and saving evidence to your competency record...")
                : saved === "saved" ? (ar ? "حُفظ الدليل — سيظهر في شهادة خبرتك وسجل كفاءاتك." : "Evidence saved — it will appear on your experience certificate transcript.")
                : (ar ? "تعذّر التصحيح والحفظ الآن؛ أعد المحاولة لاحقاً." : "Checking and saving failed now; retry later.")}
            </p>
          )}
          {result && (
            <div className="mt-4 text-sm">
              <p className="text-gold font-semibold">{result.score}%</p>
              <ul className="mt-2 space-y-1 text-cream/80">
                {(result.detail?.results ?? []).map((r) => <li key={r.key}>{r.passed ? "✓" : "✗"} {L(r.label)}: {r.submitted ?? "—"}</li>)}
              </ul>
              <ul className="mt-2 space-y-1 text-cream/65">{(result.detail?.feedback ?? []).map((f, i) => <li key={i}>{L(f)}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
