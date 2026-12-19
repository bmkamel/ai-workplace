// Original BMK training screens for SAP-style accountant workflows.
// T-codes/field labels are nominative functional identifiers; layout,
// styling and code are BMK's own. See SAP_DISCLAIMER in sap-posting.ts.
import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import {
  ACCOUNTS,
  COMPANY_CODE,
  COMPANY_NAME,
  SAP_DISCLAIMER,
  parties,
  settings,
  money,
  taxChoices,
  documentFlow,
  fmt as formatAmount,
  openItems,
  parkDocument,
  paymentProposal,
  postDocument,
  postParkedDocument,
  releasePaymentBlock,
  reverseDocument,
  runPaymentProgram,
  simulate,
  type DocumentLine,
  type SapDocument,
  type SapState,
} from "@/lib/sap-posting";

import { useSapState, type LedgerProps } from "./useSapState";
import { SapForms } from "./SapForms";
import { SapReports } from "./SapReports";
import { LinesTable } from "./LinesTable";
import { Guide } from "./Guide";
import { useSapEvidence } from "./useSapEvidence";
const TCODES: Record<string, string> = {
  "F-28": "/erp-sap/f-28",
  "F-53": "/erp-sap/f-53",
  FS10N: "/erp-sap/fs10n",
  "F.01": "/erp-sap/f01",
  VA01: "/erp-sap/va01",
  VL01N: "/erp-sap/vl01n",
  VF01: "/erp-sap/vf01",
  FB50: "/erp-sap/fb50",
  MIRO: "/erp-sap/miro",
  FBL1N: "/erp-sap/fbl1n",
  FBL5N: "/erp-sap/fbl5n",
  FB03: "/erp-sap/fb03",
  F110: "/erp-sap/f110",
  FB60: "/erp-sap/fb60",
  FB70: "/erp-sap/fb70",
  ME21N: "/erp-sap/me21n",
  MIGO: "/erp-sap/migo",
};

const inputCls =
  "w-full h-9 px-2 rounded border border-slate-300 bg-white text-sm focus:border-teal-700 focus:outline-none";
const btnCls =
  "inline-flex items-center gap-1.5 h-9 px-3 rounded text-sm border border-teal-800 text-teal-900 bg-white hover:bg-teal-50 disabled:opacity-50";
const primaryCls =
  "inline-flex items-center gap-1.5 h-9 px-4 rounded text-sm bg-teal-800 text-white hover:bg-teal-900 disabled:opacity-50";

function Shell({
  tcode,
  titleAr,
  titleEn,
  children,
  onReset,
  ledger,
}: {
  tcode: string;
  titleAr: string;
  titleEn: string;
  children: React.ReactNode;
  onReset: () => void;
  ledger: ReturnType<typeof useSapState>;
}) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [cmd, setCmd] = useState("");
  function runCommand() {
    const code = cmd
      .trim()
      .replace(/^\/(n|o)/i, "")
      .toUpperCase();
    const path = TCODES[code];
    if (path) navigate({ to: path });
    else
      toast.error(
        ar
          ? `معاملة غير متاحة في المحاكي: ${code}`
          : `Transaction not available in simulator: ${code}`,
      );
  }
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="bg-[#123332] text-white px-4 py-2 flex flex-wrap items-center gap-3">
        <Link to="/erp-sap" className="font-bold">
          BMK
        </Link>
        <span className="text-xs opacity-80">
          {ar ? "محاكي تدريبي" : "Training simulator"} · {ar ? "شركة" : "Company Code"}{" "}
          {COMPANY_CODE} — {COMPANY_NAME}
        </span>
        <span className="flex flex-wrap items-center gap-1 ms-auto">
          <input
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runCommand()}
            placeholder="/nFB50"
            aria-label="Command field"
            className="h-8 w-28 px-2 rounded bg-white text-slate-900 text-sm font-mono"
          />
          <button className="h-8 px-2 rounded bg-teal-700 text-sm" onClick={runCommand}>
            Enter
          </button>
          <button className="h-8 px-2 rounded border border-white/40 text-sm" onClick={onReset}>
            {ar ? "إعادة تعيين البيانات" : "Reset data"}
          </button>
        </span>
      </div>
      <div className="max-w-6xl mx-auto px-4 py-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="font-mono text-xs px-2 py-1 rounded bg-teal-800 text-white">
            {tcode}
          </span>
          <h1 className="text-xl font-semibold">
            {ar ? titleAr : titleEn} — {ar ? "شركة" : "Company Code"} {COMPANY_CODE}
          </h1>
        </div>
        {ledger.state && (
          <Guide
            tcode={tcode}
            state={ledger.state}
            packs={ledger.packs}
            switchCountry={ledger.switchCountry}
          />
        )}
        {children}
        <footer className="mt-10 pt-3 border-t border-slate-300 text-[11px] text-slate-500">
          {SAP_DISCLAIMER}
        </footer>
      </div>
    </div>
  );
}

