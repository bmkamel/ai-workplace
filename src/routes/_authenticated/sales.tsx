import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Receipt, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sales")({
  head: () => ({ meta: [{ title: "المبيعات — BMK" }] }),
  component: SalesPage,
});

type Row = { id: string; invoice_no: string; customer: string; invoice_date: string; subtotal: number; tax: number; total: number; payment_method: string; status: string };

function SalesPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ invoice_no: "", customer: "", subtotal: "", tax_rate: "15", payment_method: "cash", status: "paid" });

  async function load() {
    const { data } = await supabase.from("sales_invoices").select("*").order("invoice_date", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const sub = Number(form.subtotal) || 0;
    const tax = sub * (Number(form.tax_rate) / 100);
    const { error } = await supabase.from("sales_invoices").insert({
      user_id: u.user.id, invoice_no: form.invoice_no, customer: form.customer,
      subtotal: sub, tax, total: sub + tax,
      payment_method: form.payment_method, status: form.status,
    });
    if (error) return toast.error(error.message);
    setForm({ invoice_no: "", customer: "", subtotal: "", tax_rate: "15", payment_method: "cash", status: "paid" });
    load();
  }
  async function del(id: string) { await supabase.from("sales_invoices").delete().eq("id", id); load(); }

  const totalSales = rows.reduce((s, r) => s + Number(r.total), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Receipt className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "المبيعات / POS" : "Sales / POS"}</h1>
      </div>

      <div className="mb-4 rounded-xl border border-gold/40 bg-gold/5 p-4">
        <div className="text-cream/70 text-sm">{ar ? "إجمالي المبيعات" : "Total Sales"}</div>
        <div className="font-display text-3xl text-gold">{totalSales.toLocaleString()}</div>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "رقم الفاتورة" : "Invoice No"} value={form.invoice_no} onChange={(e) => setForm({ ...form, invoice_no: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "العميل" : "Customer"} value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required type="number" step="0.01" placeholder={ar ? "الصافي" : "Subtotal"} value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "ضريبة %" : "Tax %"} value={form.tax_rate} onChange={(e) => setForm({ ...form, tax_rate: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="transfer">Transfer</option>
        </select>
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إصدار فاتورة" : "Issue Invoice"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">#</th>
              <th className="p-2 text-start">{ar ? "العميل" : "Customer"}</th>
              <th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th>
              <th className="p-2 text-end">{ar ? "الصافي" : "Subtotal"}</th>
              <th className="p-2 text-end">{ar ? "الضريبة" : "Tax"}</th>
              <th className="p-2 text-end">{ar ? "الإجمالي" : "Total"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.invoice_no}</td>
                <td className="p-2">{r.customer}</td>
                <td className="p-2 text-cream/70">{r.invoice_date}</td>
                <td className="p-2 text-end">{Number(r.subtotal).toLocaleString()}</td>
                <td className="p-2 text-end text-amber-400">{Number(r.tax).toLocaleString()}</td>
                <td className="p-2 text-end text-gold font-semibold">{Number(r.total).toLocaleString()}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-cream/50">{ar ? "لا فواتير" : "No invoices"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
