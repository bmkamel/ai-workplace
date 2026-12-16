// Original BMK training screens for SAP-style accountant workflows.
// T-codes/field labels are nominative functional identifiers; layout,
// styling and code are BMK's own. See SAP_DISCLAIMER in sap-posting.ts.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import {
  ACCOUNTS, COMPANY_CODE, COMPANY_NAME, SAP_DISCLAIMER, SEED_CUSTOMERS, SEED_VENDORS,
  TAX_CODES, createSeedState, documentFlow, fmt, miroMatch, openItems, parkDocument,
  paymentProposal, postDocument, postMiro, postParkedDocument, releasePaymentBlock,
  reverseDocument, runPaymentProgram, simulate, toCents,
  type DocumentLine, type SapDocument, type SapState,
} from "@/lib/sap-posting";

const STORE_KEY = "bmk-sap-training-v1";
const TCODES: Record<string, string> = {
  FB50: "/erp-sap/fb50", MIRO: "/erp-sap/miro", FBL1N: "/erp-sap/fbl1n",
  FBL5N: "/erp-sap/fbl5n", FB03: "/erp-sap/fb03", F110: "/erp-sap/f110",
  FB60: "/erp-sap/fb60", FB70: "/erp-sap/fb70", ME21N: "/erp-sap/me21n", MIGO: "/erp-sap/migo",
};

function useSapState() {
  const [state, setState] = useState<SapState | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      setState(raw ? (JSON.parse(raw) as SapState) : createSeedState());
    } catch { setState(createSeedState()); }
  }, []);
  const update = (next: SapState) => {
    setState(next);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* storage full/blocked */ }
  };
  const reset = () => update(createSeedState());
  return { state, update, reset };
}

const inputCls = "w-full h-9 px-2 rounded border border-slate-300 bg-white text-sm focus:border-teal-700 focus:outline-none";
const btnCls = "inline-flex items-center gap-1.5 h-9 px-3 rounded text-sm border border-teal-800 text-teal-900 bg-white hover:bg-teal-50 disabled:opacity-50";
const primaryCls = "inline-flex items-center gap-1.5 h-9 px-4 rounded text-sm bg-teal-800 text-white hover:bg-teal-900 disabled:opacity-50";

function Shell({ tcode, titleAr, titleEn, children, onReset }: {
  tcode: string; titleAr: string; titleEn: string; children: React.ReactNode; onReset: () => void;
}) {
  const { lang } = useLang(); const ar = lang === "ar";
  const navigate = useNavigate();
  const [cmd, setCmd] = useState("");
  function runCommand() {
    const code = cmd.trim().replace(/^\/(n|o)/i, "").toUpperCase();
    const path = TCODES[code];
    if (path) navigate({ to: path as never });
    else toast.error(ar ? `معاملة غير متاحة في المحاكي: ${code}` : `Transaction not available in simulator: ${code}`);
  }
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="bg-[#123332] text-white px-4 py-2 flex flex-wrap items-center gap-3">
        <Link to="/erp-sap" className="font-bold">BMK</Link>
        <span className="text-xs opacity-80">{ar ? "محاكي تدريبي" : "Training simulator"} · {ar ? "شركة" : "Company Code"} {COMPANY_CODE} — {COMPANY_NAME}</span>
        <span className="flex items-center gap-1 ms-auto">
          <input value={cmd} onChange={(e) => setCmd(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runCommand()}
            placeholder="/nFB50" aria-label="Command field"
            className="h-8 w-28 px-2 rounded bg-white text-slate-900 text-sm font-mono" />
          <button className="h-8 px-2 rounded bg-teal-700 text-sm" onClick={runCommand}>Enter</button>
          <button className="h-8 px-2 rounded border border-white/40 text-sm" onClick={onReset}>
            {ar ? "إعادة تعيين البيانات" : "Reset data"}
          </button>
        </span>
      </div>
      <div className="max-w-6xl mx-auto px-4 py-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="font-mono text-xs px-2 py-1 rounded bg-teal-800 text-white">{tcode}</span>
          <h1 className="text-xl font-semibold">{ar ? titleAr : titleEn} — {ar ? "شركة" : "Company Code"} {COMPANY_CODE}</h1>
        </div>
        {children}
        <footer className="mt-10 pt-3 border-t border-slate-300 text-[11px] text-slate-500">{SAP_DISCLAIMER}</footer>
      </div>
    </div>
  );
}

