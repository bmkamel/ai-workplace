import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postVendorInvoice } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Plus, Trash2, ShieldCheck, AlertTriangle } from "lucide-react";
import { validateEntry, summarize } from "@/lib/standards-validator";

export const Route = createFileRoute("/_authenticated/erp-sap/fb60")({
  component: Fb60Page,
});

type Vendor = { id: string; code: string; name: string };
type Account = { id: string; code: string; name_en: string; name_ar: string; type: string };
type Line = { gl_account_id: string; description: string; amount: string; tax_rate: string; cost_center: string };

function Fb60Page() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [vendor_id, setVendor] = useState("");
  const [invoice_date, setInvDate] = useState(new Date().toISOString().slice(0, 10));
  const [posting_date, setPostDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setRef] = useState("");
  const [lines, setLines] = useState<Line[]>([{ gl_account_id: "", description: "", amount: "0", tax_rate: "0", cost_center: "" }]);
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<Array<{ id: string; doc_number: string; gross_amount: number; invoice_date: string }>>([]);
  const post = useServerFn(postVendorInvoice);

  useEffect(() => { (async () => {
    const [{ data: v }, { data: a }, { data: r }] = await Promise.all([
      supabase.from("erp_vendors").select("id,code,name").order("name"),
      supabase.from("erp_accounts").select("id,code,name_en,name_ar,type").in("type", ["expense", "asset"]).order("code"),
      supabase.from("erp_vendor_invoices").select("id,doc_number,gross_amount,invoice_date").order("created_at", { ascending: false }).limit(10),
    ]);
    setVendors((v ?? []) as Vendor[]); setAccounts((a ?? []) as Account[]); setRecent((r ?? []) as typeof recent);
  })(); }, []);

  const totals = useMemo(() => {
    const net = lines.reduce((s, l) => s + (parseFloat(l.amount) || 0), 0);
    const tax = lines.reduce((s, l) => s + (parseFloat(l.amount) || 0) * ((parseFloat(l.tax_rate) || 0) / 100), 0);
    return { net, tax, gross: net + tax };
  }, [lines]);

  const validation = useMemo(() => {
    const acctMap = new Map(accounts.map((a) => [a.id, a]));
    type JL = { account_code?: string; account_type?: "asset" | "liability" | "equity" | "revenue" | "expense"; debit?: number; credit?: number; description?: string };
    const jLines: JL[] = lines.flatMap((l) => {
      const amt = parseFloat(l.amount) || 0; if (amt <= 0 || !l.gl_account_id) return [];
      const a = acctMap.get(l.gl_account_id);
      return [{ account_code: a?.code, account_type: a?.type as JL["account_type"], debit: amt, credit: 0, description: l.description }];
    });
    if (totals.gross > 0) jLines.push({ account_code: "AP", account_type: "liability", debit: 0, credit: totals.gross });
    const findings = validateEntry({ lines: jLines, reference, framework: "IFRS" });
    return { findings, summary: summarize(findings) };
  }, [lines, accounts, totals.gross, reference]);

  async function submit() {
    if (!vendor_id) return toast.error(ar ? "اختر مورداً" : "Select vendor");
    setBusy(true);
    try {
      const r = await post({ data: {
        vendor_id, invoice_date, posting_date, reference,
        lines: lines.filter((l) => l.gl_account_id && parseFloat(l.amount) > 0).map((l) => ({
          gl_account_id: l.gl_account_id, description: l.description || undefined,
          amount: parseFloat(l.amount), tax_rate: parseFloat(l.tax_rate) || 0, cost_center: l.cost_center || undefined,
        })),
      } });
      toast.success(`${ar ? "تم ترحيل المستند" : "Document posted"} ${r.doc_number}`);
      setLines([{ gl_account_id: "", description: "", amount: "0", tax_rate: "0", cost_center: "" }]); setRef("");
      const { data: rr } = await supabase.from("erp_vendor_invoices").select("id,doc_number,gross_amount,invoice_date").order("created_at", { ascending: false }).limit(10);
      setRecent((rr ?? []) as typeof recent);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  if (vendors.length === 0 || accounts.length === 0) return <div className="max-w-3xl mx-auto px-4 py-12 text-center text-cream/70">
    <p className="mb-4">{ar ? "تحتاج إلى مورد + شجرة حسابات. أنشئ المورد في XK01 وشجرة الحسابات من ERP." : "You need a vendor + chart of accounts. Create a vendor in XK01 and seed COA in /erp."}</p>
    <div className="flex gap-2 justify-center">
      <Link to="/erp-sap/vendors" className="rounded bg-gold px-4 py-2 text-navy-deep font-semibold">XK01</Link>
      <Link to="/erp" className="rounded border border-gold/40 text-gold px-4 py-2">Chart of Accounts</Link>
    </div>
  </div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">FB60 — {ar ? "إدخال فاتورة مورد" : "Enter Vendor Invoice"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "ينشئ تلقائياً: مدين المصروف/الأصل، مدين ضريبة المدخلات، دائن الدائنون." : "Auto-posts: Dr Expense/Asset, Dr Input VAT, Cr Accounts Payable."}</p>

      <div className="rounded-xl border border-gold/30 bg-card/40 p-5 grid sm:grid-cols-4 gap-3 mb-4">
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{ar ? "المورد" : "Vendor"}</span>
          <select value={vendor_id} onChange={(e) => setVendor(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{vendors.map((v) => <option key={v.id} value={v.id}>{v.code} · {v.name}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ الفاتورة" : "Invoice Date"}</span>
          <input type="date" value={invoice_date} onChange={(e) => setInvDate(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ ترحيل" : "Posting Date"}</span>
          <input type="date" value={posting_date} onChange={(e) => setPostDate(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm sm:col-span-4"><span className="text-cream/70 block mb-1">{ar ? "المرجع" : "Reference"}</span>
          <input value={reference} onChange={(e) => setRef(e.target.value)} placeholder="INV-2026-001" className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
      </div>

      <div className="rounded-xl border border-border/40 overflow-x-auto mb-3">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-2 py-2 text-start">{ar ? "حساب G/L" : "G/L Account"}</th><th className="px-2 py-2 text-start">{ar ? "بيان" : "Description"}</th><th className="px-2 py-2 text-end">{ar ? "المبلغ" : "Amount"}</th><th className="px-2 py-2 text-end">{ar ? "ضريبة %" : "Tax %"}</th><th className="px-2 py-2 text-start">{ar ? "مركز تكلفة" : "Cost Center"}</th><th></th></tr></thead>
          <tbody>{lines.map((l, i) => (
            <tr key={i} className="border-t border-border/30">
              <td className="px-2 py-1"><select value={l.gl_account_id} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, gl_account_id: e.target.value } : x))} className="w-full rounded bg-card/30 border border-border/40 px-2 py-1.5 text-cream"><option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}</select></td>
              <td className="px-2 py-1"><input value={l.description} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, description: e.target.value } : x))} className="w-full rounded bg-card/30 border border-border/40 px-2 py-1.5 text-cream" /></td>
              <td className="px-2 py-1"><input type="number" min="0" step="0.01" value={l.amount} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, amount: e.target.value } : x))} className="w-28 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2 py-1"><input type="number" min="0" step="0.1" value={l.tax_rate} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, tax_rate: e.target.value } : x))} className="w-16 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2 py-1"><input value={l.cost_center} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, cost_center: e.target.value } : x))} className="w-24 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-cream" /></td>
              <td className="px-2"><button onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="text-cream/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button></td>
            </tr>
          ))}</tbody>
          <tfoot>
            <tr className="border-t border-border/30 bg-card/20"><td colSpan={2} className="px-2 py-2 text-end text-cream/60">{ar ? "صافي" : "Net"}</td><td className="px-2 py-2 text-end text-cream">{totals.net.toFixed(2)}</td><td colSpan={3}></td></tr>
            <tr className="bg-card/20"><td colSpan={2} className="px-2 py-2 text-end text-cream/60">{ar ? "ضريبة" : "Tax"}</td><td className="px-2 py-2 text-end text-cream">{totals.tax.toFixed(2)}</td><td colSpan={3}></td></tr>
            <tr className="border-t border-gold/30 bg-card/30 font-semibold"><td colSpan={2} className="px-2 py-2 text-end text-cream/80">{ar ? "إجمالي" : "Gross"}</td><td className="px-2 py-2 text-end text-gold">{totals.gross.toFixed(2)}</td><td colSpan={3}></td></tr>
          </tfoot>
        </table>
      </div>

      {validation.findings.length > 0 && (
        <div className={`rounded-xl border p-4 mb-4 ${validation.summary.ok ? "border-green-600/40 bg-green-900/10" : "border-red-600/40 bg-red-900/10"}`}>
          <div className="flex items-center gap-2 mb-2 text-sm font-medium">
            {validation.summary.ok ? <ShieldCheck className="h-4 w-4 text-green-400" /> : <AlertTriangle className="h-4 w-4 text-red-400" />}
            <span className="text-cream">{ar ? "محرك التحقق من المعايير (IFRS/IPSAS)" : "Standards Validation Engine (IFRS/IPSAS)"}</span>
            <span className="text-cream/50">· {validation.summary.errors} {ar ? "خطأ" : "errors"} · {validation.summary.warnings} {ar ? "تحذير" : "warnings"}</span>
          </div>
          <ul className="space-y-1 text-xs">
            {validation.findings.map((f, i) => (
              <li key={i} className={f.severity === "error" ? "text-red-300" : f.severity === "warning" ? "text-yellow-300" : "text-cream/70"}>
                <span className="font-mono">[{f.standard}]</span> {ar ? f.message_ar : f.message_en}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <button onClick={() => setLines((ls) => [...ls, { gl_account_id: "", description: "", amount: "0", tax_rate: "0", cost_center: "" }])} className="inline-flex items-center gap-1 rounded border border-border/40 px-3 py-1.5 text-sm text-cream/80 hover:border-gold"><Plus className="h-4 w-4" />{ar ? "بند" : "Line"}</button>
        <button disabled={busy || totals.gross <= 0 || !validation.summary.ok} onClick={submit} className="rounded bg-gold px-6 py-2 text-navy-deep font-semibold disabled:opacity-50">{busy ? "…" : (ar ? "ترحيل المستند" : "Post Document")}</button>
      </div>

      <h2 className="font-display text-lg text-cream mb-2">{ar ? "آخر الفواتير" : "Recent Documents"}</h2>
      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">Doc#</th><th className="px-3 py-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end">{ar ? "الإجمالي" : "Gross"}</th></tr></thead>
          <tbody>{recent.length === 0 ? <tr><td colSpan={3} className="px-3 py-4 text-center text-cream/50">—</td></tr> : recent.map((r) => (
            <tr key={r.id} className="border-t border-border/30"><td className="px-3 py-2 font-mono text-gold">{r.doc_number}</td><td className="px-3 py-2 text-cream/80">{r.invoice_date}</td><td className="px-3 py-2 text-end text-cream">{Number(r.gross_amount).toFixed(2)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
