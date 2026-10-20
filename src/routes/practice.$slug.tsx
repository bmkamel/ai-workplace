import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, ArrowUp, ArrowDown, RotateCcw } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { AccountingCyclePractice } from "@/components/academy/AccountingCyclePractice";
import { ShareButtons } from "@/components/ShareButtons";
import { Button } from "@/components/ui/button";
import {
  PRACTICE, type PracticeSlug, BANK_DRILL, adjustedBalances, type BankSide,
  CLOSE_STEPS, CLOSE_ACCOUNTS, CLOSE_ENTRIES, scoreOrder, scoreEntries,
  P2P_STAGES, P2P_CASE, scoreP2p,
} from "@/data/practice";

export const Route = createFileRoute("/practice/$slug")({
  loader: ({ params }) => {
    if (!Object.hasOwn(PRACTICE, params.slug)) throw notFound();
    return { slug: params.slug as PracticeSlug };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? PRACTICE[loaderData.slug] : null;
    const title = p ? `${p.en} — BMK Career Simulation` : "Practice — BMK";
    const desc = p ? `Interactive ${p.en.replace("Practice: ", "").toLowerCase()} exercise with instant feedback, in Arabic and English.` : "Interactive accounting practice.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => <div className="p-10 text-center text-cream">Not found</div>,
  errorComponent: ({ error }) => <div className="p-10 text-destructive">{(error as Error).message}</div>,
  component: PracticePage,
});

function PracticePage() {
  const { slug } = Route.useLoaderData();
  const { lang } = useLang();
  const ar = lang === "ar";
  const p = PRACTICE[slug];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10" dir={ar ? "rtl" : "ltr"}>
      {p.article ? (
        <Link to="/library/$slug" params={{ slug: p.article }} className="text-sm text-gold hover:underline">
          {ar ? "← العودة إلى المقال" : "← Back to the article"}
        </Link>
      ) : (
        <Link to="/library" className="text-sm text-gold hover:underline">
          {ar ? "← المكتبة" : "← Library"}
        </Link>
      )}
      <h1 className="font-display text-3xl font-bold text-cream mt-3">{ar ? p.ar : p.en}</h1>
      <div className="mt-6">{slug === "general-accountant" ? <AccountingCyclePractice ar={ar} /> : slug === "bank-reconciliation" ? <BankDrill ar={ar} /> : slug === "procure-to-pay" ? <P2pDrill ar={ar} /> : <CloseDrill ar={ar} />}</div>
      <nav aria-label={ar ? "متابعة التدريب" : "Continue training"} className="mt-8 flex flex-wrap gap-3 border-t border-border pt-5">
        <Button asChild variant="outline"><Link to="/">{ar ? "الرئيسية" : "Home"}</Link></Button>
        <Button asChild><Link to="/auth" search={{ redirect: "/journey" }}>{ar ? "متابعة رحلتي" : "Continue my journey"}</Link></Button>
      </nav>
    </div>
  );
}

const SIDES: { id: BankSide; ar: string; en: string }[] = [
  { id: "add_bank", ar: "يُضاف لرصيد البنك", en: "Add to bank" },
  { id: "less_bank", ar: "يُطرح من رصيد البنك", en: "Deduct from bank" },
  { id: "add_books", ar: "يُضاف لرصيد الدفاتر", en: "Add to books" },
  { id: "less_books", ar: "يُطرح من رصيد الدفاتر", en: "Deduct from books" },
];