function LinesTable({ lines, ar }: { lines: DocumentLine[]; ar: boolean }) {
  const debit = lines.filter((l) => l.dc === "D").reduce((s, l) => s + l.amountCents, 0);
  const credit = lines.filter((l) => l.dc === "C").reduce((s, l) => s + l.amountCents, 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm bg-white border border-slate-200">
        <thead><tr className="bg-slate-50 text-start">
          {["PK", ar ? "الحساب" : "Account", ar ? "الاسم" : "Name", "D/C", ar ? "المبلغ" : "Amount", ar ? "ضريبة" : "Tax", "Cost Center", ar ? "الحالة" : "Status", ar ? "نص" : "Text"].map((h) => (
            <th key={h} className="px-2 py-1.5 font-medium text-start">{h}</th>))}
        </tr></thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} className="border-t border-slate-100">
              <td className="px-2 py-1.5 font-mono">{l.postingKey}</td>
              <td className="px-2 py-1.5 font-mono">{l.account}</td>
              <td className="px-2 py-1.5">{ACCOUNTS[l.account]?.name ?? ""}{l.vendorId ? ` · ${l.vendorId}` : ""}{l.customerId ? ` · ${l.customerId}` : ""}</td>
              <td className="px-2 py-1.5">{l.dc === "D" ? (ar ? "مدين" : "Debit") : (ar ? "دائن" : "Credit")}</td>
              <td className="px-2 py-1.5 text-end tabular-nums">{fmt(l.amountCents)}</td>
              <td className="px-2 py-1.5">{l.taxCode ?? ""}{l.taxGenerated ? " (generated)" : ""}</td>
              <td className="px-2 py-1.5">{l.costCenter ?? ""}</td>
              <td className="px-2 py-1.5">{l.openItem ? (l.cleared ? `${ar ? "مقاصّ" : "Cleared"} ${l.clearingDocNumber ?? ""}` : (ar ? "مفتوح" : "Open")) : "—"}</td>
              <td className="px-2 py-1.5">{l.text ?? ""}</td>
            </tr>))}
        </tbody>
        <tfoot><tr className="border-t-2 border-slate-300 font-medium">
          <td colSpan={4} className="px-2 py-1.5">{ar ? "الإجمالي" : "Totals"} · {ar ? "الفرق" : "Balance"} {fmt(Math.abs(debit - credit))}</td>
          <td className="px-2 py-1.5 text-end tabular-nums">{fmt(debit)} / {fmt(credit)}</td>
          <td colSpan={4} />
        </tr></tfoot>
      </table>
    </div>
  );
}

