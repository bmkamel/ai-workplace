import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Receipt, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/tax")({
  head: () => ({ meta: [{ title: "محرك الضرائب — BMK" }] }),
  component: TaxPage,
});

type Row = {
  id: string; tax_type: string; period: string;
  taxable_amount: number; tax_rate: number; tax_due: number; status: string;
};

function TaxPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ tax_type: "vat", period: "", taxable_amount: "", tax_rate: "15" });

  async function load() {
    const { data } = await supabase.from("tax_returns").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const taxable = Number(form.taxable_amount) || 0;
    const rate = Number(form.tax_rate) || 0;
    const due = +(taxable * (rate / 100)).toFixed(2);
    const { error } = await supabase.from("tax_returns").insert({
      user_id: u.user.id, tax_type: form.tax_type, period: form.period,
      taxable_amount: taxable, tax_rate: rate, tax_due: due,
    });
    if (error) return toast.error(error.message);
    toast.success(ar ? "تم إنشاء الإقرار" : "Return created");
    setForm({ tax_type: "vat", period: "", taxable_amount: "", tax_rate: "15" });
    load();
  }

  async function setStatus(id: string, status: string) {
    await supabase.from("tax_returns").update({ status }).eq("id", id);
    load();
  }

  const totalDue = rows.reduce((s, r) => s + Number(r.tax_due || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Receipt className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محرك الضرائب" : "Tax Engine"}</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Stat label={ar ? "عدد الإقرارات" : "Returns"} value={rows.length} />
        <Stat label={ar ? "إجمالي الضريبة" : "Total tax due"} value={totalDue.toLocaleString()} />
        <Stat label={ar ? "مدفوعة" : "Paid"} value={rows.filter(r => r.status === "paid").length} />
      </div>

      <form onSubmit={submit} className="grid sm:grid-cols-5 gap-3 mb-8 rounded-xl border border-border/40 bg-card/40 p-4">
        <select value={form.tax_type} onChange={(e) => setForm({ ...form, tax_type: e.target.value })}
          className="rounded-md bg-background border border-border/60 px-3 py-2 text-sm text-cream">
          <option value="vat">VAT</option>
          <option value="corporate">{ar ? "ضريبة دخل" : "Corporate"}</option>
          <option value="withholding">{ar ? "خصم منبع" : "Withholding"}</option>
          <option value="payroll">{ar ? "رواتب" : "Payroll"}</option>
        </select>
        <input required placeholder={ar ? "الفترة (2026-Q1)" : "Period"} value={form.period}
          onChange={(e) => setForm({ ...form, period: e.target.value })}
          className="rounded-md bg-background border border-border/60 px-3 py-2 text-sm text-cream" />
        <input required type="number" step="0.01" placeholder={ar ? "المبلغ الخاضع" : "Taxable amount"}
          value={form.taxable_amount} onChange={(e) => setForm({ ...form, taxable_amount: e.target.value })}
          className="rounded-md bg-background border border-border/60 px-3 py-2 text-sm text-cream" />
        <input required type="number" step="0.01" placeholder={ar ? "النسبة %" : "Rate %"}
          value={form.tax_rate} onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
          className="rounded-md bg-background border border-border/60 px-3 py-2 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
          <Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}
        </button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="text-start p-3">{ar ? "النوع" : "Type"}</th>
              <th className="text-start p-3">{ar ? "الفترة" : "Period"}</th>
              <th className="text-end p-3">{ar ? "المبلغ" : "Amount"}</th>
              <th className="text-end p-3">{ar ? "النسبة" : "Rate"}</th>
              <th className="text-end p-3">{ar ? "المستحق" : "Due"}</th>
              <th className="text-start p-3">{ar ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا توجد إقرارات" : "No returns yet"}</td></tr>}
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-3 uppercase">{r.tax_type}</td>
                <td className="p-3">{r.period}</td>
                <td className="p-3 text-end">{Number(r.taxable_amount).toLocaleString()}</td>
                <td className="p-3 text-end">{r.tax_rate}%</td>
                <td className="p-3 text-end font-semibold text-gold">{Number(r.tax_due).toLocaleString()}</td>
                <td className="p-3">
                  <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}
                    className="rounded bg-background border border-border/60 px-2 py-1 text-xs text-cream">
                    <option value="draft">{ar ? "مسودة" : "Draft"}</option>
                    <option value="submitted">{ar ? "مقدّمة" : "Submitted"}</option>
                    <option value="paid">{ar ? "مدفوعة" : "Paid"}</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-gold/30 bg-gold/5 p-4">
      <div className="text-xs text-cream/60">{label}</div>
      <div className="font-display text-2xl text-gold mt-1">{value}</div>
    </div>
  );
}
