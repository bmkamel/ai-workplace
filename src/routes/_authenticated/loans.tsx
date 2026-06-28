import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Banknote, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/loans")({
  head: () => ({ meta: [{ title: "القروض — BMK" }] }),
  component: LoansPage,
});

type Row = { id: string; lender: string; loan_type: string; principal: number; interest_rate: number; term_months: number; start_date: string; outstanding: number; currency: string; status: string };

function LoansPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ lender: "", loan_type: "term", principal: "", interest_rate: "", term_months: "12", start_date: new Date().toISOString().slice(0, 10) });

  async function load() {
    const { data } = await supabase.from("loans").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const principal = Number(form.principal) || 0;
    const { error } = await supabase.from("loans").insert({
      user_id: u.user.id, lender: form.lender, loan_type: form.loan_type,
      principal, outstanding: principal,
      interest_rate: Number(form.interest_rate) || 0,
      term_months: Number(form.term_months) || 12,
      start_date: form.start_date,
    });
    if (error) return toast.error(error.message);
    setForm({ lender: "", loan_type: "term", principal: "", interest_rate: "", term_months: "12", start_date: new Date().toISOString().slice(0, 10) });
    load();
  }
  async function del(id: string) { await supabase.from("loans").delete().eq("id", id); load(); }

  const totalPrincipal = rows.reduce((s, r) => s + Number(r.principal), 0);
  const totalOutstanding = rows.reduce((s, r) => s + Number(r.outstanding), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Banknote className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "القروض والتمويل" : "Loans & Financing"}</h1>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-4 text-sm">
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "إجمالي القروض" : "Total Principal"}</div><div className="text-cream font-bold text-xl">{totalPrincipal.toLocaleString()}</div></div>
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "الرصيد القائم" : "Outstanding"}</div><div className="text-cream font-bold text-xl">{totalOutstanding.toLocaleString()}</div></div>
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "العدد" : "Count"}</div><div className="text-cream font-bold text-xl">{rows.length}</div></div>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الجهة المقرضة" : "Lender"} value={form.lender} onChange={(e) => setForm({ ...form, lender: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.loan_type} onChange={(e) => setForm({ ...form, loan_type: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="term">{ar ? "لأجل" : "Term"}</option>
          <option value="revolving">{ar ? "متجدد" : "Revolving"}</option>
          <option value="mortgage">{ar ? "عقاري" : "Mortgage"}</option>
        </select>
        <input required type="number" step="0.01" placeholder={ar ? "المبلغ" : "Principal"} value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "الفائدة %" : "Rate %"} value={form.interest_rate} onChange={(e) => setForm({ ...form, interest_rate: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "الأشهر" : "Months"} value={form.term_months} onChange={(e) => setForm({ ...form, term_months: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة قرض" : "Add Loan"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الجهة" : "Lender"}</th>
              <th className="p-2 text-start">{ar ? "النوع" : "Type"}</th>
              <th className="p-2 text-end">{ar ? "المبلغ" : "Principal"}</th>
              <th className="p-2 text-end">{ar ? "القائم" : "Outstanding"}</th>
              <th className="p-2 text-end">{ar ? "الفائدة" : "Rate"}</th>
              <th className="p-2 text-end">{ar ? "الأشهر" : "Months"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.lender}</td>
                <td className="p-2 capitalize">{r.loan_type}</td>
                <td className="p-2 text-end">{Number(r.principal).toLocaleString()}</td>
                <td className="p-2 text-end">{Number(r.outstanding).toLocaleString()}</td>
                <td className="p-2 text-end">{Number(r.interest_rate).toFixed(2)}%</td>
                <td className="p-2 text-end">{r.term_months}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-cream/50">{ar ? "لا قروض" : "No loans"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