function StatusBar({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return <div className={`rounded border-s-4 px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 border-emerald-600" : "bg-red-50 border-red-600"}`}>{msg.text}</div>;
}

const today = () => new Date().toISOString().slice(0, 10);

// ---------------- FB50 ----------------
type Fb50Line = { account: string; dc: "D" | "C"; amount: string; taxCode: string; costCenter: string; text: string };
function Fb50({ state, update }: { state: SapState; update: (s: SapState) => void }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const [postingDate, setPostingDate] = useState(today());
  const [documentDate, setDocumentDate] = useState(today());
  const [reference, setReference] = useState("");
  const [headerText, setHeaderText] = useState("");
  const [lines, setLines] = useState<Fb50Line[]>([
    { account: "6020", dc: "D", amount: "12000", taxCode: "", costCenter: "1000", text: "Rent accrual" },
    { account: "2020", dc: "C", amount: "12000", taxCode: "", costCenter: "", text: "Accrued liabilities" },
  ]);
  const [preview, setPreview] = useState<DocumentLine[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const parked = state.documents.filter((d) => d.status === "parked");
  const glAccounts = Object.values(ACCOUNTS).filter((a) => !a.reconciliation);

  function buildInput() {
    return {
      docType: "SA" as const, postingDate, documentDate, reference: reference || undefined,
      headerText: headerText || undefined, calculateTax: true,
      lines: lines.filter((l) => l.account && parseFloat(l.amount) > 0).map((l) => ({
        account: l.account, dc: l.dc, amountCents: toCents(parseFloat(l.amount)),
        taxCode: l.taxCode || undefined, costCenter: l.costCenter || undefined, text: l.text || undefined,
      })),
    };
  }
  function act(kind: "simulate" | "park" | "post") {
    try {
      if (kind === "simulate") { setPreview(simulate(state, buildInput())); setMsg({ ok: true, text: ar ? "المحاكاة سليمة — لم يُرحَّل شيء بعد" : "Simulation OK — nothing posted yet" }); return; }
      const r = kind === "park" ? parkDocument(state, buildInput()) : postDocument(state, buildInput());
      update(r.state); setPreview(r.document.lines);
      setMsg({ ok: true, text: kind === "park"
        ? (ar ? `تم إيقاف المستند ${r.document.docNumber} (Parked)` : `Document ${r.document.docNumber} was parked in company code ${COMPANY_CODE}`)
        : (ar ? `تم ترحيل المستند ${r.document.docNumber} في الشركة ${COMPANY_CODE}` : `Document ${r.document.docNumber} was posted in company code ${COMPANY_CODE}`) });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">{ar
        ? "قيد دفتر عام (Enjoy): حسابات التسوية 2010/1100 لا تُرحَّل مباشرة، وكود الضريبة يولّد سطر VAT تلقائياً (1150/2050). الفترات المغلقة: "
        : "G/L journal (Enjoy): reconciliation accounts 2010/1100 cannot be posted directly; a tax code generates the VAT line (1150/2050). Closed periods: "}
        <span className="font-mono">{state.closedPeriods.join(", ") || "—"}</span></p>
      <section className="bg-white border border-slate-200 rounded p-4 grid sm:grid-cols-4 gap-3">
        <label className="text-sm">{ar ? "تاريخ المستند" : "Document Date"}<input type="date" className={inputCls} value={documentDate} onChange={(e) => setDocumentDate(e.target.value)} /></label>
        <label className="text-sm">{ar ? "تاريخ الترحيل" : "Posting Date"}<input type="date" className={inputCls} value={postingDate} onChange={(e) => setPostingDate(e.target.value)} /></label>
        <label className="text-sm">Reference<input className={inputCls} value={reference} onChange={(e) => setReference(e.target.value)} /></label>
        <label className="text-sm">{ar ? "نص الترويسة" : "Header Text"}<input className={inputCls} value={headerText} onChange={(e) => setHeaderText(e.target.value)} /></label>
      </section>
      <section className="bg-white border border-slate-200 rounded p-4 space-y-2">
        {lines.map((l, i) => (
          <div key={i} className="grid grid-cols-2 md:grid-cols-7 gap-2">
            <select aria-label="G/L Account" className={inputCls} value={l.account} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, account: e.target.value } : x))}>
              {glAccounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
            </select>
            <select aria-label="Debit/Credit" className={inputCls} value={l.dc} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, dc: e.target.value as "D" | "C" } : x))}>
              <option value="D">{ar ? "مدين" : "Debit"}</option><option value="C">{ar ? "دائن" : "Credit"}</option>
            </select>
            <input aria-label="Amount" className={inputCls} inputMode="decimal" value={l.amount} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, amount: e.target.value } : x))} />
            <select aria-label="Tax Code" className={inputCls} value={l.taxCode} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, taxCode: e.target.value } : x))}>
              <option value="">Tax Code —</option>
              {Object.values(TAX_CODES).map((t) => <option key={t.code} value={t.code}>{t.code} {t.label}</option>)}
            </select>
            <input aria-label="Cost Center" placeholder="Cost Center" className={inputCls} value={l.costCenter} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, costCenter: e.target.value } : x))} />
            <input aria-label="Text" placeholder="Text" className={inputCls} value={l.text} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, text: e.target.value } : x))} />
            <button className={btnCls} onClick={() => setLines(lines.filter((_, j) => j !== i))}>{ar ? "حذف" : "Delete"}</button>
          </div>))}
        <button className={btnCls} onClick={() => setLines([...lines, { account: "6200", dc: "D", amount: "", taxCode: "", costCenter: "1000", text: "" }])}>
          + {ar ? "سطر" : "Line item"}</button>
      </section>
      <div className="flex gap-2 flex-wrap">
        <button className={btnCls} onClick={() => act("simulate")}>{ar ? "محاكاة" : "Simulate"}</button>
        <button className={btnCls} onClick={() => act("park")}>{ar ? "إيقاف مؤقت (Park)" : "Park"}</button>
        <button className={primaryCls} onClick={() => act("post")}>{ar ? "ترحيل (Post)" : "Post"}</button>
      </div>
      <StatusBar msg={msg} />
      {preview && <LinesTable lines={preview} ar={ar} />}
      {parked.length > 0 && (
        <section className="bg-white border border-slate-200 rounded p-4">
          <h2 className="font-medium mb-2">{ar ? "مستندات موقوفة (FBV0 للترحيل)" : "Parked documents (post via FBV0)"}</h2>
          {parked.map((d) => (
            <div key={d.docNumber} className="flex items-center gap-3 text-sm py-1">
              <span className="font-mono">{d.docType} {d.docNumber}/{d.fiscalYear}</span><span>{d.postingDate}</span>
              <button className={btnCls} onClick={() => {
                try { const r = postParkedDocument(state, d.docNumber, today()); update(r.state); setMsg({ ok: true, text: `Document ${d.docNumber} was posted in company code ${COMPANY_CODE}` }); }
                catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
              }}>{ar ? "ترحيل بتاريخ اليوم" : "Post with today's date"}</button>
            </div>))}
        </section>)}
    </div>
  );
}

