import { useMemo, useState } from "react";
import {
  Layers,
  Brain,
  Shuffle,
  Calculator,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Lightbulb,
  Trophy,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from "lucide-react";
import type { StandardItem } from "@/data/academies";
import { CapstoneRunner } from "@/components/academy/CapstoneRunner";

type Tab = "flash" | "quiz" | "match" | "journal" | "capstone";

export function PracticeLab({
  standards,
  isAr,
}: {
  standards: StandardItem[];
  isAr: boolean;
}) {
  const [tab, setTab] = useState<Tab>("flash");

  const L = {
    title: isAr ? "مختبر التطبيق التفاعلي" : "Interactive Practice Lab",
    sub: isAr
      ? "ثبّت المعلومة عبر خمسة أساليب تعلم نشطة بدل القراءة السلبية."
      : "Lock the concept in with five active-learning drills instead of passive reading.",
    flash: isAr ? "بطاقات تذكّر" : "Flashcards",
    quiz: isAr ? "اختبار سريع" : "Quick Quiz",
    match: isAr ? "طابق المعيار" : "Match the Standard",
    journal: isAr ? "تمرين قيود" : "Journal Drill",
    capstone: isAr ? "دراسة حالة" : "Capstone",
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "flash", label: L.flash, icon: <Layers className="h-4 w-4" /> },
    { key: "quiz", label: L.quiz, icon: <Brain className="h-4 w-4" /> },
    { key: "match", label: L.match, icon: <Shuffle className="h-4 w-4" /> },
    { key: "journal", label: L.journal, icon: <Calculator className="h-4 w-4" /> },
    { key: "capstone", label: L.capstone, icon: <Sparkles className="h-4 w-4" /> },
  ];

  return (
    <div className="card-elevated p-6 mb-12">
      <div className="flex items-start gap-3 mb-5">
        <div className="grid h-10 w-10 place-items-center rounded-md bg-gold/15 text-gold">
          <Brain className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-cream">{L.title}</h2>
          <p className="text-sm text-cream/70 mt-1">{L.sub}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-border/40 pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-gold text-navy-deep"
                : "bg-cream/[0.04] text-cream/80 hover:text-cream"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === "flash" && <Flashcards standards={standards} isAr={isAr} />}
      {tab === "quiz" && <QuickQuiz standards={standards} isAr={isAr} />}
      {tab === "match" && <MatchGame standards={standards} isAr={isAr} />}
      {tab === "journal" && <JournalDrill isAr={isAr} />}
      {tab === "capstone" && <CapstoneRunner standards={standards} isAr={isAr} />}
    </div>
  );
}

