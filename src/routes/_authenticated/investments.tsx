import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { TrendingUp, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/investments")({
  head: () => ({ meta: [{ title: "الاستثمارات — BMK" }] }),
  component: InvestmentsPage,
});

type Row = { id: string; instrument: string; asset_class: string; amount_invested: number; current_value: number; expected_return: number; purchase_date: string; maturity_date: string | null; currency: string; status: string };

function InvestmentsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ instrument: "", asset_class: "equity", amount_invested: "", current_value: "", expected_return: "", purchase_date: new Date().toISOString().slice(0, 10), maturity_date: "" });

  async function load() {
    const { data } = await supabase.from("investments").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const amt = Number(form.amount_invested) || 0;
    const { error } = await supabase.from("investments").insert({
      user_id: u.user.id, instrument: form.instrument, asset_class: form.asset_class,
      amount_invested: amt, current_value: Number(form.current_value) || amt,
      expected_return: Number(form.expected_return) || 0,
      purchase_date: form.purchase_date, maturity_date: form.maturity_date || null,
    });
    if (error) return toast.error(error.message);
    setForm({ instrument: "", asset_class: "equity", amount_invested: "", current_value: "", expected_return: "", purchase_date: new Date().toISOString().slice(0, 10), maturity_date: "" });
    load();
  }
  async function del(id: string) { await supabase.from("investments").delete().eq("id", id); load(); }

  const totalInvested = rows.reduce((s, r) => s + Number(r.amount_invested), 0);
  const totalValue = rows.reduce((s, r) => s + Number(r.current_value), 0);
  const pnl = totalValue - totalInvested;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الاستثمارات" : "Investments"}</h1>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-4 text-sm">
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "المستثمر" : "Invested"}</div><div className="text-cream font-bold text-xl">{totalInvested.toLocaleString()}</div></div>
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "القيمة الحالية" : "Current Value"}</div><div className="text-cream font-bold text-xl">{totalValue.toLocaleString()}</div></div>
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "الربح/الخسارة" : "P&L"}</div><div className={`font-bold text-xl ${pnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>{pnl.toLocaleString()}</div></div>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الأداة" : "Instrument"} value={form.instrument} onChange={(e) => setForm({ ...form, instrument: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.asset_class} onChange={(e) => setForm({ ...form, asset_class: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="equity">{ar ? "أسهم" : "Equity"}</option>
          <option value="bond">{ar ? "سندات" : "Bond"}</option>
          <option value="sukuk">{ar ? "صكوك" : "Sukuk"}</option>
          <option value="fund">{ar ? "صندوق" : "Fund"}</option>
          <option value="real_estate">{ar ? "عقاري" : "Real Estate"}</option>
        </select>
        <input required type="number" step="0.01" placeholder={ar ? "المبلغ" : "Amount"} value={form.amount_invested} onChange={(e) => setForm({ ...form, amount_invested: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "القيمة الحالية" : "Current"} value={form.current_value} onChange={(e) => setForm({ ...form, current_value: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "العائد %" : "Return %"} value={form.expected_return} onChange={(e) => setForm({ ...form, expected_return: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" value={form.purchase_date} onChange={(e) => setForm({ ...form, purchase_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" placeholder={ar ? "الاستحقاق" : "Maturity"} value={form.maturity_date} onChange={(e) => setForm({ ...form, maturity_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الأداة" : "Instrument"}</th>
              <th className="p-2 text-start">{ar ? "الفئة" : "Class"}</th>
              <th className="p-2 text-end">{ar ? "المستثمر" : "Invested"}</th>
              <th className="p-2 text-end">{ar ? "القيمة" : "Value"}</th>
              <th className="p-2 text-end">{ar ? "ربح/خسارة" : "P&L"}</th>
              <th className="p-2 text-end">{ar ? "العائد" : "Return"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const p = Number(r.current_value) - Number(r.amount_invested);
              return (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2">{r.instrument}</td>
                  <td className="p-2 capitalize">{r.asset_class}</td>
                  <td className="p-2 text-end">{Number(r.amount_invested).toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.current_value).toLocaleString()}</td>
                  <td className={`p-2 text-end font-semibold ${p >= 0 ? "text-emerald-400" : "text-red-400"}`}>{p.toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.expected_return).toFixed(2)}%</td>
                  <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-cream/50">{ar ? "لا استثمارات" : "No investments"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