// ---------------- MIRO ----------------
function Miro({ state, update }: { state: SapState; update: (s: SapState) => void }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const [poNumber, setPoNumber] = useState(state.purchaseOrders[0]?.poNumber ?? "");
  const po = state.purchaseOrders.find((p) => p.poNumber === poNumber);
  const [quantity, setQuantity] = useState("100");
  const [price, setPrice] = useState("50");
  const [reference, setReference] = useState("INV-PO-001");
  const [invoiceDate, setInvoiceDate] = useState(today());
  const [postingDate, setPostingDate] = useState(today());
  const [taxCode, setTaxCode] = useState("V1");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [posted, setPosted] = useState<SapDocument | null>(null);

  const match = useMemo(() => {
    if (!po) return null;
    try {
      return miroMatch(state, { poNumber, invoiceDate, postingDate, reference, quantity: parseFloat(quantity) || 0, unitPriceCents: toCents(parseFloat(price) || 0), taxCode });
    } catch { return null; }
  }, [state, po, poNumber, quantity, price, taxCode, invoiceDate, postingDate, reference]);

  function post() {
    try {
      const r = postMiro(state, { poNumber, invoiceDate, postingDate, reference, quantity: parseFloat(quantity) || 0, unitPriceCents: toCents(parseFloat(price) || 0), taxCode });
      update(r.state); setPosted(r.document);
      setMsg({ ok: true, text: (ar ? `تم ترحيل المستند ${r.document.docNumber} (RE) في الشركة ${COMPANY_CODE}` : `Document ${r.document.docNumber} was posted in company code ${COMPANY_CODE}`)
        + (r.document.paymentBlock ? (ar ? " — محجوب عن الدفع بسبب تجاوز حد التسامح (MRBR)" : " — blocked for payment, tolerance exceeded (MRBR)") : "") });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">{ar
        ? "التحقق من فاتورة لوجستية: مطابقة ثلاثية أمر شراء ← استلام بضاعة (GR/IR 2015) ← فاتورة. جرّب سعر 55 بدل 50 لترى الحجب عن الدفع."
        : "Logistics invoice verification: three-way match PO → goods receipt (GR/IR 2015) → invoice. Try price 55 instead of 50 to see the payment block."}</p>
      <section className="bg-white border border-slate-200 rounded p-4 grid sm:grid-cols-3 gap-3">
        <label className="text-sm">{ar ? "أمر الشراء" : "Purchase Order"}
          <select className={inputCls} value={poNumber} onChange={(e) => setPoNumber(e.target.value)}>
            {state.purchaseOrders.map((p) => <option key={p.poNumber} value={p.poNumber}>{p.poNumber} · {p.material}</option>)}
          </select></label>
        <label className="text-sm">{ar ? "تاريخ الفاتورة" : "Invoice Date"}<input type="date" className={inputCls} value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} /></label>
        <label className="text-sm">{ar ? "تاريخ الترحيل" : "Posting Date"}<input type="date" className={inputCls} value={postingDate} onChange={(e) => setPostingDate(e.target.value)} /></label>
        <label className="text-sm">Reference<input className={inputCls} value={reference} onChange={(e) => setReference(e.target.value)} /></label>
        <label className="text-sm">{ar ? "الكمية" : "Quantity"}<input className={inputCls} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
        <label className="text-sm">{ar ? "سعر الوحدة بالفاتورة" : "Invoiced Unit Price"}<input className={inputCls} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
        <label className="text-sm">{ar ? "كود الضريبة" : "Tax Code"}
          <select className={inputCls} value={taxCode} onChange={(e) => setTaxCode(e.target.value)}>
            {Object.values(TAX_CODES).filter((t) => t.direction === "input").map((t) => <option key={t.code} value={t.code}>{t.code} {t.label}</option>)}
          </select></label>
      </section>
      {po && (
        <section className="bg-white border border-slate-200 rounded p-4 text-sm grid sm:grid-cols-4 gap-2">
          <span>{ar ? "المورد" : "Vendor"}: <b>{SEED_VENDORS.find((v) => v.id === po.vendorId)?.name ?? po.vendorId}</b></span>
          <span>{ar ? "سعر أمر الشراء" : "PO price"}: <b>{fmt(po.unitPriceCents)}</b></span>
          <span>{ar ? "المستلم / المفوتر" : "Received / Invoiced"}: <b>{po.receivedQty} / {po.invoicedQty}</b> {ar ? "من" : "of"} {po.quantity}</span>
          <span>GR: <b className="font-mono">{po.grDocNumbers.join(", ") || "—"}</b></span>
        </section>)}
      {match && (
        <section className="bg-white border border-slate-200 rounded p-4 text-sm space-y-1">
          <div>{ar ? "المتوقع من GR/IR" : "Expected (GR/IR)"}: <b>{fmt(match.expectedNetCents)}</b> · {ar ? "صافي الفاتورة" : "Invoiced net"}: <b>{fmt(match.invoicedNetCents)}</b> · {ar ? "الفرق" : "Variance"}: <b>{fmt(match.varianceCents)}</b></div>
          <div>VAT: <b>{fmt(match.taxCents)}</b> · {ar ? "الإجمالي" : "Gross"}: <b>{fmt(match.grossCents)}</b> · {match.withinTolerance
            ? <span className="text-emerald-700">{ar ? "داخل حد التسامح" : "Within tolerance"}</span>
            : <span className="text-red-700">{ar ? "خارج حد التسامح — سيُحجب عن الدفع" : "Beyond tolerance — will be blocked for payment"}</span>}</div>
          {match.warnings.map((w) => <div key={w} className="text-amber-700">{w}</div>)}
        </section>)}
      <button className={primaryCls} onClick={post}>{ar ? "ترحيل (Post)" : "Post"}</button>
      <StatusBar msg={msg} />
      {posted && <LinesTable lines={posted.lines} ar={ar} />}
    </div>
  );
}

