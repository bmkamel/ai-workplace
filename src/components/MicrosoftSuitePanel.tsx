import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, Download, TrendingUp } from "lucide-react";
import { CatalogueState, usePracticeCatalogue } from "@/components/PracticePanels";
import type { PracticeResultDetail } from "@/lib/practice-catalogue";
import { buildRetentionLoop } from "@/lib/retention-loop";
import { summarizePracticeEvidence, type PracticeAttemptRow } from "@/lib/practice-evidence";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";
import { supabase } from "@/integrations/supabase/client";

/** Full Microsoft 365 practical suite + retention/value report.
 * Honest: original BMK tasks, deterministic rubric, not Microsoft certification.
 * Text/CSV files are read as-is; XLSX is extracted in-browser; for DOCX/PPTX
 * the learner pastes the document outline (labelled in UI). */
export function MicrosoftSuitePanel({ ar }: { ar: boolean }) {
  const [app, setApp] = useState<string>("excel");
  const [taskId, setTaskId] = useState("");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState<{ score: number; passed: boolean; detail: PracticeResultDetail | null } | null>(null);
  const [saved, setSaved] = useState<"idle"|"saving"|"saved"|"failed">("idle");
  const [rows, setRows] = useState<PracticeAttemptRow[]>([]);
  const [country, setCountry] = useState("UAE");
  const [program, setProgram] = useState("Accounting");
  const [hourly, setHourly] = useState("");
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const { data: catalogue, isError } = usePracticeCatalogue();
  const apps = catalogue?.microsoftApps ?? [];
  const tasks = catalogue?.microsoftTasks ?? [];
  const task = tasks.find((t) => t.id === taskId) ?? tasks.find((t) => t.app === app) ?? tasks[0];
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);

  const loadRows = () => {
    supabase.from("mini_challenge_attempts")
      .select("challenge_key,score,created_at,payload")
      .like("challenge_key", "practice:%").order("created_at", { ascending: false }).limit(500)
      .then(({ data }) => { if (data) setRows(data as PracticeAttemptRow[]); });
  };
  useEffect(loadRows, []);
  const evidence = useMemo(() => summarizePracticeEvidence(rows), [rows]);
  const loop = useMemo(() => buildRetentionLoop({
    evidence, lastActiveAt: rows[0]?.created_at ?? null, now: new Date(),
    country, program, hourlyValue: hourly ? Number(hourly) : null, currency: country === "Egypt" ? "EGP" : country === "Saudi" ? "SAR" : "AED",
  }), [evidence, rows, country, program, hourly]);

  async function onFile(f: File) {
    setFileName(f.name);
    if (/\.xlsx$/i.test(f.name)) {
      const { readXlsxToCsv } = await import("@/lib/xlsx-lite");
      setText(await readXlsxToCsv(await f.arrayBuffer()));
    } else if (/\.(csv|txt|md|tsv)$/i.test(f.name)) setText(await f.text());
    else setText((t) => t || task?.starter || "");
  }
  function downloadStarter() {
    if (!task) return;
    const ext = task.starter.includes(",") ? "csv" : "md";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([task.starter], { type: "text/plain" }));
    a.download = `${task.id}-starter.${ext}`; a.click(); URL.revokeObjectURL(a.href);
  }
  return (
    <section className="rounded-2xl border border-border/50 bg-card/30 p-5 mt-6">
      <div className="flex items-center gap-2 text-gold mb-2"><Briefcase className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">{ar ? "حزمة Microsoft 365 العملية الكاملة" : "Full Microsoft 365 practical suite"}</h2></div>
      <p className="text-xs text-cream/60 mb-4">{ar
        ? "24 مهمة عملية (8 تطبيقات × 3 مستويات) بمخرجات ملفات مقيّمة بمعايير شفافة وتُحفظ أدلة في شهادتك. مهام BMK أصلية — ليست شهادة Microsoft ولا اعتماداً خارجياً. ملفات CSV/نص/XLSX تُقرأ مباشرة؛ لـDOCX/PPTX الصق مخطط المستند."
        : "24 practical tasks (8 apps × 3 levels) with transparently graded file deliverables saved as certificate evidence. Original BMK tasks — not Microsoft certification or external accreditation. CSV/text/XLSX are read directly; for DOCX/PPTX paste the document outline."}</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {apps.map((a) => (
          <button key={a.id} onClick={() => { setApp(a.id); const t = tasks.find((x) => x.app === a.id); setTaskId(t?.id ?? ""); setResult(null); }}
            className={`text-xs rounded-full px-3 py-1 border ${app === a.id ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/60"}`}>{a.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {tasks.filter((t) => t.app === app).map((t) => (
          <button key={t.id} onClick={() => { setTaskId(t.id); setResult(null); }}
            className={`text-xs rounded-full px-3 py-1 border ${taskId === t.id ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/60"}`}>
            {L(t.title)} · {t.level} · {t.minutes}{ar ? "د" : "m"}</button>
        ))}
      </div>
      {!task ? <CatalogueState ar={ar} isError={isError} /> : (<>
      <div className="rounded-xl border border-border/40 bg-card/40 p-4 text-sm text-cream/85 mb-3">
        <p className="text-gold">{L(task.brief)}</p>
        <p className="text-xs text-cream/55 mt-2">{L(task.managerAsk)} {ar ? "المخرج" : "Deliverable"}: .{task.fileExt}</p>
        <button onClick={downloadStarter} className="mt-3 inline-flex items-center gap-1 text-xs rounded-lg border border-gold/50 text-gold px-3 py-1.5">
          <Download className="h-3.5 w-3.5" />{ar ? "تنزيل ملف البداية" : "Download starter file"}</button>
      </div>
      <input type="file" accept=".csv,.txt,.md,.tsv,.xlsx,.docx,.pptx" className="text-xs text-cream/70 mb-2"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); }} />
      {fileName && <p className="text-xs text-cream/55 mb-2">{fileName}</p>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={9}
        placeholder={ar ? "محتوى ملفك / مخطط المستند: عناوين، أرقام، تغطية كل عناصر المهمة" : "Your file content / document outline: headings, numbers, every task element"}
        className="w-full rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream" />
      <button disabled={!text.trim() || saved === "saving"} onClick={() => {
          setSaved("saving");
          const payload = { kind: "microsoft" as const, taskId: task.id, text: text.slice(0, 20000), fileName };
          saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
            .then((r) => { submission.reset(); setResult({ score: r.score, passed: r.passed, detail: r.detail }); setSaved("saved"); loadRows(); }).catch(() => setSaved("failed"));
        }} className="mt-3 rounded-lg bg-gold/15 border border-gold/50 text-gold px-4 py-2 text-sm disabled:opacity-40">
        {ar ? "قيّم الملف واحفظ الدليل" : "Grade file & save evidence"}</button>
      {saved !== "idle" && <p className="mt-2 text-xs text-cream/60">{saved === "saving" ? (ar ? "جاري الحفظ..." : "Saving...")
        : saved === "saved" ? (ar ? "حُفظ الدليل في شهادة خبرتك." : "Evidence saved to your experience certificate.")
        : (ar ? "تعذّر التقييم والحفظ؛ أعد المحاولة." : "Grading and saving failed; retry.")}</p>}
      {result && <div className="mt-4 text-sm"><p className="text-gold font-semibold">{result.score}% {result.passed ? "✓" : ""}</p>
        <ul className="mt-2 space-y-1 text-cream/80">{(result.detail?.checks ?? []).map((c) => <li key={c.id}>{c.passed ? "✓" : "✗"} {L(c.label)}</li>)}</ul>
        <ul className="mt-2 space-y-1 text-cream/65">{(result.detail?.feedback ?? []).map((f, i) => <li key={i}>{L(f)}</li>)}</ul></div>}
      </>)}

      <div className="mt-8 border-t border-border/40 pt-5">
        <div className="flex items-center gap-2 text-gold mb-2"><TrendingUp className="h-5 w-5" />
          <h3 className="font-display text-base text-cream">{ar ? "وظيفتك الافتراضية الحية وتقرير قيمة تقدمك" : "Your living virtual job & progress value report"}</h3></div>
        <div className="flex flex-wrap gap-2 mb-3">
          {["UAE", "Saudi", "Egypt"].map((c) => <button key={c} onClick={() => setCountry(c)}
            className={`text-xs rounded-full px-3 py-1 border ${country === c ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/60"}`}>{c}</button>)}
          {["Accounting", "Finance", "HR", "Operations"].map((c) => <button key={c} onClick={() => setProgram(c)}
            className={`text-xs rounded-full px-3 py-1 border ${program === c ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/60"}`}>{c}</button>)}
          <input value={hourly} onChange={(e) => setHourly(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal"
            placeholder={ar ? "قيمة ساعتك (اختياري)" : "Your hourly value (optional)"}
            className="text-xs rounded-full border border-border/40 bg-card/40 px-3 py-1 text-cream" />
        </div>
        <ul className="text-sm text-cream/85 space-y-2">
          <li>{L(loop.managerBrief)}</li><li>{L(loop.colleagueRecall)}</li>
          {loop.winback && <li className="text-gold">{L(loop.winback)}</li>}
          <li>{ar ? "مهام ناجحة" : "Passed"}: {loop.valueReport.passedTasks} · {ar ? "مخرجات مقيّمة" : "Graded artifacts"}: {loop.valueReport.gradedArtifacts} · {ar ? "ساعات تدريب تقديرية" : "Est. practice hours"}: {loop.valueReport.estimatedPracticeHours}
            {loop.valueReport.moneyValue !== null && <> · {ar ? "قيمة بافتراضك" : "Value at your assumption"}: {loop.valueReport.moneyValue} {loop.valueReport.currency}</>}</li>
          <li className="text-xs text-cream/55">{L(loop.valueReport.estimateNote)} {L(loop.valueReport.honesty)}</li>
        </ul>
        <ul className="mt-3 text-xs text-cream/65 space-y-1">{loop.differentiators.map((d, i) => <li key={i}>• {L(d)}</li>)}</ul>
      </div>
    </section>
  );
}
