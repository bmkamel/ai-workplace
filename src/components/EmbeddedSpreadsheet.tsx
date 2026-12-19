import { useMemo, useState } from "react";
import { cellValue, type Sheet, type TutorFeedback } from "@/lib/spreadsheet-engine";
/** Embedded Excel/Sheets workspace inside platform + AI colleague tutor beside learner.
 * Video per lesson: AR/EN, dialect by country, medium pace, BMK watermark (docs/excel-sheets-curriculum.md). */
export function EmbeddedSpreadsheet({ ar, starter, targetRef, formulaPattern, videoTitle, onVerify, onCheck, onChange }: {
  ar: boolean; starter: Sheet; targetRef: string; formulaPattern: string; videoTitle: string;
  /** Live grid sync so a parent submit never grades a stale/empty sheet. */
  onChange?: (sheet: Sheet) => void;
  /** Server-side check: the expected value never ships to the browser. */
  onVerify: (sheet: Sheet) => Promise<TutorFeedback>;
  onCheck?: (ok: boolean) => void;
}) {
  const [sheet, setSheet] = useState<Sheet>(starter);
  const [feedback, setFeedback] = useState<TutorFeedback | null>(null);
  const [checking, setChecking] = useState(false);
  const rows = [1,2,3,4,5,6], cols = ["A","B","C","D"];
  const display = useMemo(() => Object.fromEntries(Object.keys(sheet).map(k => [k, sheet[k].startsWith("=") ? String(cellValue(sheet,k)) : sheet[k]])), [sheet]);
  return (<div className="grid gap-4 md:grid-cols-[1fr_320px]">
    <div>
      <div className="mb-2 text-sm opacity-80">🎬 {videoTitle} · BMK Business and Management Knowledge</div>
      <table className="w-full border-collapse text-sm"><tbody>
        {rows.map(r => <tr key={r}>{cols.map(c => { const ref = c+r; return (
          <td key={ref} className="border p-0"><input aria-label={ref} className="w-full bg-transparent p-2"
            value={sheet[ref] ?? ""} placeholder={ref}
            onChange={e => { const next = {...sheet, [ref]: e.target.value}; setSheet(next); onChange?.(next); }} />
            {sheet[ref]?.startsWith("=") && <div className="px-2 text-xs opacity-70">= {display[ref]}</div>}</td>);})}</tr>)}
      </tbody></table>
      <button className="mt-3 rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-40" disabled={checking}
        onClick={() => {
          setChecking(true);
          onVerify(sheet)
            .then((f) => { setFeedback(f); onCheck?.(f.ok); })
            .catch(() => setFeedback({
              ok: false,
              ar: "تعذّر التحقق الآن. أعد المحاولة بعد قليل.",
              en: "Could not verify now. Please retry shortly.",
              hintAr: "", hintEn: "",
            }))
            .finally(() => setChecking(false));
        }}>
        {ar ? "صحّح الإجابة" : "Check the answer"}</button>
    </div>
    <aside className="rounded border p-4" aria-live="polite">
      <h3 className="font-semibold">{ar ? "مساعدك الذكي" : "Your smart assistant"}</h3>
      <p className="mt-2 text-sm">{feedback ? (ar ? feedback.ar : feedback.en)
        : (ar ? `اعمل في الجدول، وضع النتيجة في ${targetRef} باستخدام الصيغة ${formulaPattern}، وسيتم الشرح والتصحيح خطوة بخطوة.`
              : `Work in the grid and place the result in ${targetRef} using ${formulaPattern}. Guidance and correction will follow step by step.`)}</p>
      {feedback && !feedback.ok && <p className="mt-2 text-sm opacity-80">💡 {ar ? feedback.hintAr : feedback.hintEn}</p>}
    </aside>
  </div>);
}