function BankDrill({ ar }: { ar: boolean }) {
  const [sides, setSides] = useState<Record<string, BankSide | "">>({});
  const [checked, setChecked] = useState(false);
  const r = adjustedBalances(BANK_DRILL.items.map((i) => ({ amount: i.amount, side: sides[i.id] ?? "" })), BANK_DRILL.bankBalance, BANK_DRILL.bookBalance);
  const correct = BANK_DRILL.items.filter((i) => sides[i.id] === i.answer).length;
  const fmt = (n: number) => n.toLocaleString("en-US");
  return (
    <div className="space-y-5">
      <p className="text-cream/80 text-sm">
        {ar
          ? `رصيد كشف البنك ${fmt(BANK_DRILL.bankBalance)} ورصيد الدفاتر ${fmt(BANK_DRILL.bookBalance)}. حدّد أين يذهب كل بند حتى يتساوى الرصيدان.`
          : `Bank statement shows ${fmt(BANK_DRILL.bankBalance)} and the books show ${fmt(BANK_DRILL.bookBalance)}. Decide where each item goes so both balances match.`}
      </p>
      {BANK_DRILL.items.map((i) => {
        const ok = sides[i.id] === i.answer;
        return (
          <div key={i.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
            <div className="flex justify-between gap-3 text-cream">
              <span>{ar ? i.ar : i.en}</span>
              <span className="font-semibold">{fmt(i.amount)}</span>
            </div>
            <select
              value={sides[i.id] ?? ""}
              onChange={(e) => { setSides({ ...sides, [i.id]: e.target.value as BankSide }); setChecked(false); }}
              className="mt-3 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-cream"
              aria-label={ar ? i.ar : i.en}
            >
              <option value="">{ar ? "اختر المعالجة…" : "Choose treatment…"}</option>
              {SIDES.map((s) => <option key={s.id} value={s.id}>{ar ? s.ar : s.en}</option>)}
            </select>
            {checked && (
              <p className={`mt-2 text-xs flex items-center gap-1 ${ok ? "text-gold" : "text-destructive"}`}>
                {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                {ok ? (ar ? "صحيح" : "Correct") : (ar ? "راجع هذا البند" : "Review this item")}
              </p>
            )}
          </div>
        );
      })}
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl border border-border/40 p-3"><div className="text-xs text-cream/70">{ar ? "رصيد البنك المعدّل" : "Adjusted bank"}</div><div className="text-xl font-bold text-cream">{fmt(r.bank)}</div></div>
        <div className="rounded-xl border border-border/40 p-3"><div className="text-xs text-cream/70">{ar ? "رصيد الدفاتر المعدّل" : "Adjusted books"}</div><div className="text-xl font-bold text-cream">{fmt(r.books)}</div></div>
      </div>
      <div className="flex flex-wrap gap-3 items-center">
        <button onClick={() => setChecked(true)} className="rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep">{ar ? "تحقق من إجاباتي" : "Check my answers"}</button>
        <button onClick={() => { setSides({}); setChecked(false); }} className="inline-flex items-center gap-1 text-sm text-cream/70 hover:text-gold"><RotateCcw className="h-4 w-4" />{ar ? "إعادة" : "Reset"}</button>
        {checked && (
          <span className="text-sm text-cream">
            {correct}/{BANK_DRILL.items.length} {ar ? "صحيحة" : "correct"}
            {r.balanced && correct === BANK_DRILL.items.length && (ar ? " — الرصيدان متطابقان! أحسنت." : " — balances match! Well done.")}
          </span>
        )}
        {checked && (
          <ShareButtons
            url="https://careersimulation.org/practice/bank-reconciliation"
            text={ar ? `أنجزت تدريب التسوية البنكية على BMK (${correct}/${BANK_DRILL.items.length}) — جرّبه:` : `I completed the bank reconciliation drill on BMK (${correct}/${BANK_DRILL.items.length}) — try it:`}
          />
        )}
      </div>
    </div>
  );
}

function CloseDrill({ ar }: { ar: boolean }) {
  const initial = useMemo(() => [4, 1, 6, 0, 3, 5, 2].map((i) => CLOSE_STEPS[i].id), []);
  const [order, setOrder] = useState<string[]>(initial);
  const [answers, setAnswers] = useState<Record<string, { debit: string; credit: string }>>({});
  const [checked, setChecked] = useState(false);
  const label = (id: string, list: { id: string; ar: string; en: string }[]) => { const x = list.find((l) => l.id === id); return x ? (ar ? x.ar : x.en) : id; };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d; if (j < 0 || j >= order.length) return;
    const n = [...order]; [n[i], n[j]] = [n[j], n[i]]; setOrder(n); setChecked(false);
  };
  const orderScore = scoreOrder(order);
  const entryScore = scoreEntries(answers);
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-semibold text-cream">{ar ? "١. رتّب خطوات الإقفال" : "1. Put the closing steps in order"}</h2>
        <ol className="mt-3 space-y-2">
          {order.map((id, i) => {
            const ok = CLOSE_STEPS[i].id === id;
            return (
              <li key={id} className={`flex items-center gap-2 rounded-lg border p-3 text-sm text-cream ${checked ? (ok ? "border-gold/60" : "border-destructive/60") : "border-border/40"} bg-card/40`}>
                <span className="w-6 text-cream/60">{i + 1}.</span>
                <span className="flex-1">{label(id, CLOSE_STEPS)}</span>
                <button aria-label="up" onClick={() => move(i, -1)} className="p-1 hover:text-gold"><ArrowUp className="h-4 w-4" /></button>
                <button aria-label="down" onClick={() => move(i, 1)} className="p-1 hover:text-gold"><ArrowDown className="h-4 w-4" /></button>
              </li>
            );
          })}
        </ol>
      </section>
      <section>
        <h2 className="font-semibold text-cream">{ar ? "٢. اختر طرفي قيد التسوية" : "2. Choose both sides of each adjusting entry"}</h2>
        <div className="mt-3 space-y-3">
          {CLOSE_ENTRIES.map((e) => {
            const a = answers[e.id] ?? { debit: "", credit: "" };
            const ok = a.debit === e.debit && a.credit === e.credit;
            const sel = (k: "debit" | "credit") => (
              <select
                value={a[k]}
                aria-label={`${ar ? e.ar : e.en} ${k}`}
                onChange={(ev) => { setAnswers({ ...answers, [e.id]: { ...a, [k]: ev.target.value } }); setChecked(false); }}
                className="w-full rounded-md border border-border bg-background px-2 py-2 text-sm text-cream"
              >
                <option value="">{k === "debit" ? (ar ? "مدين…" : "Debit…") : (ar ? "دائن…" : "Credit…")}</option>
                {CLOSE_ACCOUNTS.map((c) => <option key={c.id} value={c.id}>{ar ? c.ar : c.en}</option>)}
              </select>
            );
            return (
              <div key={e.id} className={`rounded-xl border p-4 bg-card/40 ${checked ? (ok ? "border-gold/60" : "border-destructive/60") : "border-border/40"}`}>
                <p className="text-sm text-cream">{ar ? e.ar : e.en}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">{sel("debit")}{sel("credit")}</div>
              </div>
            );
          })}
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setChecked(true)} className="rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep">{ar ? "تحقق من إجاباتي" : "Check my answers"}</button>
        {checked && (
          <span className="text-sm text-cream">
            {ar ? `الترتيب: ${orderScore}/${CLOSE_STEPS.length} — القيود: ${entryScore}/${CLOSE_ENTRIES.length}` : `Order: ${orderScore}/${CLOSE_STEPS.length} — Entries: ${entryScore}/${CLOSE_ENTRIES.length}`}
            {orderScore === CLOSE_STEPS.length && entryScore === CLOSE_ENTRIES.length && (ar ? " — إقفال مثالي!" : " — perfect close!")}
          </span>
        )}
        {checked && (
          <ShareButtons
            url="https://careersimulation.org/practice/month-end-close"
            text={ar ? `أنجزت تدريب إقفال نهاية الشهر على BMK (${orderScore + entryScore}/${CLOSE_STEPS.length + CLOSE_ENTRIES.length}) — جرّبه:` : `I completed the month-end close drill on BMK (${orderScore + entryScore}/${CLOSE_STEPS.length + CLOSE_ENTRIES.length}) — try it:`}
          />
        )}
      </div>
    </div>
  );
}

