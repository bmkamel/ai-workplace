import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Table as TableIcon, XCircle } from "lucide-react";
import { CatalogueState, usePracticeCatalogue } from "@/components/PracticePanels";
import type { PracticeResultDetail } from "@/lib/practice-catalogue";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";
import { supabase } from "@/integrations/supabase/client";

// Must match EXCEL_COURSE_PREFIX on the server (practice-evidence).
const EXCEL_COURSE_PREFIX = "course:";

const LEVEL_LABEL: Record<string, { ar: string; en: string }> = {
  beginner: { ar: "مبتدئ", en: "Beginner" }, intermediate: { ar: "متوسط", en: "Intermediate" },
  advanced: { ar: "متقدم", en: "Advanced" }, professional: { ar: "احترافي", en: "Professional" },
};

/**
 * Graded Excel / Google Sheets course: each module asks for the result values
 * and the formula used; both are checked deterministically, the attempt is
 * re-scored and saved on the server, and passed modules feed the transcript.
 */
export function ExcelCoursePanel({ ar }: { ar: boolean }) {
  const [id, setId] = useState("");
  const [values, setValues] = useState("");
  const [formula, setFormula] = useState("");
  const [result, setResult] = useState<{ score: number; passed: boolean; detail: PracticeResultDetail | null } | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [done, setDone] = useState<string[]>([]);
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const { data: catalogue, isError } = usePracticeCatalogue();
  const modules = catalogue?.excelModules ?? [];
  const mod = modules.find((m) => m.id === id) ?? modules[0];
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);

  const loadDone = () => {
    supabase.from("mini_challenge_attempts").select("challenge_key,passed")
      .like("challenge_key", `practice:excel:${EXCEL_COURSE_PREFIX}%`).eq("passed", true).limit(500)
      .then(({ data }) => {
        if (data) setDone([...new Set(data.map((r) => String(r.challenge_key).split(EXCEL_COURSE_PREFIX)[1] ?? ""))]);
      });
  };
  useEffect(loadDone, []);
  const progress = useMemo(
    () => (["beginner", "intermediate", "advanced", "professional"] as const).map((level) => {
      const mods = modules.filter((m) => m.level === level);
      return { level, done: mods.filter((m) => done.includes(m.id)).length, total: mods.length };
    }),
    [done, modules],
  );

  function pick(next: string) { setId(next); setValues(""); setFormula(""); setResult(null); setSaved("idle"); }
  function check() {
    if (!mod) return;
    setSaved("saving");
    const payload = { kind: "excel" as const, taskId: `${EXCEL_COURSE_PREFIX}${mod.id}`, input: values || "-", formula };
    saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
      .then((r) => { submission.reset(); setResult({ score: r.score, passed: r.passed, detail: r.detail }); setSaved("saved"); loadDone(); })
      .catch(() => setSaved("failed"));
  }

  return (
    <section className="rounded-2xl border border-border/50 bg-card/30 p-5 mt-6">
      <div className="flex items-center gap-2 text-gold mb-1">
        <TableIcon className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "مسار Excel و Google Sheets المُقيَّم" : "Graded Excel & Google Sheets course"}</h2>
      </div>
      <p className="text-xs text-cream/55 mb-3">
        {ar
          ? "محاكاة تدريبية أصلية من BMK — ليست منتجاً أو شهادة من Microsoft أو Google ولا ترتبط بهما. نفّذ المهمة في جدولك ثم سلّم القيم والصيغة."
          : "Original BMK training simulation — not a Microsoft or Google product or certification, and not affiliated with them. Do the task in your own spreadsheet, then submit the values and the formula."}
      </p>
      <div className="flex flex-wrap gap-2 mb-3 text-xs">
        {progress.map((p) => (
          <span key={p.level} className="rounded-full border border-border/40 px-3 py-1 text-cream/70">
            {L(LEVEL_LABEL[p.level])}: {p.done}/{p.total}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {modules.map((m) => (
          <button key={m.id} type="button" onClick={() => pick(m.id)} aria-pressed={m.id === id}
            className={`text-xs rounded-full px-3 py-1 border ${mod && m.id === mod.id ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/70"}`}>
            {done.includes(m.id) ? "✓ " : ""}{L(m.title)}
          </button>
        ))}
      </div>
      {!mod ? <CatalogueState ar={ar} isError={isError} /> : (<>
      <p className="text-sm text-cream/85">{L(mod.brief)}</p>
      <p className="mt-2 text-xs text-cream/60" dir="ltr">{mod.skills.join(" · ")}</p>
      <p className="mt-1 text-xs text-cream/50">{ar ? "المقابل في Google Sheets: " : "Google Sheets equivalent: "}<span dir="ltr">{mod.sheetsEquivalent}</span></p>
      <label className="mt-3 block text-xs text-cream/60">
        {ar ? "القيم (كل قيمة في سطر بصيغة key,value) — المطلوب: " : "Values (one per line as key,value) — required: "}
        <span dir="ltr">{mod.requiredKeys.join(", ")}</span>
        <textarea dir="ltr" value={values} onChange={(e) => setValues(e.target.value)} rows={3}
          placeholder={mod.requiredKeys.map((k) => `${k},`).join("\n")}
          className="mt-1 w-full rounded-lg border border-border/40 bg-card/40 p-3 text-sm text-cream" />
      </label>
      <label className="mt-2 block text-xs text-cream/60">
        {ar ? "الصيغة التي استخدمتها (كما في الخلية، تبدأ بـ =)" : "Formula you used (as typed in the cell, starting with =)"}
        <input dir="ltr" value={formula} onChange={(e) => setFormula(e.target.value)} placeholder="=SUM(B2:B5)"
          className="mt-1 w-full rounded-lg border border-border/40 bg-card/40 p-3 text-sm text-cream" />
      </label>
      <button type="button" onClick={check} className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm">
        {result ? (ar ? "أعد المحاولة واحفظ" : "Retry & save") : (ar ? "صحّح المهمة واحفظ الدليل" : "Check & save evidence")}
      </button>
      {saved !== "idle" && (
        <p className="mt-2 text-xs text-cream/60">
          {saved === "saving" ? (ar ? "جاري حفظ الدليل..." : "Saving evidence...")
            : saved === "saved" ? (ar ? "حُفظ الدليل — يظهر في سجل كفاءاتك." : "Evidence saved — it appears on your competency transcript.")
            : (ar ? "تعذّر التصحيح والحفظ. أعد المحاولة." : "Checking and saving failed. Try again.")}
        </p>
      )}
      {result && (
        <div className="mt-3 rounded-xl border border-border/40 bg-card/40 p-4 text-sm">
          <p className={result.passed ? "text-emerald-300" : "text-amber-300"}>
            {ar ? `الدرجة: ${result.score}/100 — ${result.passed ? "ناجح" : "لم تنجح بعد"}` : `Score: ${result.score}/100 — ${result.passed ? "passed" : "not passed yet"}`}
          </p>
          <ul className="mt-2 space-y-1 text-xs text-cream/75">
            {(result.detail?.values ?? []).map((v) => (
              <li key={v.key} className="flex items-center gap-1.5" dir="ltr">
                {v.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <XCircle className="h-3.5 w-3.5 text-red-400" />}
                {v.key}: {v.submitted ?? "—"}
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              {result.detail?.formulaOk ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <XCircle className="h-3.5 w-3.5 text-red-400" />}
              {ar ? "الصيغة" : "Formula"}
            </li>
          </ul>
          <ul className="mt-2 list-disc ps-5 text-xs text-cream/70 space-y-1">{(result.detail?.feedback ?? []).map((f, i) => <li key={i}>{L(f)}</li>)}</ul>
        </div>
      )}
      </>)}
    </section>
  );
}
