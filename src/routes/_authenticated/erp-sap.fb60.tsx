import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postVendorInvoice } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Plus, Trash2, ShieldCheck, AlertTriangle, Save } from "lucide-react";
import { validateEntry, summarize } from "@/lib/standards-validator";
import { vendorInvoiceJournal } from "@/lib/erp-vat";
import { SapObjectHeader, SapPanel, SapField, sapInput, sapSelect, SapBtn, SapStatusStrip } from "@/components/sap/SapUi";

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
    const acctMap = new Map(accounts.map((a) => [a.id, a]));
    const { net, tax, gross } = vendorInvoiceJournal(lines.map((l) => ({
      account_code: acctMap.get(l.gl_account_id)?.code,
      amount: parseFloat(l.amount) || 0,
      tax_rate: parseFloat(l.tax_rate) || 0,
    })));
    return { net, tax, gross };
  }, [lines, accounts]);

  const validation = useMemo(() => {
    const acctMap = new Map(accounts.map((a) => [a.id, a]));
    type JL = { account_code?: string; account_type?: "asset" | "liability" | "equity" | "revenue" | "expense"; debit?: number; credit?: number; description?: string };
    // Preview journal includes the auto Input VAT debit, so rent 1000 + 5%
    // balances: Dr expense 1000 + Dr Input VAT 50 = Cr vendor 1050.
    const preview = vendorInvoiceJournal(lines.filter((l) => l.gl_account_id).map((l) => ({
      account_code: acctMap.get(l.gl_account_id)?.code,
      amount: parseFloat(l.amount) || 0,
      tax_rate: parseFloat(l.tax_rate) || 0,
    })));
    const jLines: JL[] = preview.journal.map((l) => ({
      account_code: l.account_code,
      account_type: l.account_code === "2010" ? "liability" : "asset",
      debit: l.debit, credit: l.credit,
    }));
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

  if (vendors.length === 0 || accounts.length === 0) return (
    <>
      <SapObjectHeader tcode="FB60" title={ar ? "إدخال فاتورة مورد" : "Enter Vendor Invoice"} backTo="/erp-sap" ar={ar} />
      <div className="max-w-3xl mx-auto px-4 py-6">
        <SapStatusStrip tone="warning">
          {ar ? "تحتاج مورد + شجرة حسابات." : "You need a vendor + chart of accounts."}
          <Link to="/erp-sap/vendors" className="ms-2 text-[#0a6ed1] underline">XK01</Link>
          <Link to="/erp" className="ms-2 text-[#0a6ed1] underline">COA</Link>
        </SapStatusStrip>
      </div>
    </>
  );

  return (
    <>
      <SapObjectHeader
        tcode="FB60"
        title={ar ? "إدخال فاتورة مورد" : "Enter Vendor Invoice"}
        subtitle={ar ? "ينشئ تلقائياً: مدين مصروف/أصل، مدين ض. المدخلات، دائن الدائنون" : "Auto-posts: Dr Expense/Asset, Dr Input VAT, Cr Accounts Payable"}
        backTo="/erp-sap"
        ar={ar}
        actions={
          <SapBtn variant="emphasized" aria-label={ar ? "ترحيل المستند" : "Post document"} disabled={busy || totals.gross <= 0 || !validation.summary.ok} onClick={submit}>
            <Save className="h-4 w-4" />{busy ? "…" : (ar ? "ترحيل المستند" : "Post")}
          </SapBtn>
        }
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        <SapPanel title={ar ? "بيانات الأساس" : "Basic Data"}>
          <div className="grid md:grid-cols-2 gap-x-8">
            <SapField label={ar ? "المورد" : "Vendor"} required>
              <select className={sapSelect} value={vendor_id} onChange={(e) => setVendor(e.target.value)}>
                <option value="">—</option>{vendors.map((v) => <option key={v.id} value={v.id}>{v.code} · {v.name}</option>)}
              </select>
            </SapField>
            <SapField label={ar ? "المرجع" : "Reference"}>
              <input className={sapInput} value={reference} onChange={(e) => setRef(e.target.value)} placeholder="INV-2026-001" />
            </SapField>
            <SapField label={ar ? "تاريخ الفاتورة" : "Invoice Date"} required>
              <input type="date" className={sapInput} value={invoice_date} onChange={(e) => setInvDate(e.target.value)} />
            </SapField>
            <SapField label={ar ? "تاريخ الترحيل" : "Posting Date"} required>
              <input type="date" className={sapInput} value={posting_date} onChange={(e) => setPostDate(e.target.value)} />
            </SapField>
          </div>
        </SapPanel>

        <SapPanel title={ar ? "بنود القيد" : "Line Items"}>
          <div className="overflow-x-auto -mx-4">
            <table className="w-full text-[13px]">
              <thead><tr className="bg-[#f5f6f7] text-[#6a6d70]">
                <th className="px-2 py-2 text-start w-10 font-semibold">#</th>
                <th className="px-2 py-2 text-start font-semibold">{ar ? "حساب G/L" : "G/L Account"}</th>
                <th className="px-2 py-2 text-start font-semibold">{ar ? "بيان" : "Text"}</th>
                <th className="px-2 py-2 text-end font-semibold">{ar ? "المبلغ" : "Amount"}</th>
                <th className="px-2 py-2 text-end font-semibold">{ar ? "ض %" : "Tax %"}</th>
                <th className="px-2 py-2 text-start font-semibold">{ar ? "مركز تكلفة" : "Cost Ctr"}</th>
                <th className="w-8"></th>
              </tr></thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i} className="border-t border-[#e5e5e5]">
                    <td className="px-2 py-1 text-[#6a6d70] font-mono">{String(i + 1).padStart(3, "0")}</td>
                    <td className="px-2 py-1"><select className={sapSelect} value={l.gl_account_id} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, gl_account_id: e.target.value } : x))}><option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}</select></td>
                    <td className="px-2 py-1"><input className={sapInput} value={l.description} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, description: e.target.value } : x))} /></td>
                    <td className="px-2 py-1"><input type="number" step="0.01" className={`${sapInput} text-end w-28`} value={l.amount} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, amount: e.target.value } : x))} /></td>
                    <td className="px-2 py-1"><input type="number" step="0.1" className={`${sapInput} text-end w-16`} value={l.tax_rate} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, tax_rate: e.target.value } : x))} /></td>
                    <td className="px-2 py-1"><input className={`${sapInput} w-24`} value={l.cost_center} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, cost_center: e.target.value } : x))} /></td>
                    <td className="px-2"><button aria-label={ar ? "حذف البند" : "Delete line"} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="text-[#89919a] hover:text-[#bb0000]"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#e5e5e5] bg-[#f5f6f7]"><td colSpan={3} className="px-2 py-1.5 text-end text-[#6a6d70]">{ar ? "صافي" : "Net"}</td><td className="px-2 py-1.5 text-end tabular-nums">{totals.net.toFixed(2)}</td><td colSpan={3}></td></tr>
                <tr className="bg-[#f5f6f7]"><td colSpan={3} className="px-2 py-1.5 text-end text-[#6a6d70]">{ar ? "ضريبة" : "Tax"}</td><td className="px-2 py-1.5 text-end tabular-nums">{totals.tax.toFixed(2)}</td><td colSpan={3}></td></tr>
                <tr className="border-t-2 border-[#354a5f] bg-[#f5f6f7]"><td colSpan={3} className="px-2 py-2 text-end font-semibold">{ar ? "الإجمالي" : "Gross"}</td><td className="px-2 py-2 text-end font-semibold text-[#0a6ed1] tabular-nums">{totals.gross.toFixed(2)}</td><td colSpan={3}></td></tr>
              </tfoot>
            </table>
          </div>
          <div className="pt-3 border-t border-[#e5e5e5]">
            <SapBtn aria-label={ar ? "إضافة بند" : "Add line"} onClick={() => setLines((ls) => [...ls, { gl_account_id: "", description: "", amount: "0", tax_rate: "0", cost_center: "" }])}>
              <Plus className="h-4 w-4" />{ar ? "إضافة بند" : "Add Line"}
            </SapBtn>
          </div>
        </SapPanel>

        {validation.findings.length > 0 && (
          <SapStatusStrip tone={validation.summary.ok ? "success" : "error"}>
            <div className="flex items-center gap-2 mb-1 font-semibold">
              {validation.summary.ok ? <ShieldCheck className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              {ar ? "محرك التحقق (IFRS/IPSAS)" : "Standards Validation (IFRS/IPSAS)"} · {validation.summary.errors} {ar ? "خطأ" : "errors"} · {validation.summary.warnings} {ar ? "تحذير" : "warnings"}
            </div>
            <ul className="space-y-0.5 text-[12px]">
              {validation.findings.map((f, i) => (
                <li key={i}><span className="font-mono">[{f.standard}]</span> {ar ? f.message_ar : f.message_en}</li>
              ))}
            </ul>
          </SapStatusStrip>
        )}

        <SapPanel title={ar ? "آخر المستندات" : "Recent Documents"}>
          <div className="overflow-x-auto -mx-4 -my-4">
            <table className="w-full text-[13px]">
              <thead><tr className="bg-[#f5f6f7] text-[#6a6d70]"><th className="px-3 py-2 text-start font-semibold">Doc#</th><th className="px-3 py-2 text-start font-semibold">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end font-semibold">{ar ? "الإجمالي" : "Gross"}</th></tr></thead>
              <tbody>{recent.length === 0 ? <tr><td colSpan={3} className="px-3 py-6 text-center text-[#6a6d70]">{ar ? "لا توجد بيانات" : "No data"}</td></tr> : recent.map((r) => (
                <tr key={r.id} className="border-t border-[#e5e5e5] hover:bg-[#f5faff]"><td className="px-3 py-2 font-mono text-[#0a6ed1]">{r.doc_number}</td><td className="px-3 py-2">{r.invoice_date}</td><td className="px-3 py-2 text-end tabular-nums">{Number(r.gross_amount).toFixed(2)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </SapPanel>
      </div>
    </>
  );
}
