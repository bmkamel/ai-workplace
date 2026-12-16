import { useState } from "react";
import { EmbeddedSpreadsheet } from "@/components/EmbeddedSpreadsheet";
import { EXCEL_SHEET_TASKS } from "@/data/excel-sheet-tasks";
import { excelLevelProgress } from "@/data/excel-curriculum";

/** Excel/Sheets curriculum practice inside the platform: all 8 modules as
 * auto-checked grid tasks with your smart assistant beside the learner.
 * Completion here is session evidence shown to the learner; certificate
 * evidence text comes from the curriculum itself. */
export function ExcelSheetPracticePanel({ ar }: { ar: boolean }) {
  const [activeId, setActiveId] = useState(EXCEL_SHEET_TASKS[0].module.id);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const task = EXCEL_SHEET_TASKS.find((t) => t.module.id === activeId) ?? EXCEL_SHEET_TASKS[0];
  const m = task.module;
  const progress = excelLevelProgress(doneIds);

  return (
    <section className="mb-8 rounded border border-border/40 p-4">
      <h2 className="font-display text-lg font-bold text-cream">
        {ar ? "جدول Excel/Sheets داخل المنصة — مع مساعدك الذكي" : "Excel/Sheets grid inside the platform — with your smart assistant"}
      </h2>
      <p className="mt-1 text-sm text-cream/60">
        {ar
          ? `٨ مهام من منهج Excel الكامل (مبتدئ ← محترف)، تصحيح فوري بالقيمة والصيغة. أنجزت ${doneIds.length}/8 في هذه الجلسة.`
          : `8 tasks from the full Excel curriculum (beginner → professional), checked instantly on value and formula. Done ${doneIds.length}/8 this session.`}
      </p>
      <div className="mt-2 flex flex-wrap gap-2 text-xs text-cream/60">
        {progress.map((p) => (
          <span key={p.level} className="rounded-full border border-border/40 px-2 py-0.5">
            {p.level}: {p.done}/{p.total}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {EXCEL_SHEET_TASKS.map((t) => (
          <button
            key={t.module.id}
            onClick={() => setActiveId(t.module.id)}
            className={`rounded-full border px-3 py-1 text-xs ${t.module.id === activeId ? "border-gold text-gold" : "border-border/40 text-cream/70"}`}
          >
            {doneIds.includes(t.module.id) ? "✓ " : ""}{ar ? t.module.title.ar : t.module.title.en}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <h3 className="font-semibold text-cream">{ar ? m.title.ar : m.title.en} · {m.level}</h3>
        <p className="mt-1 text-sm text-cream/70">{ar ? m.task.brief.ar : m.task.brief.en}</p>
        <p className="mt-1 text-sm text-cream/70">{ar ? task.note.ar : task.note.en}</p>
        <p className="mt-1 text-xs text-cream/50">
          {ar ? "مهارات: " : "Skills: "}{m.skills.join(" · ")}
          {" | "}{ar ? "في Sheets: " : "In Sheets: "}{m.sheetsEquivalent}
          {" | "}{ar ? "دليل الشهادة: " : "Certificate evidence: "}{m.certificateEvidence}
        </p>
      </div>
      <div className="mt-4">
        <EmbeddedSpreadsheet
          key={m.id}
          ar={ar}
          starter={task.starter}
          targetRef={task.targetRef}
          expected={task.expected}
          formulaPattern={task.formulaPattern}
          videoTitle={`${ar ? m.title.ar : m.title.en} (${m.video.minutes} ${ar ? "دقيقة" : "min"} — ${m.video.screens})`}
          onCheck={(ok) => { if (ok) setDoneIds((d) => (d.includes(m.id) ? d : [...d, m.id])); }}
        />
      </div>
    </section>
  );
}
