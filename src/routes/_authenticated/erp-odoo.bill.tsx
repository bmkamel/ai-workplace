import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postOdooInvoice } from "@/lib/erp-multi.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/erp-odoo/bill")({
  component: OdooBillPage,
});

type Account = { id: string; code: string; name_en: string; name_ar: string; type: string };

function OdooBillPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const post = useServerFn(postOdooInvoice);
  const [moveType, setMoveType] = useState<"in_invoice" | "out_invoice">("in_invoice");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [partner, setPartner] = useState("");
  const [company, setCompany] = useState("My Company");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [acct, setAcct] = useState("");
  const [amount, setAmount] = useState("0");
  const [tax, setTax] = useState("0");
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<Array<{ id: string; doc_number: string; partner_name: string; amount: number; invoice_date: string; move_type: string }>>([]);

  useEffect(() => { (async () => {
    const types = (moveType === "in_invoice" ? ["expense", "asset"] : ["revenue"]) as Array<"asset" | "equity" | "expense" | "liability" | "revenue">;
    const [{ data: a }, { data: r }] = await Promise.all([
      supabase.from("erp_accounts").select("id,code,name_en,name_ar,type").in("type", types).order("code"),
      supabase.from("erp_odoo_invoices").select("id,doc_number,partner_name,amount,invoice_date,move_type").order("created_at", { ascending: false }).limit(10),
    ]);
    setAccounts((a ?? []) as Account[]); setRecent((r ?? []) as typeof recent);
  })(); }, [moveType]);

  async function submit() {
    if (!partner || !acct) return toast.error(ar ? "بيانات ناقصة" : "Missing fields");
    setBusy(true);
    try {
      const r = await post({ data: {
        move_type: moveType, partner_name: partner, company_name: company, invoice_date: date,
        account_id: acct, amount: parseFloat(amount), tax: parseFloat(tax) || 0,
        description: desc || undefined,
      } });
      toast.success(`${ar ? "تم الترحيل" : "Posted"} ${r.doc_number}`);
      setPartner(""); setAmount("0"); setTax("0"); setDesc("");
      const { data: rr } = await supabase.from("erp_odoo_invoices").select("id,doc_number,partner_name,amount,invoice_date,move_type").order("created_at", { ascending: false }).limit(10);
      setRecent((rr ?? []) as typeof recent);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/erp-odoo" className="text-cream/60 text-sm hover:text-violet-400">← {ar ? "رجوع" : "Back"}</Link>
      <div className="mb-4 mt-2">
        <span className="text-[10px] font-mono text-cream/40">ACCOUNTING › {moveType === "in_invoice" ? "VENDORS › BILLS" : "CUSTOMERS › INVOICES"}</span>
        <h1 className="font-display text-2xl text-cream">Odoo — {moveType === "in_invoice" ? (ar ? "فاتورة مورد" : "Vendor Bill") : (ar ? "فاتورة عميل" : "Customer Invoice")}</h1>
      </div>
      <div className="flex gap-2 mb-3">
        <button onClick={() => setMoveType("in_invoice")} className={`rounded px-3 py-1.5 text-sm ${moveType === "in_invoice" ? "bg-violet-500 text-navy-deep" : "border border-border/40 text-cream/70"}`}>Vendor Bill</button>
        <button onClick={() => setMoveType("out_invoice")} className={`rounded px-3 py-1.5 text-sm ${moveType === "out_invoice" ? "bg-violet-500 text-navy-deep" : "border border-border/40 text-cream/70"}`}>Customer Invoice</button>
      </div>

      <div className="rounded-xl border border-violet-500/30 bg-card/40 p-5 grid sm:grid-cols-2 gap-3">
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "الشريك" : "Partner"}</span>
          <input value={partner} onChange={(e) => setPartner(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "الشركة" : "Company"}</span>
          <input value={company} onChange={(e) => setCompany(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ الفاتورة" : "Invoice date"}</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "الحساب" : "Account"}</span>
          <select value={acct} onChange={(e) => setAcct(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "المبلغ" : "Amount"}</span>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "الضريبة" : "Tax"}</span>
          <input type="number" min="0" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{ar ? "الوصف" : "Label"}</span>
          <input value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
      </div>
      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-cream/70">Total: <span className="text-violet-400 font-semibold">{(parseFloat(amount || "0") + parseFloat(tax || "0")).toFixed(2)}</span></div>
        <button disabled={busy} onClick={() => void submit()} className="rounded bg-violet-500 px-6 py-2 text-navy-deep font-semibold disabled:opacity-50">{busy ? (ar ? "جارٍ الترحيل…" : "Posting…") : (ar ? "تأكيد" : "Confirm")}</button>
      </div>

      <h2 className="font-display text-lg text-cream mt-8 mb-2">{ar ? "الأخيرة" : "Recent"}</h2>
      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">Number</th><th className="px-3 py-2 text-start">Type</th><th className="px-3 py-2 text-start">{ar ? "الشريك" : "Partner"}</th><th className="px-3 py-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end">{ar ? "المبلغ" : "Amount"}</th></tr></thead>
          <tbody>{recent.length === 0 ? <tr><td colSpan={5} className="px-3 py-4 text-center text-cream/50">—</td></tr> : recent.map((r) => (
            <tr key={r.id} className="border-t border-border/30"><td className="px-3 py-2 font-mono text-violet-400">{r.doc_number}</td><td className="px-3 py-2 text-cream/60">{r.move_type}</td><td className="px-3 py-2 text-cream/80">{r.partner_name}</td><td className="px-3 py-2 text-cream/60">{r.invoice_date}</td><td className="px-3 py-2 text-end text-cream">{Number(r.amount).toFixed(2)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
