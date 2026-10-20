import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CYCLE_ACCOUNTS, CYCLE_ENTRIES, cycleEntryCorrect, cycleTrialBalance, type CycleAnswer } from "@/data/accounting-cycle";

export function AccountingCyclePractice({ ar }: { ar: boolean }) {
  const [stage, setStage] = useState(0);
  const [answers, setAnswers] = useState<Record<string, CycleAnswer>>({});
  const [checked, setChecked] = useState(false);
  const entry = CYCLE_ENTRIES[stage];
  const rows = cycleTrialBalance(answers);
  const correct = CYCLE_ENTRIES.filter((e) => cycleEntryCorrect(e.id, answers[e.id])).length;
  const bank = rows.find((r) => r.id === "bank");
  const profit = (rows.find((r) => r.id === "revenue")?.credit ?? 0) - (rows.find((r) => r.id === "expense")?.debit ?? 0);
  return <div className="space-y-5">
    <p className="text-sm text-muted-foreground">{ar ? "حالة تدريبية افتراضية فقط؛ لا تحفظ قيودًا في دفاترك ولا تمنح شهادة. جميع المبالغ بوحدة نقدية واحدة." : "Fictional training case only; no entries are saved to your ledger and no certificate is awarded. All amounts use one currency unit."}</p>
    <ol className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">{(ar ? ["رأس المال", "إيراد الخدمة", "التسوية البنكية", "الميزان والتقييم"] : ["Capital", "Service revenue", "Bank adjustment", "Trial balance & review"]).map((label, i) => <li key={label} className={`border-b-2 pb-2 ${stage === i ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{i + 1}. {label}</li>)}</ol>
    {entry ? <>
      <h2 className="font-semibold text-foreground">{ar ? entry.ar : entry.en}</h2>
      {stage === 2 && <p className="text-sm text-muted-foreground">{ar ? "رصيد الدفاتر قبل التسوية: 12,000؛ كشف البنك: 11,850. الفرق عمولة البنك فقط." : "Books before adjustment: 12,000; bank statement: 11,850. The only difference is the bank fee."}</p>}
      <div className="grid gap-3 sm:grid-cols-2">{(["debit", "credit"] as const).map((side) => <label key={side} className="text-sm text-foreground"><span>{side === "debit" ? (ar ? "مدين" : "Debit") : (ar ? "دائن" : "Credit")}</span><select aria-label={side === "debit" ? (ar ? "مدين" : "Debit") : (ar ? "دائن" : "Credit")} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground" value={answers[entry.id]?.[side] ?? ""} onChange={(e) => { setAnswers((prev) => ({ ...prev, [entry.id]: { debit: prev[entry.id]?.debit ?? "", credit: prev[entry.id]?.credit ?? "", [side]: e.target.value } })); setChecked(false); }}><option value="">{ar ? "اختر الحساب" : "Choose account"}</option>{CYCLE_ACCOUNTS.map((a) => <option key={a.id} value={a.id}>{ar ? a.ar : a.en}</option>)}</select></label>)}</div>
      <p className="text-sm text-foreground">{ar ? "المبلغ" : "Amount"}: {entry.amount.toLocaleString()}</p>
      <Button onClick={() => setChecked(true)} disabled={!answers[entry.id]?.debit || !answers[entry.id]?.credit}>{ar ? "راجع القيد" : "Review entry"}</Button>
      {checked && <div role="status" className={`text-sm ${cycleEntryCorrect(entry.id, answers[entry.id]) ? "text-primary" : "text-destructive"}`}>{cycleEntryCorrect(entry.id, answers[entry.id]) ? (ar ? "القيد صحيح، تابع المرحلة التالية." : "Correct entry. Continue to the next stage.") : (ar ? "راجع طبيعة الحساب: زيادة الأصل أو المصروف مدينة؛ زيادة رأس المال أو الإيراد دائنة." : "Review account nature: asset or expense increases are debits; capital or revenue increases are credits.")}</div>}
      {checked && cycleEntryCorrect(entry.id, answers[entry.id]) && <Button variant="outline" className="ms-2" onClick={() => { setStage(stage + 1); setChecked(false); }}>{ar ? "التالي" : "Next"}</Button>}
    </> : <>
      <h2 className="font-semibold text-foreground">{ar ? "ميزان المراجعة بعد التسوية" : "Adjusted trial balance"}</h2>
      <div className="overflow-x-auto"><table className="w-full text-sm text-foreground"><thead><tr><th className="p-2 text-start">{ar ? "الحساب" : "Account"}</th><th className="p-2 text-end">{ar ? "مدين" : "Debit"}</th><th className="p-2 text-end">{ar ? "دائن" : "Credit"}</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id} className="border-t border-border"><td className="p-2">{ar ? r.ar : r.en}</td><td className="p-2 text-end">{r.debit.toLocaleString()}</td><td className="p-2 text-end">{r.credit.toLocaleString()}</td></tr>)}</tbody><tfoot><tr className="border-t border-border font-semibold"><td className="p-2">{ar ? "الإجمالي" : "Total"}</td><td className="p-2 text-end">{rows.reduce((s, r) => s + r.debit, 0).toLocaleString()}</td><td className="p-2 text-end">{rows.reduce((s, r) => s + r.credit, 0).toLocaleString()}</td></tr></tfoot></table></div>
      <p role="status" className="text-sm text-foreground">{ar ? `التقييم: ${correct}/3 قيود صحيحة. رصيد البنك ${bank?.debit.toLocaleString()}؛ ربح الفترة ${profit.toLocaleString()}.` : `Review: ${correct}/3 correct entries. Bank balance ${bank?.debit.toLocaleString()}; period profit ${profit.toLocaleString()}.`}</p>
      <p className="text-sm text-muted-foreground">{ar ? "تساوي طرفي الميزان لا يكفي وحده؛ راجع المستند والحساب المناسب لكل قيد." : "Equal trial-balance totals alone are not enough; review each source document and account treatment."}</p>
      <div className="flex flex-wrap gap-2"><Button asChild><Link to="/erp">{ar ? "طبق في محاكي ERP" : "Apply in ERP simulator"}</Link></Button><Button asChild variant="outline"><Link to="/practice/$slug" params={{ slug: "month-end-close" }}>{ar ? "تدريب الإقفال" : "Closing practice"}</Link></Button><Button variant="outline" onClick={() => { setStage(0); setAnswers({}); setChecked(false); }}>{ar ? "إعادة التدريب" : "Restart"}</Button></div>
    </>}
  </div>;
}