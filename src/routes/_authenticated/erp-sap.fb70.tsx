import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postCustomerInvoice } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/erp-sap/fb70")({
  component: Fb70Page,
});

type Customer = { id: string; code: string; name: string };
type Account = { id: string; code: string; name_en: string; name_ar: string };

function Fb70Page() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [f, setF] = useState({
    customer_id: "", invoice_date: new Date().toISOString().slice(0, 10),
    posting_date: new Date().toISOString().slice(0, 10), revenue_account_id: "",
    net_amount: "0", tax_rate: "5", description: "",
  });
  const [busy, setBusy] = useState(false);
  const post = useServerFn(postCustomerInvoice);

  useEffect(() => { (async () => {
    const [{ data: c }, { data: a }] = await Promise.all([
      supabase.from("erp_customers").select("id,code,name").order("name"),
      supabase.from("erp_accounts").select("id,code,name_en,name_ar").eq("type", "revenue").order("code"),
    ]);
    setCustomers((c ?? []) as Customer[]); setAccounts((a ?? []) as Account[]);
  })(); }, []);

  async function submit() {
    if (!f.customer_id || !f.revenue_account_id) return toast.error(ar ? "اختر العميل والحساب" : "Select customer & account");
    setBusy(true);
    try {
      const r = await post({ data: {
        customer_id: f.customer_id, invoice_date: f.invoice_date, posting_date: f.posting_date,
        revenue_account_id: f.revenue_account_id, net_amount: parseFloat(f.net_amount),
        tax_rate: parseFloat(f.tax_rate) || 0, description: f.description || undefined,
      } });
      toast.success(`${ar ? "تم الترحيل" : "Posted"} ${r.doc_number}`);
      setF({ ...f, net_amount: "0", description: "" });
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  if (customers.length === 0 || accounts.length === 0) return <div className="max-w-3xl mx-auto px-4 py-12 text-center text-cream/70">
    <p className="mb-4">{ar ? "تحتاج عميل + حساب إيراد. أنشئ عميلاً في XD01 وشجرة الحسابات من ERP." : "Need a customer + revenue account. Create one in XD01 and seed COA in /erp."}</p>
    <div className="flex gap-2 justify-center">
      <Link to="/erp-sap/customers" className="rounded bg-gold px-4 py-2 text-navy-deep font-semibold">XD01</Link>
      <Link to="/erp" className="rounded border border-gold/40 text-gold px-4 py-2">COA</Link>
    </div>
  </div>;

  const net = parseFloat(f.net_amount) || 0; const tax = net * ((parseFloat(f.tax_rate) || 0) / 100);
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">FB70 — {ar ? "فاتورة عميل" : "Customer Invoice"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "مدين الذمم المدينة، دائن الإيرادات، دائن ضريبة المخرجات." : "Dr AR, Cr Revenue, Cr Output VAT."}</p>

      <div className="rounded-xl border border-gold/30 bg-card/40 p-5 grid sm:grid-cols-2 gap-3">
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{ar ? "العميل" : "Customer"}</span>
          <select value={f.customer_id} onChange={(e) => setF({ ...f, customer_id: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ فاتورة" : "Invoice Date"}</span>
          <input type="date" value={f.invoice_date} onChange={(e) => setF({ ...f, invoice_date: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ ترحيل" : "Posting Date"}</span>
          <input type="date" value={f.posting_date} onChange={(e) => setF({ ...f, posting_date: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{ar ? "حساب الإيراد" : "Revenue Account"}</span>
          <select value={f.revenue_account_id} onChange={(e) => setF({ ...f, revenue_account_id: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "صافي المبلغ" : "Net Amount"}</span>
          <input type="number" min="0" step="0.01" value={f.net_amount} onChange={(e) => setF({ ...f, net_amount: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "ضريبة %" : "Tax %"}</span>
          <input type="number" min="0" step="0.1" value={f.tax_rate} onChange={(e) => setF({ ...f, tax_rate: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{ar ? "بيان" : "Description"}</span>
          <input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <div className="sm:col-span-2 flex items-center justify-between border-t border-border/40 pt-4">
          <div className="text-sm text-cream/70">{ar ? "الضريبة" : "Tax"}: <span className="text-cream">{tax.toFixed(2)}</span> · {ar ? "الإجمالي" : "Gross"}: <span className="text-gold font-semibold">{(net + tax).toFixed(2)}</span></div>
          <button disabled={busy || net <= 0} onClick={submit} className="rounded bg-gold px-6 py-2 text-navy-deep font-semibold disabled:opacity-50">{busy ? "…" : (ar ? "ترحيل" : "Post")}</button>
        </div>
      </div>
    </div>
  );
}