function StatusBar({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return (
    <div
      className={`rounded border-s-4 px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 border-emerald-600" : "bg-red-50 border-red-600"}`}
    >
      {msg.text}
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

// ---------------- FB50 ----------------
type Fb50Line = {
  account: string;
  dc: "D" | "C";
  amount: string;
  taxCode: string;
  costCenter: string;
  text: string;
};
function Fb50({ state, update }: { state: SapState; update: LedgerProps["update"] }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [postingDate, setPostingDate] = useState(today());
  const [documentDate, setDocumentDate] = useState(today());
  const [reference, setReference] = useState("");
  const [headerText, setHeaderText] = useState("");
  const [lines, setLines] = useState<Fb50Line[]>([
    {
      account: "6020",
      dc: "D",
      amount: "12000",
      taxCode: "",
      costCenter: "1000",
      text: "Rent accrual",
    },
    {
      account: "2020",
      dc: "C",
      amount: "12000",
      taxCode: "",
      costCenter: "",
      text: "Accrued liabilities",
    },
  ]);
  const [preview, setPreview] = useState<DocumentLine[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const parked = state.documents.filter((d) => d.status === "parked");
  const glAccounts = Object.values(ACCOUNTS).filter(
    (a) => !a.reconciliation && !["1200", "2015"].includes(a.code),
  );
  const [saved, setSaved] = useState(false);
  const saveSapEvidence = useSapEvidence();

  function buildInput() {
    return {
      docType: "SA" as const,
      postingDate,
      documentDate,
      reference: reference || undefined,
      headerText: headerText || undefined,
      calculateTax: true,
      lines: lines.map((l) => ({
        account: l.account,
        dc: l.dc,
        amountCents: money(l.amount, state),
        taxCode: l.taxCode || undefined,
        costCenter: l.costCenter || undefined,
        text: l.text || undefined,
      })),
    };
  }
  async function act(kind: "simulate" | "park" | "post") {
    try {
      if (kind === "simulate") {
        setPreview(simulate(state, buildInput()));
        setMsg({
          ok: true,
          text: ar ? "المحاكاة سليمة — لم يُرحَّل شيء بعد" : "Simulation OK — nothing posted yet",
        });
        return;
      }
      const r =
        kind === "park" ? parkDocument(state, buildInput()) : postDocument(state, buildInput());
      await update(r.state);
      if (kind === "post") {
        try {
          await saveSapEvidence(r.state, r.document, "FB50");
        } catch {
          toast.error(
            ar
              ? "تعذر حفظ دليل المستند على الخادم؛ دفتر المتصفح ليس دليلاً رسمياً"
              : "Could not save server evidence; the browser ledger is not official evidence",
          );
        }
      }
      setSaved(true);
      setPreview(r.document.lines);
      setMsg({
        ok: true,
        text:
          kind === "park"
            ? ar
              ? `تم إيقاف المستند ${r.document.docNumber} (Parked)`
              : `Document ${r.document.docNumber} was parked in company code ${COMPANY_CODE}`
            : ar
              ? `تم ترحيل المستند ${r.document.docNumber} في الشركة ${COMPANY_CODE}`
              : `Document ${r.document.docNumber} was posted in company code ${COMPANY_CODE}`,
      });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }
  return (
    <div
      className="space-y-4"
      onChange={() => {
        setPreview(null);
        setSaved(false);
        setMsg(null);
      }}
    >
      <p className="text-sm text-slate-600">
        {ar
          ? "قيد دفتر عام (Enjoy): حسابات التسوية 2010/1100 لا تُرحَّل مباشرة، وكود الضريبة يولّد سطر VAT تلقائياً (1150/2050). الفترات المغلقة: "
          : "G/L journal (Enjoy): reconciliation accounts 2010/1100 cannot be posted directly; a tax code generates the VAT line (1150/2050). Closed periods: "}
        <span className="font-mono">{state.closedPeriods.join(", ") || "—"}</span>
      </p>
      <section className="bg-white border border-slate-200 rounded p-4 grid sm:grid-cols-4 gap-3">
        <label className="text-sm">
          {ar ? "تاريخ المستند" : "Document Date"}
          <input
            type="date"
            className={inputCls}
            value={documentDate}
            onChange={(e) => setDocumentDate(e.target.value)}
          />
        </label>
        <label className="text-sm">
          {ar ? "تاريخ الترحيل" : "Posting Date"}
          <input
            type="date"
            className={inputCls}
            value={postingDate}
            onChange={(e) => setPostingDate(e.target.value)}
          />
        </label>
        <label className="text-sm">
          Reference
          <input
            className={inputCls}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </label>
        <label className="text-sm">
          {ar ? "نص الترويسة" : "Header Text"}
          <input
            className={inputCls}
            value={headerText}
            onChange={(e) => setHeaderText(e.target.value)}
          />
        </label>
      </section>
      <section className="bg-white border border-slate-200 rounded p-4 space-y-2">
        {lines.map((l, i) => (
          <div key={i} className="grid grid-cols-2 md:grid-cols-7 gap-2">
            <select
              aria-label="G/L Account"
              className={inputCls}
              value={l.account}
              onChange={(e) =>
                setLines(lines.map((x, j) => (j === i ? { ...x, account: e.target.value } : x)))
              }
            >
              {glAccounts.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code} {a.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Debit/Credit"
              className={inputCls}
              value={l.dc}
              onChange={(e) =>
                setLines(
                  lines.map((x, j) => (j === i ? { ...x, dc: e.target.value as "D" | "C" } : x)),
                )
              }
            >
              <option value="D">{ar ? "مدين" : "Debit"}</option>
              <option value="C">{ar ? "دائن" : "Credit"}</option>
            </select>
            <input
              aria-label="Amount"
              className={inputCls}
              inputMode="decimal"
              value={l.amount}
              onChange={(e) =>
                setLines(lines.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))
              }
            />
            <select
              aria-label="Tax Code"
              className={inputCls}
              value={l.taxCode}
              onChange={(e) =>
                setLines(lines.map((x, j) => (j === i ? { ...x, taxCode: e.target.value } : x)))
              }
            >
              <option value="">Tax Code —</option>
              {taxChoices(state).map((t) => (
                <option key={t.code} value={t.code}>
                  {t.code} {t.label}
                </option>
              ))}
            </select>
            <input
              aria-label="Cost Center"
              placeholder="Cost Center"
              className={inputCls}
              value={l.costCenter}
              onChange={(e) =>
                setLines(lines.map((x, j) => (j === i ? { ...x, costCenter: e.target.value } : x)))
              }
            />
            <input
              aria-label="Text"
              placeholder="Text"
              className={inputCls}
              value={l.text}
              onChange={(e) =>
                setLines(lines.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))
              }
            />
            <button
              className={btnCls}
              onClick={() => {
                setLines(lines.filter((_, j) => j !== i));
                setPreview(null);
                setSaved(false);
                setMsg(null);
              }}
            >
              {ar ? "حذف" : "Delete"}
            </button>
          </div>
        ))}
        <button
          className={btnCls}
          onClick={() => {
            setLines([
              ...lines,
              { account: "6200", dc: "D", amount: "", taxCode: "", costCenter: "1000", text: "" },
            ]);
            setPreview(null);
            setSaved(false);
            setMsg(null);
          }}
        >
          + {ar ? "سطر" : "Line item"}
        </button>
      </section>
      <div className="flex gap-2 flex-wrap">
        <button className={btnCls} onClick={() => act("simulate")}>
          {ar ? "محاكاة" : "Simulate"}
        </button>
        <button className={btnCls} disabled={saved} onClick={() => act("park")}>
          {ar ? "إيقاف مؤقت (Park)" : "Park"}
        </button>
        <button className={primaryCls} disabled={saved} onClick={() => act("post")}>
          {ar ? "ترحيل (Post)" : "Post"}
        </button>
      </div>
      <StatusBar msg={msg} />
      {preview && <LinesTable decimals={settings(state).decimals} lines={preview} ar={ar} />}
      {parked.length > 0 && (
        <section className="bg-white border border-slate-200 rounded p-4">
          <h2 className="font-medium mb-2">
            {ar ? "مستندات موقوفة (FBV0 للترحيل)" : "Parked documents (post via FBV0)"}
          </h2>
          {parked.map((d) => (
            <div key={d.docNumber} className="flex items-center gap-3 text-sm py-1">
              <span className="font-mono">
                {d.docType} {d.docNumber}/{d.fiscalYear}
              </span>
              <span>{d.postingDate}</span>
              <button
                className={btnCls}
                onClick={async () => {
                  try {
                    const r = postParkedDocument(state, d.docNumber, today());
                    await update(r.state);
                    setMsg({
                      ok: true,
                      text: `Document ${d.docNumber} was posted in company code ${COMPANY_CODE}`,
                    });
                  } catch (e) {
                    setMsg({ ok: false, text: (e as Error).message });
                  }
                }}
              >
                {ar ? "ترحيل بتاريخ اليوم" : "Post with today's date"}
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

// ---------------- FBL1N / FBL5N ----------------
function Fbl({ state, kind }: { state: SapState; kind: "vendor" | "customer" }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [party, setParty] = useState("");
  const [status, setStatus] = useState<"open" | "cleared" | "all">("open");
  const options = parties(state, kind);
  const [keyDate, setKeyDate] = useState("");
  const fmt = (n: number) => formatAmount(n, settings(state).decimals);
  const items = openItems(state, {
    ...(kind === "vendor" ? { vendorId: party || undefined } : { customerId: party || undefined }),
    status,
    keyDate,
  }).filter((i) => (kind === "vendor" ? i.vendorId : i.customerId));
  const total = items.reduce((s, i) => s + i.signedCents, 0);
  return (
    <div className="space-y-4">
      <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3">
        <label className="text-sm max-w-full">
          {kind === "vendor" ? (ar ? "المورد" : "Vendor") : ar ? "العميل" : "Customer"}
          <select className={inputCls} value={party} onChange={(e) => setParty(e.target.value)}>
            <option value="">{ar ? "الكل" : "All"}</option>
            {options.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          {ar ? "تاريخ التقرير" : "Key Date"}
          <input
            type="date"
            className={inputCls}
            value={keyDate}
            onChange={(e) => setKeyDate(e.target.value)}
          />
        </label>
        <label className="text-sm">
          {ar ? "الحالة" : "Status"}
          <select
            className={inputCls}
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            <option value="open">{ar ? "مفتوح" : "Open items"}</option>
            <option value="cleared">{ar ? "مقاصّ" : "Cleared items"}</option>
            <option value="all">{ar ? "الكل" : "All items"}</option>
          </select>
        </label>
      </section>
      <div className="overflow-x-auto">
        <table className="w-full text-sm bg-white border border-slate-200">
          <thead>
            <tr className="bg-slate-50">
              {[
                ar ? "المستند" : "Document",
                ar ? "الطرف" : "Partner",
                ar ? "النوع" : "Type",
                ar ? "تاريخ الترحيل" : "Posting Date",
                "Reference",
                ar ? "الاستحقاق" : "Due Date",
                ar ? "المبلغ" : "Amount",
                ar ? "الحالة" : "Status",
                ar ? "مستند المقاصة" : "Clearing Doc",
              ].map((h) => (
                <th key={h} className="px-2 py-1.5 text-start font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((i, idx) => (
              <tr key={idx} className="border-t border-slate-100">
                <td className="px-2 py-1.5 font-mono">
                  <Link
                    className="text-teal-800 underline"
                    to="/erp-sap/fb03"
                    search={{ doc: i.docNumber }}
                  >
                    {i.docNumber}
                  </Link>
                </td>
                <td className="px-2 py-1.5">{i.vendorId ?? i.customerId}</td>
                <td className="px-2 py-1.5">{i.docType}</td>
                <td className="px-2 py-1.5">{i.postingDate}</td>
                <td className="px-2 py-1.5">{i.reference ?? ""}</td>
                <td className="px-2 py-1.5">{i.dueDate ?? ""}</td>
                <td className="px-2 py-1.5 text-end tabular-nums">{fmt(i.signedCents)}</td>
                <td className="px-2 py-1.5">
                  {i.cleared ? (ar ? "مقاصّ" : "Cleared") : ar ? "مفتوح" : "Open"}
                  {i.paymentBlock ? ` · ${ar ? "محجوب" : "Blocked"} ${i.paymentBlock}` : ""}
                </td>
                <td className="px-2 py-1.5 font-mono">{i.clearingDocNumber ?? ""}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={9} className="px-2 py-3 text-slate-500">
                  {ar ? "لا بنود" : "No items"}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 font-medium">
              <td colSpan={6} className="px-2 py-1.5">
                {ar ? "الإجمالي (مدين + / دائن −)" : "Total (debit + / credit −)"}
              </td>
              <td className="px-2 py-1.5 text-end tabular-nums">{fmt(total)}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

// ---------------- FB03 + FB08 ----------------
function Fb03({
  state,
  update,
  initialDoc,
}: {
  state: SapState;
  update: LedgerProps["update"];
  initialDoc?: string;
}) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [docNumber, setDocNumber] = useState(
    initialDoc ?? state.documents[state.documents.length - 1]?.docNumber ?? "",
  );
  const [reversalDate, setReversalDate] = useState(today());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const doc = state.documents.find((d) => d.docNumber === docNumber.trim());
  const flow = useMemo(() => (doc ? documentFlow(state, doc.docNumber) : []), [state, doc]);
  return (
    <div className="space-y-4">
      <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3 items-end">
        <label className="text-sm">
          {ar ? "رقم المستند" : "Document Number"}
          <input
            className={inputCls}
            value={docNumber}
            onChange={(e) => setDocNumber(e.target.value)}
          />
        </label>
        <label className="text-sm">
          {ar ? "المستندات" : "Documents"}
          <select
            className={inputCls}
            value={docNumber}
            onChange={(e) => setDocNumber(e.target.value)}
          >
            {state.documents.map((d) => (
              <option key={d.docNumber} value={d.docNumber}>
                {d.docType} {d.docNumber}/{d.fiscalYear} · {d.status}
              </option>
            ))}
          </select>
        </label>
      </section>
      {!doc && (
        <StatusBar msg={{ ok: false, text: ar ? "المستند غير موجود" : "Document not found" }} />
      )}
      {doc && (
        <>
          <section className="bg-white border border-slate-200 rounded p-4 text-sm grid sm:grid-cols-4 gap-2">
            <span>
              {ar ? "النوع" : "Doc Type"}: <b>{doc.docType}</b>
            </span>
            <span>
              {ar ? "الرقم / السنة" : "Number / Year"}:{" "}
              <b className="font-mono">
                {doc.docNumber}/{doc.fiscalYear}
              </b>
            </span>
            <span>
              {ar ? "تاريخ الترحيل" : "Posting Date"}: <b>{doc.postingDate}</b>
            </span>
            <span>
              {ar ? "الحالة" : "Status"}: <b>{doc.status}</b>
              {doc.paymentBlock
                ? ` · ${ar ? "محجوب عن الدفع" : "Payment block"} ${doc.paymentBlock}`
                : ""}
            </span>
            <span>
              Reference: <b>{doc.reference ?? "—"}</b>
            </span>
            <span>
              {ar ? "العملة" : "Currency"}: <b>{doc.currency}</b>
            </span>
            <span>
              {ar ? "نص الترويسة" : "Header Text"}: <b>{doc.headerText ?? "—"}</b>
            </span>
            <span>
              {doc.reversalOf
                ? `${ar ? "عكس للمستند" : "Reversal of"} ${doc.reversalOf}`
                : doc.reversedBy
                  ? `${ar ? "عُكس بالمستند" : "Reversed by"} ${doc.reversedBy}`
                  : ""}
            </span>
          </section>
          <LinesTable decimals={settings(state).decimals} lines={doc.lines} ar={ar} />
          <section className="bg-white border border-slate-200 rounded p-4">
            <h2 className="font-medium mb-2">{ar ? "تدفق المستندات" : "Document Flow"}</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {doc.source?.orderNumber && (
                <span>
                  SO {doc.source.orderNumber} · Delivery {doc.source.deliveryNumber}
                </span>
              )}
              {doc.source?.poNumber && (
                <span className="px-2 py-1 rounded bg-slate-100 font-mono">
                  PO {doc.source.poNumber}
                </span>
              )}
              {flow.map((d, i) => (
                <span key={d.docNumber} className="flex items-center gap-2">
                  {(i > 0 || doc.source?.poNumber) && <span aria-hidden>→</span>}
                  <button
                    className={`px-2 py-1 rounded font-mono ${d.docNumber === doc.docNumber ? "bg-teal-800 text-white" : "bg-slate-100"}`}
                    onClick={() => setDocNumber(d.docNumber)}
                  >
                    {d.docType} {d.docNumber}
                  </button>
                </span>
              ))}
            </div>
          </section>
          <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3 items-end">
            <label className="text-sm">
              FB08 — {ar ? "تاريخ العكس" : "Reversal Date"}
              <input
                type="date"
                className={inputCls}
                value={reversalDate}
                onChange={(e) => setReversalDate(e.target.value)}
              />
            </label>
            <button
              className={btnCls}
              disabled={doc.status !== "posted"}
              onClick={async () => {
                try {
                  const r = reverseDocument(state, doc.docNumber, { reversalDate, reason: "01" });
                  await update(r.state);
                  setDocNumber(r.document.docNumber);
                  setMsg({
                    ok: true,
                    text: ar
                      ? `تم عكس المستند بمستند ${r.document.docNumber}`
                      : `Document reversed by ${r.document.docNumber}`,
                  });
                } catch (e) {
                  setMsg({ ok: false, text: (e as Error).message });
                }
              }}
            >
              {ar ? "عكس المستند (FB08)" : "Reverse document (FB08)"}
            </button>
            {doc.paymentBlock && (
              <button
                className={btnCls}
                onClick={async () => {
                  try {
                    const r = releasePaymentBlock(state, doc.docNumber);
                    await update(r.state);
                    setMsg({
                      ok: true,
                      text: ar ? "تم تحرير الحجب (MRBR)" : "Payment block released (MRBR)",
                    });
                  } catch (e) {
                    setMsg({ ok: false, text: (e as Error).message });
                  }
                }}
              >
                {ar ? "تحرير حجب الدفع (MRBR)" : "Release payment block (MRBR)"}
              </button>
            )}
          </section>
        </>
      )}
      <StatusBar msg={msg} />
    </div>
  );
}

// ---------------- F110 ----------------
function F110({ state, update }: { state: SapState; update: LedgerProps["update"] }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fmt = (n: number) => formatAmount(n, settings(state).decimals);
  const [runDate, setRunDate] = useState(today());
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [paid, setPaid] = useState<SapDocument[]>([]);
  const proposal = useMemo(() => paymentProposal(state, runDate), [state, runDate]);
  const total = proposal.payable.reduce((s, i) => s + i.amountCents, 0);
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        {ar
          ? "برنامج الدفع التلقائي: اقتراح ← مراجعة الاستثناءات ← تشغيل. الترحيل: مدين مورد 2010 / دائن مقاصة بنكية 1015 مع مقاصة البنود المفتوحة."
          : "Automatic payment program: proposal → review exceptions → run. Posting: Dr Vendor 2010 / Cr Bank Clearing 1015, clearing the open items."}
      </p>
      <section className="bg-white border border-slate-200 rounded p-4 flex flex-wrap gap-3 items-end">
        <label className="text-sm">
          {ar ? "تاريخ التشغيل" : "Run Date"}
          <input
            type="date"
            className={inputCls}
            value={runDate}
            onChange={(e) => setRunDate(e.target.value)}
          />
        </label>
        <button
          className={primaryCls}
          disabled={proposal.payable.length === 0}
          onClick={async () => {
            try {
              const r = runPaymentProgram(state, runDate);
              await update(r.state);
              setPaid(r.paymentDocs);
              setMsg({
                ok: true,
                text: ar
                  ? `اكتمل تشغيل الدفع: ${r.paymentDocs.map((d) => d.docNumber).join(", ")}`
                  : `Payment run completed: ${r.paymentDocs.map((d) => d.docNumber).join(", ")}`,
              });
            } catch (e) {
              setMsg({ ok: false, text: (e as Error).message });
            }
          }}
        >
          {ar ? "تشغيل الدفع" : "Payment Run"}
        </button>
      </section>
      <section className="bg-white border border-slate-200 rounded p-4">
        <h2 className="font-medium mb-2">
          {ar ? "الاقتراح — بنود مستحقة" : "Proposal — payable items"} ({proposal.payable.length}) ·{" "}
          {fmt(total)}
        </h2>
        {proposal.payable.map((i, idx) => (
          <div key={idx} className="flex justify-between text-sm py-1 border-b border-slate-100">
            <span className="font-mono">
              {i.docType} {i.docNumber}
            </span>
            <span>
              {parties(state, "vendor").find((v) => v.id === i.vendorId)?.name ?? i.vendorId}
            </span>
            <span>
              {ar ? "استحقاق" : "Due"} {i.dueDate ?? "—"}
            </span>
            <span className="tabular-nums">{fmt(i.amountCents)}</span>
          </div>
        ))}
        {proposal.payable.length === 0 && (
          <p className="text-sm text-slate-500">{ar ? "لا بنود مستحقة" : "No payable items"}</p>
        )}
      </section>
      {proposal.exceptions.length > 0 && (
        <section className="bg-amber-50 border border-amber-200 rounded p-4">
          <h2 className="font-medium mb-2">{ar ? "الاستثناءات" : "Exceptions"}</h2>
          {proposal.exceptions.map((x, idx) => (
            <div key={idx} className="text-sm py-1 flex justify-between gap-3">
              <span className="font-mono">
                {x.item.docType} {x.item.docNumber}
              </span>
              <span>{x.reason}</span>
              <span className="tabular-nums">{fmt(x.item.amountCents)}</span>
            </div>
          ))}
        </section>
      )}
      <StatusBar msg={msg} />
      {paid.map((d) => (
        <div key={d.docNumber}>
          <h3 className="text-sm font-medium mb-1">ZP {d.docNumber}</h3>
          <LinesTable decimals={settings(state).decimals} lines={d.lines} ar={ar} />
        </div>
      ))}
    </div>
  );
}

export function SapWorkbench({ tcode, initialDoc }: { tcode: string; initialDoc?: string }) {
  const ledger = useSapState();
  const { state, update, reset, error } = ledger;
  const titles: Record<string, [string, string]> = {
    FB60: ["فاتورة مورد", "Enter Vendor Invoice"],
    FB70: ["فاتورة عميل", "Enter Customer Invoice"],
    ME21N: ["إنشاء أمر شراء", "Create Purchase Order"],
    MIGO: ["استلام بضاعة", "Goods Receipt"],
    VA01: ["إنشاء أمر بيع", "Create Sales Order"],
    VL01N: ["التسليم وصرف البضاعة", "Outbound Delivery & Goods Issue"],
    VF01: ["فوترة التسليم", "Create Billing Document"],
    "F-28": ["تحصيل من عميل", "Post Incoming Payment"],
    "F-53": ["سداد لمورد", "Post Outgoing Payment"],
    FS10N: ["أرصدة دفتر الأستاذ", "G/L Account Balances"],
    "F.01": ["القوائم المالية", "Financial Statements"],
    FB50: ["إدخال مستند دفتر عام", "Enter G/L Account Document"],
    MIRO: ["التحقق من فاتورة لوجستية", "Logistics Invoice Verification"],
    FBL1N: ["بنود الموردين", "Vendor Line Items"],
    FBL5N: ["بنود العملاء", "Customer Line Items"],
    FB03: ["عرض مستند", "Display Document"],
    F110: ["برنامج الدفع التلقائي", "Automatic Payment Program"],
  };
  const [ar, en] = titles[tcode] ?? [tcode, tcode];
  return (
    <Shell
      key={(ledger.country ?? "") + "-" + ledger.generation}
      ledger={ledger}
      tcode={tcode}
      titleAr={ar}
      titleEn={en}
      onReset={() => {
        if (window.confirm("Reset this ledger? / إعادة تعيين هذا الدفتر؟"))
          reset().catch((e) => toast.error(e.message));
      }}
    >
      {error && !state ? (
        <div role="alert" className="bg-white border border-red-300 rounded p-4 space-y-3">
          <p className="text-red-800">{error}</p>
          <p className="text-sm">
            تعذر تحميل دفتر التدريب لهذه الدولة؛ بدّل الدولة أو استرد الدفتر مع حفظ المستندات
            الصالحة، دون إعادة تعيين. / This country training ledger could not be loaded; switch
            country or recover it keeping valid documents, without resetting.
          </p>
          <div className="flex gap-2 flex-wrap">
            <select
              aria-label="Country pack"
              className="bg-white border rounded px-2 py-1"
              value={ledger.country ?? ""}
              onChange={(e) => ledger.switchCountry(e.target.value)}
            >
              {ledger.packs.map((pack) => (
                <option key={pack.code} value={pack.code}>
                  {pack.name.en} · {pack.currency.code}
                </option>
              ))}
            </select>
            <button className={btnCls} onClick={() => ledger.recoverLedger()}>
              إعادة المحاولة / Retry
            </button>
            <button className={primaryCls} onClick={() => ledger.recoverLedger()}>
              استرداد الدفتر دون إعادة تعيين / Recover ledger without reset
            </button>
          </div>
        </div>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : null}
      {!state && !error ? (
        <p className="text-sm">…</p>
      ) : !state ? null : tcode === "FB50" ? (
        <Fb50 state={state} update={update} />
      ) : tcode === "F.01" || tcode === "FS10N" ? (
        <SapReports state={state} tcode={tcode} />
      ) : tcode === "FBL1N" ? (
        <Fbl state={state} kind="vendor" />
      ) : tcode === "FBL5N" ? (
        <Fbl state={state} kind="customer" />
      ) : tcode === "FB03" ? (
        <Fb03 state={state} update={update} initialDoc={initialDoc} />
      ) : tcode === "F110" ? (
        <F110 state={state} update={update} />
      ) : (
        <SapForms tcode={tcode} state={state} update={update} />
      )}
    </Shell>
  );
}