// ---------------- FBL1N / FBL5N ----------------
function Fbl({ state, kind }: { state: SapState; kind: "vendor" | "customer" }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const [party, setParty] = useState("");
  const [status, setStatus] = useState<"open" | "cleared" | "all">("open");
  const parties = kind === "vendor" ? SEED_VENDORS : SEED_CUSTOMERS;
  const items = openItems(state, {
    ...(kind === "vendor" ? { vendorId: party || undefined } : { customerId: party || undefined }),
    status,
  }).filter((i) => kind === "vendor" ? i.vendorId : i.customerId);
  const total = items.reduce((s, i) => s + i.signedCents, 0);
  return (
    <div className="space-y-4">
      <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3">
        <label className="text-sm">{kind === "vendor" ? (ar ? "المورد" : "Vendor") : (ar ? "العميل" : "Customer")}
          <select className={inputCls} value={party} onChange={(e) => setParty(e.target.value)}>
            <option value="">{ar ? "الكل" : "All"}</option>
            {parties.map((p) => <option key={p.id} value={p.id}>{p.code} {p.name}</option>)}
          </select></label>
        <label className="text-sm">{ar ? "الحالة" : "Status"}
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="open">{ar ? "مفتوح" : "Open items"}</option>
            <option value="cleared">{ar ? "مقاصّ" : "Cleared items"}</option>
            <option value="all">{ar ? "الكل" : "All items"}</option>
          </select></label>
      </section>
      <div className="overflow-x-auto">
        <table className="w-full text-sm bg-white border border-slate-200">
          <thead><tr className="bg-slate-50">
            {[ar ? "المستند" : "Document", ar ? "النوع" : "Type", ar ? "تاريخ الترحيل" : "Posting Date", "Reference", ar ? "الاستحقاق" : "Due Date", ar ? "المبلغ" : "Amount", ar ? "الحالة" : "Status", ar ? "مستند المقاصة" : "Clearing Doc"].map((h) => (
              <th key={h} className="px-2 py-1.5 text-start font-medium">{h}</th>))}
          </tr></thead>
          <tbody>
            {items.map((i, idx) => (
              <tr key={idx} className="border-t border-slate-100">
                <td className="px-2 py-1.5 font-mono"><Link className="text-teal-800 underline" to="/erp-sap/fb03" search={{ doc: i.docNumber } as never}>{i.docNumber}</Link></td>
                <td className="px-2 py-1.5">{i.docType}</td><td className="px-2 py-1.5">{i.postingDate}</td>
                <td className="px-2 py-1.5">{i.reference ?? ""}</td><td className="px-2 py-1.5">{i.dueDate ?? ""}</td>
                <td className="px-2 py-1.5 text-end tabular-nums">{fmt(i.signedCents)}</td>
                <td className="px-2 py-1.5">{i.cleared ? (ar ? "مقاصّ" : "Cleared") : (ar ? "مفتوح" : "Open")}{i.paymentBlock ? ` · ${ar ? "محجوب" : "Blocked"} ${i.paymentBlock}` : ""}</td>
                <td className="px-2 py-1.5 font-mono">{i.clearingDocNumber ?? ""}</td>
              </tr>))}
            {items.length === 0 && <tr><td colSpan={8} className="px-2 py-3 text-slate-500">{ar ? "لا بنود" : "No items"}</td></tr>}
          </tbody>
          <tfoot><tr className="border-t-2 border-slate-300 font-medium">
            <td colSpan={5} className="px-2 py-1.5">{ar ? "الإجمالي (مدين + / دائن −)" : "Total (debit + / credit −)"}</td>
            <td className="px-2 py-1.5 text-end tabular-nums">{fmt(total)}</td><td colSpan={2} />
          </tr></tfoot>
        </table>
      </div>
    </div>
  );
}

