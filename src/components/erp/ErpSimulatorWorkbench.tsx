import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";
import { COUNTRY_PACK_META, getCountryPackMeta } from "@/data/country-pack-meta";
import { countryAccess, entitledSimulationProfile } from "@/lib/country-entitlement";
import { useCountryEntitlement } from "@/hooks/use-country-entitlement";
import {
  aging, emptySimState, getSimSystem, guidedProgress, postSimDocument,
  trialBalance, vatPosition, type SimState, type SimSystemId,
} from "@/lib/erp-simulators";

const COUNTRIES = COUNTRY_PACK_META.map((p) => p.code);
const money = (cents: number) => (cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Deepened training workbench for the 7 non-SAP simulators (#40-#46).
 * Native screens/codes/fields/workflows per system over one balanced
 * posting engine; training ledger persists per system in the browser.
 * Original implementation — no affiliation with the named vendors.
 */
export function ErpSimulatorWorkbench({ system, ar }: { system: SimSystemId; ar: boolean }) {
  const sys = getSimSystem(system);
  const [screenId, setScreenId] = useState(sys.screens[0].id);
  const screen = sys.screens.find((s) => s.id === screenId) ?? sys.screens[0];
  const [state, setState] = useState<SimState>(emptySimState);
  const [country, setCountry] = useState("EG");
  const [form, setForm] = useState<Record<string, string>>({ date: new Date().toISOString().slice(0, 10), amount: "1000" });
  const key = `bmk-erp-sim-${system}-v1`;
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();
  const [evidence, setEvidence] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setState(JSON.parse(raw) as SimState); } catch { /* fresh ledger */ }
  }, [key]);
  const persist = (next: SimState) => { setState(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode */ } };

  // Country tax injection goes through the shared entitlement gate.
  const { entitlement } = useCountryEntitlement();
  const countryPicked = useRef(false);
  useEffect(() => {
    if (entitlement.primaryCountryCode && !countryPicked.current) setCountry(entitlement.primaryCountryCode);
  }, [entitlement.primaryCountryCode]);
  const profile = entitledSimulationProfile(entitlement, country).profile;
  const countryRate = profile?.vatRatePercent ?? 0;
  const tb = useMemo(() => trialBalance(state, system), [state, system]);
  const vat = useMemo(() => vatPosition(state, system), [state, system]);
  const guided = useMemo(() => guidedProgress(state, system), [state, system]);
  const docs = state.docs.filter((d) => d.system === system).slice().reverse();
  const age = aging(state, system, form.date || new Date().toISOString().slice(0, 10));

  function submit() {
    const explicit = form.taxRate !== undefined && form.taxRate !== "" ? parseFloat(form.taxRate) : undefined;
    const result = postSimDocument(state, {
      system, screenId: screen.id, party: form.party, ref: form.ref ?? "", date: form.date ?? "",
      dueDate: form.dueDate || undefined, dimension: form.dimension || undefined,
      amount: parseFloat(form.amount || "0"), taxRate: explicit ?? countryRate, account: form.account || undefined,
      countryPackId: country, countryPackVersion: getCountryPackMeta(country)?.reviewedAt ?? "unversioned",
    });
    if (!result.ok) { toast.error(ar ? result.errorAr : result.error); return; }
    persist(result.state);
    toast.success(`${ar ? "تم الترحيل" : "Posted"} ${result.doc.ref} — ${screen.workflow[screen.workflow.length - 1]}`);
    setForm((f) => ({ ...f, ref: "", party: f.party }));
  }

  function submitEvidence() {
    const packVersion = getCountryPackMeta(country)?.reviewedAt ?? "unversioned";
    const events = state.docs.filter((d) => d.system === system).slice(-50).map((d) => ({
      documentType: d.kind, system: d.system, screenId: d.screenId, ref: d.ref,
      date: d.date, period: d.period,
      countryPackId: d.countryPackId ?? country,
      countryPackVersion: d.countryPackVersion ?? packVersion,
      netCents: d.netCents, taxRatePercent: d.taxRate, taxCents: d.taxCents,
      grossCents: d.grossCents,
      lines: d.lines.map((l) => ({ account: l.account, debitCents: l.debitCents, creditCents: l.creditCents })),
    }));
    if (!events.length) { toast.error(ar ? "رحّل مستنداً واحداً على الأقل قبل حفظ الدليل" : "Post at least one document before saving evidence"); return; }
    const payload = { kind: "erp" as const, system, events };
    setEvidence("saving");
    saveEvidence({ data: { ...payload, submissionId: submission.idFor(payload) } })
      .then((r) => { submission.reset(); setEvidence("saved");
        toast.success(ar ? `حُفظ دليل الممارسة على الخادم وأعيد تصحيحه هناك: ${r.score}%` : `Practice evidence saved and re-graded on the server: ${r.score}%`); })
      .catch(() => { setEvidence("failed");
        toast.error(ar ? "تعذر حفظ الدليل على الخادم؛ دفتر المتصفح المحلي ليس دليلاً رسمياً" : "Could not save server evidence; the browser ledger is not official evidence"); });
  }

  const inputCls = "w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-neutral-900";
  return (
    <section className="mx-auto max-w-6xl px-4 py-6" dir={ar ? "rtl" : "ltr"}>
      <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm text-neutral-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{sys.name} — {ar ? "شاشات وسير عمل كامل" : "Full screens & workflows"}</h2>
            <p className="text-xs text-neutral-500">
              {ar ? "محاكاة تدريبية أصلية — ليست منتجاً تابعاً للشركة المذكورة ولا ترتبط بها. قيود متوازنة: مدخلات VAT ‏1150، مخرجات ‏2050، عملاء ‏1100، موردون ‏2010، بنك ‏1020."
                   : "Original training simulation — not affiliated with the named vendor. Balanced postings: input VAT 1150, output VAT 2050, AR 1100, AP 2010, bank 1020."}
            </p>
          </div>
          <label className="text-xs">{ar ? "حزمة الدولة (ضريبة/عملة)" : "Country pack (tax/currency)"}
            <select value={country} onChange={(e) => { countryPicked.current = true; setCountry(e.target.value); }} className={`${inputCls} mt-1`}>
              {COUNTRIES.map((c) => {
                const allowed = countryAccess(entitlement, c).allowed;
                return <option key={c} value={c} disabled={!allowed}>{c} — VAT {getCountryPackMeta(c)?.simulation?.vatRatePercent ?? 0}% {getCountryPackMeta(c)?.currency.code ?? ""}{allowed ? "" : ar ? " — دولة إضافية (مقفلة)" : " — add-on country (locked)"}</option>;
              })}
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[240px_1fr]">
          <nav aria-label={sys.name} className="space-y-1">
            {sys.screens.map((s) => (
              <button key={s.id} onClick={() => setScreenId(s.id)}
                className={`block w-full rounded px-3 py-2 text-start text-sm ${s.id === screen.id ? "bg-neutral-900 text-white" : "bg-neutral-100 hover:bg-neutral-200"}`}>
                <span className="font-medium">{ar ? s.title.ar : s.title.en}</span>
                <span className="block text-[11px] opacity-70" dir="ltr">{s.code}</span>
              </button>
            ))}
            <div className="rounded bg-amber-50 border border-amber-200 p-3 text-xs">
              <div className="font-semibold">{ar ? "تمرين موجّه" : "Guided exercise"} {guided.done}/{guided.total}</div>
              <ul className="mt-1 space-y-1">{guided.steps.map((s) => <li key={s.key}>{s.done ? "✓" : "○"} {ar ? s.ar : s.en}</li>)}</ul>
            </div>
          </nav>

          <div>
            <div className="text-[11px] font-mono text-neutral-500" dir="ltr">{screen.nav}</div>
            <h3 className="text-base font-semibold">{ar ? screen.title.ar : screen.title.en}</h3>
            <div className="mt-1 flex flex-wrap gap-1 text-[11px]">
              {screen.workflow.map((w, i) => <span key={w} className="rounded-full bg-neutral-100 px-2 py-0.5">{i + 1}. {w}</span>)}
            </div>
            <p className="mt-2 text-xs text-neutral-600" dir="ltr">{screen.posting}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {screen.fields.map((f) => (
                <label key={f.key} className="text-xs">{ar ? f.ar : f.en}{f.required ? " *" : ""}
                  <input type={f.key === "date" || f.key === "dueDate" ? "date" : f.key === "amount" || f.key === "taxRate" ? "number" : "text"}
                    step={f.key === "amount" ? "0.01" : undefined} min={f.key === "amount" || f.key === "taxRate" ? "0" : undefined}
                    placeholder={f.key === "taxRate" ? String(countryRate) : f.hint}
                    value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className={`${inputCls} mt-1`} />
                </label>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button onClick={submit} className="rounded bg-neutral-900 px-5 py-2 text-sm font-semibold text-white">
                {screen.kind === "report" ? (ar ? "تشغيل التقرير" : "Run report") : screen.kind === "period-close" ? (ar ? "إغلاق الفترة" : "Close period") : (ar ? "حفظ وترحيل" : "Save & Post")}
              </button>
              <span className="text-xs text-neutral-500">{ar ? "أخطاء شائعة:" : "Common errors:"} {screen.errors.join(" · ")}</span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded bg-neutral-50 p-3">
              <button onClick={submitEvidence} disabled={evidence === "saving"}
                className="rounded bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {ar ? "حفظ دليل الممارسة على الخادم" : "Save practice evidence on the server"}
              </button>
              <span className="text-xs text-neutral-600">
                {ar ? "دفتر التدريب في متصفحك ذاكرة ممارسة محلية فقط وليس دليلاً رسمياً. عند الحفظ ترسل أحداث الدفتر إلى الخادم ليعيد مساعدك الذكي تصحيح التوازن وحسابات ضريبة القيمة المضافة من القيود نفسها؛ هذا دليل ممارسة لا شهادة اعتماد."
                     : "The browser training ledger is a local practice cache only, not official evidence. Saving sends the ledger events to the server, which re-grades balance and VAT accounts from the lines themselves; this is practice evidence, not a credential."}
                {evidence === "saved" ? (ar ? " حُفظ الدليل على الخادم." : " Evidence saved on the server.")
                  : evidence === "failed" ? (ar ? " فشل الحفظ؛ أعد المحاولة." : " Save failed; retry.") : ""}
              </span>
            </div>

            <h4 className="mt-5 text-sm font-semibold">{ar ? "مستندات دفتر التدريب" : "Training ledger documents"} ({docs.length})</h4>
            <div className="overflow-x-auto"><table className="w-full text-xs">
              <thead><tr className="border-b text-start"><th className="py-1 text-start">Ref</th><th className="text-start">{ar ? "الطرف" : "Party"}</th><th className="text-start">{ar ? "الحالة" : "Status"}</th><th className="text-end">{ar ? "صافي" : "Net"}</th><th className="text-end">VAT</th><th className="text-end">{ar ? "إجمالي" : "Gross"}</th><th className="text-start">{ar ? "القيد" : "Journal"}</th></tr></thead>
              <tbody>{docs.slice(0, 12).map((d) => (
                <tr key={d.id} className="border-b border-neutral-100">
                  <td className="py-1 font-mono">{d.ref}</td><td>{d.party || "—"}</td><td>{d.status}</td>
                  <td className="text-end">{money(d.netCents)}</td><td className="text-end">{money(d.taxCents)}</td><td className="text-end font-medium">{money(d.grossCents)}</td>
                  <td dir="ltr" className="font-mono text-[11px]">{d.lines.map((l) => `${l.debitCents ? "Dr" : "Cr"} ${l.account} ${money(l.debitCents || l.creditCents)}`).join(" · ") || "—"}</td>
                </tr>))}</tbody>
            </table></div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded bg-neutral-50 p-3">
                <div className="font-semibold">{ar ? "ميزان المراجعة" : "Trial balance"}</div>
                {tb.rows.map((r) => <div key={r.account} className="flex justify-between font-mono"><span>{r.account}</span><span>{money(r.debitCents)} / {money(r.creditCents)}</span></div>)}
                <div className="mt-1 border-t pt-1 font-medium">{ar ? "متوازن" : "Balanced"}: {tb.debitCents === tb.creditCents ? "✓" : "✗"} {money(tb.debitCents)}</div>
              </div>
              <div className="rounded bg-neutral-50 p-3">
                <div className="font-semibold">{ar ? "موقف ضريبة القيمة المضافة" : "VAT position"}</div>
                <div>{ar ? "مخرجات 2050" : "Output 2050"}: {money(vat.outputCents)}</div>
                <div>{ar ? "مدخلات 1150" : "Input 1150"}: {money(vat.inputCents)}</div>
                <div className="font-medium">{ar ? "صافي مستحق" : "Net payable"}: {money(vat.netCents)}</div>
              </div>
              <div className="rounded bg-neutral-50 p-3">
                <div className="font-semibold">{ar ? "أعمار الدائنين/المدينين" : "AP / AR aging"}</div>
                {(Object.entries(age) as Array<[string, { apCents: number; arCents: number }]>).map(([b, v]) => <div key={b} className="flex justify-between"><span>{b}</span><span>AP {money(v.apCents)} · AR {money(v.arCents)}</span></div>)}
                {state.closedPeriods.filter((p) => p.startsWith(system)).map((p) => <div key={p} className="text-red-700">{ar ? "فترة مغلقة" : "Closed"}: {p.split(":")[1]}</div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
