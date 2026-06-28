import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Target, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/budgets")({
  head: () => ({ meta: [{ title: "الموازنات — BMK" }] }),
  component: BudgetsPage,
});

type Row = { id: string; fiscal_year: number; account: string; category: string | null; planned: number; actual: number; notes: string | null };

function BudgetsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ fiscal_year: String(new Date().getFullYear()), account: "", category: "", planned: "", actual: "0" });

  async function load() {
    const { data } = await supabase.from("budgets").select("*").order("fiscal_year", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("budgets").insert({
      user_id: u.user.id, fiscal_year: Number(form.fiscal_year), account: form.account,
      category: form.category || null, planned: Number(form.planned) || 0, actual: Number(form.actual) || 0,
    });
    if (error) return toast.error(error.message);
    setForm({ fiscal_year: String(new Date().getFullYear()), account: "", category: "", planned: "", actual: "0" });
    load();
  }
  async function del(id: string) { await supabase.from("budgets").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Target className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الموازنات والتنبؤ" : "Budgeting & FP&A"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required type="number" placeholder={ar ? "السنة" : "Year"} value={form.fiscal_year} onChange={(e) => setForm({ ...form, fiscal_year: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الحساب" : "Account"} value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "فئة" : "Category"} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required type="number" step="0.01" placeholder={ar ? "المخطط" : "Planned"} value={form.planned} onChange={(e) => setForm({ ...form, planned: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "الفعلي" : "Actual"} value={form.actual} onChange={(e) => setForm({ ...form, actual: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "السنة" : "Year"}</th>
              <th className="p-2 text-start">{ar ? "الحساب" : "Account"}</th>
              <th className="p-2 text-end">{ar ? "المخطط" : "Planned"}</th>
              <th className="p-2 text-end">{ar ? "الفعلي" : "Actual"}</th>
              <th className="p-2 text-end">{ar ? "الانحراف" : "Variance"}</th>
              <th className="p-2 text-end">%</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const v = Number(r.actual) - Number(r.planned);
              const pct = Number(r.planned) ? (v / Number(r.planned)) * 100 : 0;
              return (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2">{r.fiscal_year}</td>
                  <td className="p-2">{r.account} {r.category && <span className="text-xs text-cream/50">• {r.category}</span>}</td>
                  <td className="p-2 text-end">{Number(r.planned).toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.actual).toLocaleString()}</td>
                  <td className={`p-2 text-end font-semibold ${v >= 0 ? "text-emerald-400" : "text-red-400"}`}>{v.toLocaleString()}</td>
                  <td className={`p-2 text-end ${pct >= 0 ? "text-emerald-400" : "text-red-400"}`}>{pct.toFixed(1)}%</td>
                  <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-cream/50">{ar ? "لا موازنات" : "No budgets"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