// ---------------- FB03 + FB08 ----------------
function Fb03({ state, update, initialDoc }: { state: SapState; update: (s: SapState) => void; initialDoc?: string }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const [docNumber, setDocNumber] = useState(initialDoc ?? state.documents[state.documents.length - 1]?.docNumber ?? "");
  const [reversalDate, setReversalDate] = useState(today());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const doc = state.documents.find((d) => d.docNumber === docNumber.trim());
  const flow = useMemo(() => (doc ? documentFlow(state, doc.docNumber) : []), [state, doc]);
  return (
    <div className="space-y-4">
      <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3 items-end">
        <label className="text-sm">{ar ? "رقم المستند" : "Document Number"}
          <input className={inputCls} value={docNumber} onChange={(e) => setDocNumber(e.target.value)} /></label>
        <label className="text-sm">{ar ? "المستندات" : "Documents"}
          <select className={inputCls} value={docNumber} onChange={(e) => setDocNumber(e.target.value)}>
            {state.documents.map((d) => <option key={d.docNumber} value={d.docNumber}>{d.docType} {d.docNumber}/{d.fiscalYear} · {d.status}</option>)}
          </select></label>
      </section>
      {!doc && <StatusBar msg={{ ok: false, text: ar ? "المستند غير موجود" : "Document not found" }} />}
      {doc && (
        <>
          <section className="bg-white border border-slate-200 rounded p-4 text-sm grid sm:grid-cols-4 gap-2">
            <span>{ar ? "النوع" : "Doc Type"}: <b>{doc.docType}</b></span>
            <span>{ar ? "الرقم / السنة" : "Number / Year"}: <b className="font-mono">{doc.docNumber}/{doc.fiscalYear}</b></span>
            <span>{ar ? "تاريخ الترحيل" : "Posting Date"}: <b>{doc.postingDate}</b></span>
            <span>{ar ? "الحالة" : "Status"}: <b>{doc.status}</b>{doc.paymentBlock ? ` · ${ar ? "محجوب عن الدفع" : "Payment block"} ${doc.paymentBlock}` : ""}</span>
            <span>Reference: <b>{doc.reference ?? "—"}</b></span>
            <span>{ar ? "العملة" : "Currency"}: <b>{doc.currency}</b></span>
            <span>{ar ? "نص الترويسة" : "Header Text"}: <b>{doc.headerText ?? "—"}</b></span>
            <span>{doc.reversalOf ? `${ar ? "عكس للمستند" : "Reversal of"} ${doc.reversalOf}` : doc.reversedBy ? `${ar ? "عُكس بالمستند" : "Reversed by"} ${doc.reversedBy}` : ""}</span>
          </section>
          <LinesTable lines={doc.lines} ar={ar} />
          <section className="bg-white border border-slate-200 rounded p-4">
            <h2 className="font-medium mb-2">{ar ? "تدفق المستندات" : "Document Flow"}</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {doc.source?.poNumber && <span className="px-2 py-1 rounded bg-slate-100 font-mono">PO {doc.source.poNumber}</span>}
              {flow.map((d, i) => (
                <span key={d.docNumber} className="flex items-center gap-2">
                  {(i > 0 || doc.source?.poNumber) && <span aria-hidden>→</span>}
                  <button className={`px-2 py-1 rounded font-mono ${d.docNumber === doc.docNumber ? "bg-teal-800 text-white" : "bg-slate-100"}`}
                    onClick={() => setDocNumber(d.docNumber)}>{d.docType} {d.docNumber}</button>
                </span>))}
            </div>
          </section>
          <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3 items-end">
            <label className="text-sm">FB08 — {ar ? "تاريخ العكس" : "Reversal Date"}
              <input type="date" className={inputCls} value={reversalDate} onChange={(e) => setReversalDate(e.target.value)} /></label>
            <button className={btnCls} disabled={doc.status !== "posted"} onClick={() => {
              try { const r = reverseDocument(state, doc.docNumber, { reversalDate, reason: "01" }); update(r.state); setDocNumber(r.document.docNumber); setMsg({ ok: true, text: ar ? `تم عكس المستند بمستند ${r.document.docNumber}` : `Document reversed by ${r.document.docNumber}` }); }
              catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
            }}>{ar ? "عكس المستند (FB08)" : "Reverse document (FB08)"}</button>
            {doc.paymentBlock && (
              <button className={btnCls} onClick={() => { const r = releasePaymentBlock(state, doc.docNumber); update(r.state); setMsg({ ok: true, text: ar ? "تم تحرير الحجب (MRBR)" : "Payment block released (MRBR)" }); }}>
                {ar ? "تحرير حجب الدفع (MRBR)" : "Release payment block (MRBR)"}</button>)}
          </section>
        </>)}
      <StatusBar msg={msg} />
    </div>
  );
}

