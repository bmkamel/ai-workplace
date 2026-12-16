import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postCustomerInvoice } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { SapObjectHeader, SapPanel, SapField, sapInput, sapSelect, SapBtn, SapStatusStrip } from "@/components/sap/SapUi";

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

  if (customers.length === 0 || accounts.length === 0) return (
    <>
      <SapObjectHeader tcode="FB70" title={ar ? "فاتورة عميل" : "Customer Invoice"} backTo="/erp-sap" ar={ar} />
      <div className="max-w-3xl mx-auto px-4 py-6">
        <SapStatusStrip tone="warning">
          {ar ? "تحتاج عميل + حساب إيراد." : "Need a customer + revenue account."}
          <Link to="/erp-sap/customers" className="ms-2 text-[#0a6ed1] underline">XD01</Link>
          <Link to="/erp" className="ms-2 text-[#0a6ed1] underline">COA</Link>
        </SapStatusStrip>
      </div>
    </>
  );

  const net = parseFloat(f.net_amount) || 0;
  const tax = net * ((parseFloat(f.tax_rate) || 0) / 100);
  return (
    <>
      <SapObjectHeader
        tcode="FB70"
        title={ar ? "إدخال فاتورة عميل" : "Enter Customer Invoice"}
        subtitle={ar ? "مدين الذمم المدينة (1100)، دائن الإيرادات، دائن ضريبة المخرجات (2050)" : "Dr AR (1100), Cr Revenue, Cr Output VAT (2050)"}
        backTo="/erp-sap"
        ar={ar}
        actions={<SapBtn variant="emphasized" aria-label={ar ? "ترحيل فاتورة العميل" : "Post customer invoice"} disabled={busy || net <= 0} onClick={submit}><Save className="h-4 w-4" aria-hidden="true" /><span>{busy ? (ar ? "جارٍ الترحيل…" : "Posting…") : (ar ? "ترحيل" : "Post")}</span></SapBtn>}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
        <SapPanel title={ar ? "بيانات الفاتورة" : "Invoice Data"}>
          <div className="grid md:grid-cols-2 gap-x-8">
            <SapField label={ar ? "العميل" : "Customer"} required>
              <select className={sapSelect} value={f.customer_id} onChange={(e) => setF({ ...f, customer_id: e.target.value })}>
                <option value="">—</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
              </select>
            </SapField>
            <SapField label={ar ? "حساب الإيراد" : "Revenue G/L"} required>
              <select className={sapSelect} value={f.revenue_account_id} onChange={(e) => setF({ ...f, revenue_account_id: e.target.value })}>
                <option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}
              </select>
            </SapField>
            <SapField label={ar ? "تاريخ الفاتورة" : "Invoice Date"} required>
              <input type="date" className={sapInput} value={f.invoice_date} onChange={(e) => setF({ ...f, invoice_date: e.target.value })} />
            </SapField>
            <SapField label={ar ? "تاريخ الترحيل" : "Posting Date"} required>
              <input type="date" className={sapInput} value={f.posting_date} onChange={(e) => setF({ ...f, posting_date: e.target.value })} />
            </SapField>
            <SapField label={ar ? "صافي المبلغ" : "Net Amount"} required>
              <input type="number" step="0.01" className={`${sapInput} text-end`} value={f.net_amount} onChange={(e) => setF({ ...f, net_amount: e.target.value })} />
            </SapField>
            <SapField label={ar ? "ضريبة %" : "Tax %"}>
              <input type="number" step="0.1" className={`${sapInput} text-end`} value={f.tax_rate} onChange={(e) => setF({ ...f, tax_rate: e.target.value })} />
            </SapField>
            <div className="md:col-span-2">
              <SapField label={ar ? "بيان" : "Text"}>
                <input className={sapInput} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
              </SapField>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#e5e5e5] flex justify-between text-[13px]">
            <div className="text-[#6a6d70]">
              {ar ? "الضريبة" : "Tax"}: <span className="text-[#32363a] tabular-nums">{tax.toFixed(2)}</span>
            </div>
            <div className="text-[16px] font-semibold text-[#0a6ed1] tabular-nums">
              {ar ? "الإجمالي:" : "Gross:"} {(net + tax).toFixed(2)}
            </div>
          </div>
        </SapPanel>
      </div>
    </>
  );
}
