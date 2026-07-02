import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, ChevronRight, RotateCcw, Sparkles, BookOpen } from "lucide-react";
import { capstonesByStandard, type Capstone, type CapstoneStep } from "@/data/capstones";
import type { StandardItem } from "@/data/academies";

/**
 * CapstoneRunner — Phase 3 applied-case-study drill.
 *
 * Renders one Capstone at a time from src/data/capstones.ts. Grades each step
 * locally (no server round-trip needed for objective steps) and shows a
 * running score. Reflection/disclosure steps are graded by keyword match.
 */
export function CapstoneRunner({
  standards,
  isAr,
}: {
  standards: StandardItem[];
  isAr: boolean;
}) {
  // Collect every capstone that mentions any of the shown standards.
  const available = useMemo<Capstone[]>(() => {
    const codes = new Set(standards.map((s) => s.code));
    const bag: Capstone[] = [];
    codes.forEach((c) => capstonesByStandard(c).forEach((k) => {
      if (!bag.find((x) => x.id === k.id)) bag.push(k);
    }));
    return bag;
  }, [standards]);

  const [activeId, setActiveId] = useState<string | null>(null);
  const active = available.find((c) => c.id === activeId);

  if (!available.length) {
    return (
      <div className="text-sm text-cream/60 py-8 text-center">
        {isAr
          ? "لم يُضَف كابستون لهذه الأكاديمية بعد. سيظهر تلقائيًا فور توفره."
          : "No capstone has been authored for this academy yet. It will appear once available."}
      </div>
    );
  }

  if (!active) {
    return (
      <div>
        <p className="text-sm text-cream/70 mb-4">
          {isAr
            ? "اختر دراسة حالة تجمع أكثر من معيار في سيناريو مطبَّق واحد."
            : "Pick an applied case study that ties several standards into one scenario."}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {available.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className="text-start rounded-lg border border-border/40 bg-cream/[0.03] hover:bg-cream/[0.06] p-4 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-gold" />
                <span className="text-xs text-gold uppercase tracking-wider">
                  {c.standards.join(" · ")}
                </span>
              </div>
              <p className="font-medium text-cream mb-1">{isAr ? c.title.ar : c.title.en}</p>
              <p className="text-xs text-cream/60">
                {c.steps.length} {isAr ? "خطوات" : "steps"} · ~{c.estimatedMinutes}m
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return <CapstoneSession capstone={active} isAr={isAr} onExit={() => setActiveId(null)} />;
}

function CapstoneSession({
  capstone,
  isAr,
  onExit,
}: {
  capstone: Capstone;
  isAr: boolean;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [correct, setCorrect] = useState<Record<string, boolean>>({});

  const step = capstone.steps[idx];
  const isLast = idx === capstone.steps.length - 1;
  const totalCorrect = Object.values(correct).filter(Boolean).length;
  const done = Object.keys(checked).length === capstone.steps.length;

  function grade(step: CapstoneStep, answer: string): boolean {
    const a = answer.trim().toLowerCase();
    if (!a) return false;
    if (step.expected?.numeric !== undefined) {
      const n = parseFloat(a.replace(/[,\s]/g, ""));
      if (!Number.isFinite(n)) return false;
      const target = step.expected.numeric;
      return Math.abs(n - target) / Math.max(1, target) < 0.02; // 2% tolerance
    }
    if (step.expected?.keywords?.length) {
      return step.expected.keywords.every((k) => a.includes(k.toLowerCase()));
    }
    if (step.expected?.debit || step.expected?.credit) {
      const dr = (step.expected.debit ?? []).every((d) =>
        a.includes(d.account.toLowerCase()) && a.includes(String(Math.round(d.amount))),
      );
      const cr = (step.expected.credit ?? []).every((d) =>
        a.includes(d.account.toLowerCase()) && a.includes(String(Math.round(d.amount))),
      );
      return dr && cr;
    }
    return a.length > 10; // reflection with no rubric — accept any thoughtful answer
  }

  function onCheck() {
    const ok = grade(step, answers[step.id] ?? "");
    setChecked((c) => ({ ...c, [step.id]: true }));
    setCorrect((c) => ({ ...c, [step.id]: ok }));
  }

  function onNext() {
    if (idx < capstone.steps.length - 1) setIdx(idx + 1);
  }

  function reset() {
    setIdx(0);
    setAnswers({});
    setChecked({});
    setCorrect({});
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <button
            onClick={onExit}
            className="text-xs text-cream/60 hover:text-cream underline underline-offset-2"
          >
            {isAr ? "← عودة لقائمة الكابستون" : "← Back to capstones"}
          </button>
          <h3 className="font-display text-xl text-cream mt-2">
            {isAr ? capstone.title.ar : capstone.title.en}
          </h3>
          <p className="text-xs text-gold mt-1">{capstone.standards.join(" · ")}</p>
        </div>
        <div className="text-xs text-cream/70 whitespace-nowrap">
          {isAr ? "الدرجة" : "Score"}: <span className="text-gold font-bold">{totalCorrect}</span>
          /{capstone.steps.length}
        </div>
      </div>

      <div className="rounded-md bg-cream/[0.04] border border-border/40 p-4 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-4 w-4 text-gold" />
          <span className="text-xs uppercase tracking-wider text-cream/60">
            {isAr ? "السيناريو" : "Scenario"}
          </span>
        </div>
        <p className="text-sm text-cream/85 leading-relaxed">
          {isAr ? capstone.narrative.ar : capstone.narrative.en}
        </p>
      </div>

      <div className="mb-3 text-xs text-cream/60">
        {isAr ? "الخطوة" : "Step"} {idx + 1} / {capstone.steps.length}
      </div>

      <div className="rounded-md border border-border/50 p-4 mb-3">
        <p className="text-sm text-cream mb-3">{isAr ? step.prompt.ar : step.prompt.en}</p>
        <textarea
          value={answers[step.id] ?? ""}
          onChange={(e) => setAnswers((a) => ({ ...a, [step.id]: e.target.value }))}
          disabled={!!checked[step.id]}
          rows={step.kind === "reflection" || step.kind === "disclosure" ? 4 : 3}
          placeholder={
            step.kind === "measurement"
              ? isAr ? "أدخل الرقم النهائي" : "Enter the final number"
              : step.kind === "journal"
              ? isAr ? "مثال: DR Cash 2000 / CR Revenue 2000" : "e.g. DR Cash 2000 / CR Revenue 2000"
              : isAr ? "اكتب إجابتك…" : "Write your answer…"
          }
          className="w-full rounded-md bg-cream/[0.04] border border-border/40 focus:border-gold/60 outline-none px-3 py-2 text-sm text-cream placeholder:text-cream/40 font-mono disabled:opacity-70"
        />
        {step.hint && !checked[step.id] && (
          <p className="text-xs text-cream/50 mt-2">
            💡 {isAr ? step.hint.ar : step.hint.en}
          </p>
        )}
        {checked[step.id] && (
          <div className={`mt-3 flex items-start gap-2 text-sm ${correct[step.id] ? "text-emerald-400" : "text-red-400"}`}>
            {correct[step.id] ? (
              <CheckCircle2 className="h-4 w-4 mt-0.5" />
            ) : (
              <XCircle className="h-4 w-4 mt-0.5" />
            )}
            <div>
              {correct[step.id]
                ? isAr ? "إجابة صحيحة." : "Correct answer."
                : isAr ? "غير مطابق للحل النموذجي." : "Does not match the model answer."}
              {step.expected?.numeric !== undefined && (
                <div className="text-xs text-cream/60 mt-1">
                  {isAr ? "الحل النموذجي" : "Model"}: {step.expected.numeric.toLocaleString()}
                </div>
              )}
              {step.expected?.keywords && (
                <div className="text-xs text-cream/60 mt-1">
                  {isAr ? "كلمات مفتاحية متوقعة" : "Expected keywords"}: {step.expected.keywords.join(", ")}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!checked[step.id] ? (
          <button onClick={onCheck} className="btn-primary text-sm">
            {isAr ? "تحقّق" : "Check"}
          </button>
        ) : !isLast ? (
          <button onClick={onNext} className="btn-primary text-sm inline-flex items-center gap-1">
            {isAr ? "التالي" : "Next"} <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={reset} className="btn-secondary text-sm inline-flex items-center gap-1">
            <RotateCcw className="h-4 w-4" /> {isAr ? "إعادة" : "Restart"}
          </button>
        )}
        {done && (
          <span className="text-xs text-cream/70 ms-2">
            {isAr ? "اكتمل: " : "Completed: "}
            <span className="text-gold font-bold">
              {Math.round((totalCorrect / capstone.steps.length) * 100)}%
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