// ---------------- F110 ----------------
function F110({ state, update }: { state: SapState; update: (s: SapState) => void }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const [runDate, setRunDate] = useState(today());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [paid, setPaid] = useState<SapDocument[]>([]);
  const proposal = useMemo(() => paymentProposal(state, runDate), [state, runDate]);
  const total = proposal.payable.reduce((s, i) => s + i.amountCents, 0);
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">{ar
        ? "برنامج الدفع التلقائي: اقتراح ← مراجعة الاستثناءات ← تشغيل. الترحيل: مدين مورد 2010 / دائن مقاصة بنكية 1015 مع مقاصة البنود المفتوحة."
        : "Automatic payment program: proposal → review exceptions → run. Posting: Dr Vendor 2010 / Cr Bank Clearing 1015, clearing the open items."}</p>
      <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3 items-end">
        <label className="text-sm">{ar ? "تاريخ التشغيل" : "Run Date"}
          <input type="date" className={inputCls} value={runDate} onChange={(e) => setRunDate(e.target.value)} /></label>
        <button className={primaryCls} disabled={proposal.payable.length === 0} onClick={() => {
          try { const r = runPaymentProgram(state, runDate); update(r.state); setPaid(r.paymentDocs); setMsg({ ok: true, text: ar ? `اكتمل تشغيل الدفع: ${r.paymentDocs.map((d) => d.docNumber).join(", ")}` : `Payment run completed: ${r.paymentDocs.map((d) => d.docNumber).join(", ")}` }); }
          catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
        }}>{ar ? "تشغيل الدفع" : "Payment Run"}</button>
      </section>
      <section className="bg-white border border-slate-200 rounded p-4">
        <h2 className="font-medium mb-2">{ar ? "الاقتراح — بنود مستحقة" : "Proposal — payable items"} ({proposal.payable.length}) · {fmt(total)}</h2>
        {proposal.payable.map((i, idx) => (
          <div key={idx} className="flex justify-between text-sm py-1 border-b border-slate-100">
            <span className="font-mono">{i.docType} {i.docNumber}</span>
            <span>{SEED_VENDORS.find((v) => v.id === i.vendorId)?.name ?? i.vendorId}</span>
            <span>{ar ? "استحقاق" : "Due"} {i.dueDate ?? "—"}</span>
            <span className="tabular-nums">{fmt(i.amountCents)}</span>
          </div>))}
        {proposal.payable.length === 0 && <p className="text-sm text-slate-500">{ar ? "لا بنود مستحقة" : "No payable items"}</p>}
      </section>
      {proposal.exceptions.length > 0 && (
        <section className="bg-amber-50 border border-amber-200 rounded p-4">
          <h2 className="font-medium mb-2">{ar ? "الاستثناءات" : "Exceptions"}</h2>
          {proposal.exceptions.map((x, idx) => (
            <div key={idx} className="text-sm py-1 flex justify-between gap-3">
              <span className="font-mono">{x.item.docType} {x.item.docNumber}</span>
              <span>{x.reason}</span><span className="tabular-nums">{fmt(x.item.amountCents)}</span>
            </div>))}
        </section>)}
      <StatusBar msg={msg} />
      {paid.map((d) => <div key={d.docNumber}><h3 className="text-sm font-medium mb-1">ZP {d.docNumber}</h3><LinesTable lines={d.lines} ar={ar} /></div>)}
    </div>
  );
}