/* ----------------------------- Flashcards ----------------------------- */
function Flashcards({ standards, isAr }: { standards: StandardItem[]; isAr: boolean }) {
  const cards = useMemo(
    () => standards.filter((s) => s.summary?.ar && s.summary?.en).slice(0, 25),
    [standards],
  );
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (!cards.length) return null;
  const c = cards[i];

  const next = () => {
    setFlipped(false);
    setI((p) => (p + 1) % cards.length);
  };
  const prev = () => {
    setFlipped(false);
    setI((p) => (p - 1 + cards.length) % cards.length);
  };

  return (
    <div>
      <p className="text-xs text-cream/60 mb-3">
        {isAr ? "اضغط البطاقة لقلبها وعرض الشرح." : "Click the card to flip and reveal the explanation."}{" "}
        <span className="text-gold">
          {i + 1} / {cards.length}
        </span>
      </p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full min-h-[220px] rounded-xl border border-gold/30 bg-gradient-to-br from-navy-deep to-background p-6 text-start hover:border-gold transition-all"
      >
        {!flipped ? (
          <div className="space-y-3">
            <span className="inline-block rounded bg-gold/15 px-2 py-0.5 text-xs font-bold text-gold">
              {c.code}
            </span>
            <h3 className="font-display text-xl font-bold text-cream">
              {isAr ? c.title.ar : c.title.en}
            </h3>
            <p className="text-xs text-cream/50 mt-8">
              {isAr ? "▼ اضغط لعرض الإجابة" : "▼ Tap to reveal"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-cream/90 leading-relaxed">
              {isAr ? c.summary.ar : c.summary.en}
            </p>
            {c.example && (
              <div className="pt-3 border-t border-border/40">
                <p className="text-xs uppercase tracking-wider text-gold mb-1">
                  {isAr ? "مثال" : "Example"}
                </p>
                <p className="text-sm text-cream/80 leading-relaxed">
                  {isAr ? c.example.ar : c.example.en}
                </p>
              </div>
            )}
          </div>
        )}
      </button>
      <div className="flex items-center justify-between mt-4">
        <button
          onClick={prev}
          className="inline-flex items-center gap-1 rounded-md border border-border/40 px-3 py-1.5 text-sm text-cream/80 hover:border-gold hover:text-gold"
        >
          <ChevronLeft className="h-4 w-4" />
          {isAr ? "السابق" : "Prev"}
        </button>
        <button
          onClick={() => {
            setFlipped(false);
            setI(0);
          }}
          className="text-xs text-cream/50 hover:text-gold"
        >
          <RotateCcw className="h-3 w-3 inline -mt-0.5 me-1" />
          {isAr ? "إعادة" : "Restart"}
        </button>
        <button
          onClick={next}
          className="inline-flex items-center gap-1 rounded-md bg-gold px-4 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold/90"
        >
          {isAr ? "التالي" : "Next"}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ----------------------------- Quick Quiz ----------------------------- */
type QuizQ = {
  prompt: string;
  options: { label: string; correct: boolean }[];
  explain: string;
};

function buildQuiz(standards: StandardItem[], isAr: boolean): QuizQ[] {
  const pool = standards.filter((s) => s.summary?.ar && s.summary?.en);
  if (pool.length < 4) return [];
  // Pick up to 6 unique standards
  const picks = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
  return picks.map((correct) => {
    const distractors = pool
      .filter((s) => s.code !== correct.code)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [...distractors, correct]
      .map((s) => ({
        label: `${s.code} — ${isAr ? s.title.ar : s.title.en}`,
        correct: s.code === correct.code,
      }))
      .sort(() => Math.random() - 0.5);
    return {
      prompt: isAr ? correct.summary.ar : correct.summary.en,
      options,
      explain: `${correct.code} · ${isAr ? correct.title.ar : correct.title.en}`,
    };
  });
}

function QuickQuiz({ standards, isAr }: { standards: StandardItem[]; isAr: boolean }) {
  const [seed, setSeed] = useState(0);
  const qs = useMemo(() => buildQuiz(standards, isAr), [standards, isAr, seed]);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!qs.length)
    return (
      <p className="text-sm text-cream/60">
        {isAr ? "لا توجد بيانات كافية لتوليد اختبار." : "Not enough data to build a quiz."}
      </p>
    );

  const score = qs.reduce(
    (acc, q, i) => acc + (picks[i] != null && q.options[picks[i]].correct ? 1 : 0),
    0,
  );
  const reset = () => {
    setPicks({});
    setSubmitted(false);
    setSeed((s) => s + 1);
  };

  return (
    <div>
      <p className="text-xs text-cream/60 mb-4">
        {isAr
          ? "اقرأ الوصف واختر المعيار الصحيح. كل سؤال فيه إجابة واحدة صحيحة."
          : "Read the summary and pick the standard it describes. Single correct answer."}
      </p>
      <ol className="space-y-5">
        {qs.map((q, qi) => (
          <li key={qi} className="rounded-lg border border-border/40 bg-card/30 p-4">
            <p className="text-sm text-cream/90 mb-3 leading-relaxed">
              <span className="text-gold font-semibold">{qi + 1}.</span> {q.prompt}
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {q.options.map((opt, oi) => {
                const picked = picks[qi] === oi;
                const showRight = submitted && opt.correct;
                const showWrong = submitted && picked && !opt.correct;
                return (
                  <button
                    key={oi}
                    disabled={submitted}
                    onClick={() => setPicks((p) => ({ ...p, [qi]: oi }))}
                    className={`text-start rounded-md border px-3 py-2 text-sm transition-colors ${
                      showRight
                        ? "border-green-500/60 bg-green-500/10 text-green-200"
                        : showWrong
                          ? "border-red-500/60 bg-red-500/10 text-red-200"
                          : picked
                            ? "border-gold bg-gold/10 text-cream"
                            : "border-border/40 text-cream/80 hover:border-cream/40"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {showRight && <CheckCircle2 className="h-4 w-4" />}
                      {showWrong && <XCircle className="h-4 w-4" />}
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-2 text-xs text-cream/60">
                <Lightbulb className="h-3 w-3 inline -mt-0.5 me-1 text-gold" />
                {isAr ? "الإجابة: " : "Answer: "}
                <span className="text-gold">{q.explain}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-5 flex items-center justify-between gap-3">
        {submitted ? (
          <>
            <span className="inline-flex items-center gap-2 text-cream">
              <Trophy className="h-5 w-5 text-gold" />
              {isAr ? "نتيجتك" : "Your score"}:{" "}
              <strong className="text-gold">
                {score}/{qs.length}
              </strong>
            </span>
            <button
              onClick={reset}
              className="rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold/90"
            >
              {isAr ? "اختبار جديد" : "New quiz"}
            </button>
          </>
        ) : (
          <button
            onClick={() => setSubmitted(true)}
            disabled={Object.keys(picks).length < qs.length}
            className="ms-auto rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold/90 disabled:opacity-40"
          >
            {isAr ? "تحقق من الإجابات" : "Check answers"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ----------------------------- Match Game ----------------------------- */
function MatchGame({ standards, isAr }: { standards: StandardItem[]; isAr: boolean }) {
  const [seed, setSeed] = useState(0);
  const items = useMemo(
    () => [...standards].sort(() => Math.random() - 0.5).slice(0, 6),
    [standards, seed],
  );
  const titlesShuffled = useMemo(
    () => [...items].sort(() => Math.random() - 0.5),
    [items],
  );

  const [selCode, setSelCode] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({}); // code -> chosen code (matches if equal)
  const [wrong, setWrong] = useState<string | null>(null);

  const onPickTitle = (code: string) => {
    if (!selCode) return;
    if (pairs[selCode]) return;
    if (selCode === code) {
      setPairs((p) => ({ ...p, [selCode]: code }));
      setSelCode(null);
    } else {
      setWrong(selCode);
      setTimeout(() => setWrong(null), 600);
    }
  };

  const done = Object.keys(pairs).length === items.length;

  return (
    <div>
      <p className="text-xs text-cream/60 mb-4">
        {isAr
          ? "اختر كود المعيار من اليسار ثم اضغط العنوان المطابق من اليمين."
          : "Pick a standard code on one side and tap its matching title on the other."}
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h4 className="text-xs uppercase tracking-wider text-gold">
            {isAr ? "الأكواد" : "Codes"}
          </h4>
          {items.map((s) => {
            const matched = !!pairs[s.code];
            return (
              <button
                key={s.code}
                disabled={matched}
                onClick={() => setSelCode(s.code)}
                className={`w-full text-start rounded-md border px-3 py-2 text-sm transition-all ${
                  matched
                    ? "border-green-500/60 bg-green-500/10 text-green-200"
                    : wrong === s.code
                      ? "border-red-500/60 bg-red-500/10 animate-pulse"
                      : selCode === s.code
                        ? "border-gold bg-gold/15 text-cream"
                        : "border-border/40 text-cream/85 hover:border-gold/60"
                }`}
              >
                <span className="font-mono font-bold text-gold me-2">{s.code}</span>
                {matched && <CheckCircle2 className="h-4 w-4 inline" />}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          <h4 className="text-xs uppercase tracking-wider text-gold">
            {isAr ? "العناوين" : "Titles"}
          </h4>
          {titlesShuffled.map((s) => {
            const matched = Object.values(pairs).includes(s.code);
            return (
              <button
                key={s.code}
                disabled={matched}
                onClick={() => onPickTitle(s.code)}
                className={`w-full text-start rounded-md border px-3 py-2 text-sm transition-all ${
                  matched
                    ? "border-green-500/60 bg-green-500/10 text-green-200"
                    : "border-border/40 text-cream/85 hover:border-gold/60"
                }`}
              >
                {isAr ? s.title.ar : s.title.en}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between">
        {done ? (
          <span className="inline-flex items-center gap-2 text-green-300">
            <Trophy className="h-5 w-5" />
            {isAr ? "ممتاز! طابقت كل البطاقات." : "Perfect! All matched."}
          </span>
        ) : (
          <span className="text-xs text-cream/60">
            {Object.keys(pairs).length} / {items.length}
          </span>
        )}
        <button
          onClick={() => {
            setPairs({});
            setSelCode(null);
            setSeed((s) => s + 1);
          }}
          className="text-xs text-cream/60 hover:text-gold inline-flex items-center gap-1"
        >
          <RotateCcw className="h-3 w-3" />
          {isAr ? "خلط جديد" : "Reshuffle"}
        </button>
      </div>
    </div>
  );
}

/* ----------------------------- Journal Drill ----------------------------- */
type JE = {
  ar: string;
  en: string;
  hintAr: string;
  hintEn: string;
  rows: { acc: { ar: string; en: string }; debit: number; credit: number }[];
};

const JE_BANK: JE[] = [
  {
    ar: "بِيعت بضاعة بمبلغ 10,000 نقداً.",
    en: "Sold goods for 10,000 in cash.",
    hintAr: "النقد أصل يزيد بالمدين، والإيراد يزيد بالدائن.",
    hintEn: "Cash (asset) debits; revenue credits.",
    rows: [
      { acc: { ar: "النقدية", en: "Cash" }, debit: 10000, credit: 0 },
      { acc: { ar: "إيرادات المبيعات", en: "Sales Revenue" }, debit: 0, credit: 10000 },
    ],
  },
  {
    ar: "تم شراء بضاعة بالأجل بمبلغ 4,500.",
    en: "Purchased inventory on credit for 4,500.",
    hintAr: "المخزون يزيد بالمدين، والذمم الدائنة بالدائن.",
    hintEn: "Inventory debits; A/P credits.",
    rows: [
      { acc: { ar: "المخزون", en: "Inventory" }, debit: 4500, credit: 0 },
      { acc: { ar: "الذمم الدائنة", en: "Accounts Payable" }, debit: 0, credit: 4500 },
    ],
  },
  {
    ar: "إثبات استهلاك شهري لمعدات بمبلغ 600.",
    en: "Record monthly depreciation of 600.",
    hintAr: "مصروف الاستهلاك مدين، ومجمع الاستهلاك (مقابل أصل) دائن.",
    hintEn: "Depreciation expense debits; accumulated depreciation (contra-asset) credits.",
    rows: [
      { acc: { ar: "مصروف الاستهلاك", en: "Depreciation Expense" }, debit: 600, credit: 0 },
      { acc: { ar: "مجمع استهلاك المعدات", en: "Accumulated Depreciation" }, debit: 0, credit: 600 },
    ],
  },
  {
    ar: "سداد إيجار شهري نقداً 2,000.",
    en: "Paid monthly rent in cash 2,000.",
    hintAr: "المصروف يزيد بالمدين، والنقد ينقص بالدائن.",
    hintEn: "Expense debits; cash credits.",
    rows: [
      { acc: { ar: "مصروف الإيجار", en: "Rent Expense" }, debit: 2000, credit: 0 },
      { acc: { ar: "النقدية", en: "Cash" }, debit: 0, credit: 2000 },
    ],
  },
];

function JournalDrill({ isAr }: { isAr: boolean }) {
  const [idx, setIdx] = useState(0);
  const je = JE_BANK[idx];
  // Build account picker = all unique accounts across bank
  const accounts = useMemo(() => {
    const set = new Map<string, { ar: string; en: string }>();
    JE_BANK.forEach((j) =>
      j.rows.forEach((r) => set.set(r.acc.en, r.acc)),
    );
    return [...set.values()].sort(() => 0);
  }, []);

  type Row = { accKey: string; debit: string; credit: string };
  const empty = (): Row[] => [
    { accKey: "", debit: "", credit: "" },
    { accKey: "", debit: "", credit: "" },
  ];
  const [rows, setRows] = useState<Row[]>(empty());
  const [feedback, setFeedback] = useState<null | "ok" | "bad">(null);
  const [showHint, setShowHint] = useState(false);

  const totalD = rows.reduce((s, r) => s + (Number(r.debit) || 0), 0);
  const totalC = rows.reduce((s, r) => s + (Number(r.credit) || 0), 0);

  const check = () => {
    const expected = je.rows.map((r) => ({
      accKey: r.acc.en,
      debit: r.debit,
      credit: r.credit,
    }));
    const user = rows
      .map((r) => ({
        accKey: r.accKey,
        debit: Number(r.debit) || 0,
        credit: Number(r.credit) || 0,
      }))
      .filter((r) => r.accKey);
    if (user.length !== expected.length) return setFeedback("bad");
    const matchAll = expected.every((e) =>
      user.some((u) => u.accKey === e.accKey && u.debit === e.debit && u.credit === e.credit),
    );
    setFeedback(matchAll && totalD === totalC ? "ok" : "bad");
  };

  const nextScenario = () => {
    setIdx((i) => (i + 1) % JE_BANK.length);
    setRows(empty());
    setFeedback(null);
    setShowHint(false);
  };

  return (
    <div>
      <div className="rounded-lg border border-gold/30 bg-navy-deep/40 p-4 mb-4">
        <p className="text-xs uppercase tracking-wider text-gold mb-1">
          {isAr ? "السيناريو" : "Scenario"}
        </p>
        <p className="text-cream/90">{isAr ? je.ar : je.en}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-cream/60 text-xs uppercase">
              <th className="text-start p-2">{isAr ? "الحساب" : "Account"}</th>
              <th className="text-end p-2">{isAr ? "مدين" : "Debit"}</th>
              <th className="text-end p-2">{isAr ? "دائن" : "Credit"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-border/30">
                <td className="p-2">
                  <select
                    value={r.accKey}
                    onChange={(e) => {
                      const v = e.target.value;
                      setRows((rs) => rs.map((x, j) => (j === i ? { ...x, accKey: v } : x)));
                    }}
                    className="w-full rounded bg-background border border-border/40 px-2 py-1 text-cream"
                  >
                    <option value="">{isAr ? "— اختر —" : "— select —"}</option>
                    {accounts.map((a) => (
                      <option key={a.en} value={a.en}>
                        {isAr ? a.ar : a.en}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={r.debit}
                    onChange={(e) =>
                      setRows((rs) =>
                        rs.map((x, j) => (j === i ? { ...x, debit: e.target.value } : x)),
                      )
                    }
                    className="w-full text-end rounded bg-background border border-border/40 px-2 py-1 text-cream"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={r.credit}
                    onChange={(e) =>
                      setRows((rs) =>
                        rs.map((x, j) => (j === i ? { ...x, credit: e.target.value } : x)),
                      )
                    }
                    className="w-full text-end rounded bg-background border border-border/40 px-2 py-1 text-cream"
                  />
                </td>
              </tr>
            ))}
            <tr className="border-t border-border/40 font-semibold text-cream">
              <td className="p-2 text-end">{isAr ? "الإجمالي" : "Total"}</td>
              <td className="p-2 text-end">{totalD.toLocaleString()}</td>
              <td className="p-2 text-end">{totalC.toLocaleString()}</td>
            </tr>
            <tr>
              <td colSpan={3} className="p-2 text-xs text-cream/60 text-end">
                {totalD === totalC && totalD > 0 ? (
                  <span className="text-green-300">
                    <CheckCircle2 className="h-3 w-3 inline -mt-0.5" />{" "}
                    {isAr ? "القيد متوازن" : "Balanced"}
                  </span>
                ) : (
                  <span>{isAr ? "غير متوازن" : "Unbalanced"}</span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={check}
          className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold/90"
        >
          {isAr ? "تحقق من القيد" : "Check entry"}
        </button>
        <button
          onClick={() => setShowHint((s) => !s)}
          className="inline-flex items-center gap-1 rounded-md border border-border/40 px-3 py-2 text-sm text-cream/80 hover:border-gold hover:text-gold"
        >
          <Lightbulb className="h-4 w-4" />
          {isAr ? "تلميح" : "Hint"}
        </button>
        <button
          onClick={nextScenario}
          className="ms-auto inline-flex items-center gap-1 text-sm text-cream/70 hover:text-gold"
        >
          {isAr ? "سيناريو آخر" : "Next scenario"}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {showHint && (
        <p className="mt-3 text-sm text-cream/80 rounded-md bg-gold/10 border border-gold/30 p-3">
          <Lightbulb className="h-4 w-4 inline -mt-0.5 me-1 text-gold" />
          {isAr ? je.hintAr : je.hintEn}
        </p>
      )}
      {feedback === "ok" && (
        <p className="mt-3 text-sm text-green-300 rounded-md bg-green-500/10 border border-green-500/30 p-3">
          <CheckCircle2 className="h-4 w-4 inline -mt-0.5 me-1" />
          {isAr
            ? "ممتاز! القيد صحيح ومتوازن وفق المعالجة المحاسبية السليمة."
            : "Excellent! The entry is correct and balanced per proper accounting treatment."}
        </p>
      )}
      {feedback === "bad" && (
        <p className="mt-3 text-sm text-red-300 rounded-md bg-red-500/10 border border-red-500/30 p-3">
          <XCircle className="h-4 w-4 inline -mt-0.5 me-1" />
          {isAr
            ? "القيد غير مطابق. راجع التلميح وحاول مجدداً — تذكّر قاعدة المدين والدائن."
            : "Entry doesn't match. Review the hint and try again — remember the debit/credit rule."}
        </p>
      )}
    </div>
  );
}