function P2pDrill({ ar }: { ar: boolean }) {
  const [stage, setStage] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const current = P2P_STAGES[stage];
  const score = scoreP2p(answers);
  const fmt = (n: number) => n.toLocaleString("en-US");
  return (
    <div className="space-y-5">
      <p className="text-cream/70 text-sm">
        {ar
          ? "حالة تدريبية افتراضية فقط: لا تُنشأ مستندات ولا قيود حقيقية ولا تُحفظ أي معاملة مالية. جميع المبالغ بوحدة نقدية واحدة."
          : "Fictional training case only: no documents or journal entries are created and no financial transaction is saved. All amounts use one currency unit."}
      </p>
      <ol className="flex flex-wrap gap-2 text-xs">
        {P2P_STAGES.map((s, i) => (
          <li key={s.id} className={`rounded-full border px-3 py-1 ${i === stage ? "border-gold text-gold" : i < stage ? "border-border/40 text-cream/70" : "border-border/40 text-cream/40"}`}>
            {i + 1}. {ar ? s.titleAr : s.titleEn}
          </li>
        ))}
      </ol>
      {current ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-5 space-y-4">
          <h2 className="font-semibold text-cream">{ar ? current.titleAr : current.titleEn}</h2>
          <p className="text-sm text-cream/80">{ar ? current.scenarioAr : current.scenarioEn}</p>
          <p className="text-sm font-medium text-cream">{ar ? current.questionAr : current.questionEn}</p>
          <div className="space-y-2" role="radiogroup" aria-label={ar ? current.questionAr : current.questionEn}>
            {current.options.map((o) => {
              const selected = answers[current.id] === o.id;
              const isAnswer = o.id === current.answer;
              return (
                <label key={o.id} className={`flex items-start gap-2 rounded-lg border p-3 text-sm cursor-pointer text-cream ${checked && isAnswer ? "border-gold/60" : checked && selected ? "border-destructive/60" : "border-border/40"} bg-background/40`}>
                  <input
                    type="radio"
                    name={current.id}
                    value={o.id}
                    checked={selected}
                    onChange={() => { setAnswers({ ...answers, [current.id]: o.id }); setChecked(false); }}
                    className="mt-1"
                  />
                  <span>{ar ? o.ar : o.en}</span>
                </label>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => setChecked(true)} disabled={!answers[current.id]} className="rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep disabled:opacity-50">
              {ar ? "تحقق" : "Check"}
            </button>
            {checked && answers[current.id] === current.answer && stage < P2P_STAGES.length - 1 && (
              <button onClick={() => { setStage(stage + 1); setChecked(false); }} className="rounded-xl border border-border/60 px-5 py-2.5 text-sm text-cream hover:border-gold">
                {ar ? "المرحلة التالية" : "Next stage"}
              </button>
            )}
            {checked && answers[current.id] === current.answer && stage === P2P_STAGES.length - 1 && (
              <button onClick={() => { setStage(P2P_STAGES.length); setChecked(false); }} className="rounded-xl border border-border/60 px-5 py-2.5 text-sm text-cream hover:border-gold">
                {ar ? "عرض الملخص" : "View summary"}
              </button>
            )}
          </div>
          {checked && (
            <p role="status" className={`text-sm ${answers[current.id] === current.answer ? "text-gold" : "text-destructive"}`}>
              {answers[current.id] === current.answer ? (ar ? current.explainAr : current.explainEn) : (ar ? "غير صحيح — راجع تسلسل المستندات والمطابقة قبل التسجيل." : "Not correct — review the document flow and matching before recording.")}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="font-semibold text-cream">{ar ? "ملخص الدورة" : "Cycle summary"}</h2>
          <div className="overflow-x-auto rounded-xl border border-border/40">
            <table className="w-full text-sm text-cream">
              <thead className="bg-card/60 text-cream/70">
                <tr>
                  <th className="p-2 text-start">{ar ? "المستند" : "Document"}</th>
                  <th className="p-2 text-start">{ar ? "الأثر المحاسبي" : "Accounting effect"}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border/30"><td className="p-2">{ar ? "طلب شراء" : "Requisition"}</td><td className="p-2 text-cream/70">{ar ? "لا قيد — طلب داخلي" : "No entry — internal request"}</td></tr>
                <tr className="border-t border-border/30"><td className="p-2">{ar ? "أمر شراء" : "Purchase order"}</td><td className="p-2 text-cream/70">{ar ? "لا قيد — التزام تعاقدي" : "No entry — commitment"}</td></tr>
                <tr className="border-t border-border/30"><td className="p-2">{ar ? "محضر استلام" : "Goods receipt"}</td><td className="p-2 text-cream/70">{ar ? "توثيق الكمية للمطابقة" : "Quantity evidence for matching"}</td></tr>
                <tr className="border-t border-border/30"><td className="p-2">{ar ? "فاتورة المورد" : "Vendor invoice"}</td><td className="p-2 text-cream/70">{ar ? `مدين معدات ${fmt(P2P_CASE.net)} + ضريبة مدخلات ${fmt(P2P_CASE.vat)} / دائن ذمم دائنة ${fmt(P2P_CASE.gross)}` : `Dr equipment ${fmt(P2P_CASE.net)} + input VAT ${fmt(P2P_CASE.vat)} / Cr payables ${fmt(P2P_CASE.gross)}`}</td></tr>
                <tr className="border-t border-border/30"><td className="p-2">{ar ? "سند السداد" : "Payment"}</td><td className="p-2 text-cream/70">{ar ? `مدين ذمم دائنة ${fmt(P2P_CASE.gross)} / دائن البنك ${fmt(P2P_CASE.gross)}` : `Dr payables ${fmt(P2P_CASE.gross)} / Cr bank ${fmt(P2P_CASE.gross)}`}</td></tr>
              </tbody>
            </table>
          </div>
          <p role="status" className="text-sm text-cream">
            {ar ? `النتيجة: ${score}/${P2P_STAGES.length}` : `Score: ${score}/${P2P_STAGES.length}`}
            {score === P2P_STAGES.length && (ar ? " — دورة مكتملة بإتقان!" : " — a flawless cycle!")}
          </p>
          <div className="flex flex-wrap gap-3 items-center">
            <button onClick={() => { setStage(0); setAnswers({}); setChecked(false); }} className="inline-flex items-center gap-1 text-sm text-cream/70 hover:text-gold">
              <RotateCcw className="h-4 w-4" />{ar ? "إعادة التدريب" : "Restart"}
            </button>
            <ShareButtons
              url="https://careersimulation.org/practice/procure-to-pay"
              text={ar ? `أنجزت تدريب دورة الشراء إلى السداد على BMK (${score}/${P2P_STAGES.length}) — جرّبه:` : `I completed the procure-to-pay drill on BMK (${score}/${P2P_STAGES.length}) — try it:`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