export function SapWorkbench({ tcode, initialDoc }: { tcode: string; initialDoc?: string }) {
  const { state, update, reset } = useSapState();
  const titles: Record<string, [string, string]> = {
    FB50: ["إدخال مستند دفتر عام", "Enter G/L Account Document"],
    MIRO: ["التحقق من فاتورة لوجستية", "Logistics Invoice Verification"],
    FBL1N: ["بنود الموردين", "Vendor Line Items"],
    FBL5N: ["بنود العملاء", "Customer Line Items"],
    FB03: ["عرض مستند", "Display Document"],
    F110: ["برنامج الدفع التلقائي", "Automatic Payment Program"],
  };
  const [ar, en] = titles[tcode] ?? [tcode, tcode];
  return (
    <Shell tcode={tcode} titleAr={ar} titleEn={en} onReset={reset}>
      {!state ? <p className="text-sm">…</p>
        : tcode === "FB50" ? <Fb50 state={state} update={update} />
        : tcode === "MIRO" ? <Miro state={state} update={update} />
        : tcode === "FBL1N" ? <Fbl state={state} kind="vendor" />
        : tcode === "FBL5N" ? <Fbl state={state} kind="customer" />
        : tcode === "FB03" ? <Fb03 state={state} update={update} initialDoc={initialDoc} />
        : tcode === "F110" ? <F110 state={state} update={update} />
        : null}
    </Shell>
  );
}
