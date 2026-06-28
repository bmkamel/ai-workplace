import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Briefcase, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/projects")({
  head: () => ({ meta: [{ title: "محاسبة المشاريع — BMK" }] }),
  component: ProjectsPage,
});

type Row = {
  id: string; code: string; name: string; client: string | null; status: string;
  start_date: string | null; end_date: string | null;
  budget_amount: number; actual_cost: number; actual_revenue: number; currency: string;
};

function ProjectsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ code: "", name: "", client: "", budget_amount: "", start_date: "", end_date: "" });

  async function load() {
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("projects").insert({
      user_id: u.user.id, code: form.code, name: form.name,
      client: form.client || null,
      budget_amount: Number(form.budget_amount) || 0,
      start_date: form.start_date || null, end_date: form.end_date || null,
    });
    if (error) return toast.error(error.message);
    setForm({ code: "", name: "", client: "", budget_amount: "", start_date: "", end_date: "" });
    load();
  }
  async function del(id: string) { await supabase.from("projects").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Briefcase className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محاسبة المشاريع" : "Project Accounting"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الرمز" : "Code"} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "اسم المشروع" : "Project Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "العميل" : "Client"} value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "الميزانية" : "Budget"} value={form.budget_amount} onChange={(e) => setForm({ ...form, budget_amount: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الرمز" : "Code"}</th>
              <th className="p-2 text-start">{ar ? "المشروع" : "Project"}</th>
              <th className="p-2 text-start">{ar ? "العميل" : "Client"}</th>
              <th className="p-2 text-end">{ar ? "الميزانية" : "Budget"}</th>
              <th className="p-2 text-end">{ar ? "التكلفة" : "Cost"}</th>
              <th className="p-2 text-end">{ar ? "الإيراد" : "Revenue"}</th>
              <th className="p-2 text-end">{ar ? "الربح" : "Profit"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const profit = Number(r.actual_revenue) - Number(r.actual_cost);
              return (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2 font-mono">{r.code}</td>
                  <td className="p-2">{r.name}</td>
                  <td className="p-2">{r.client ?? "—"}</td>
                  <td className="p-2 text-end">{Number(r.budget_amount).toLocaleString()}</td>
                  <td className="p-2 text-end text-red-400">{Number(r.actual_cost).toLocaleString()}</td>
                  <td className="p-2 text-end text-emerald-400">{Number(r.actual_revenue).toLocaleString()}</td>
                  <td className={`p-2 text-end font-semibold ${profit >= 0 ? "text-emerald-400" : "text-red-400"}`}>{profit.toLocaleString()}</td>
                  <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-cream/50">{ar ? "لا مشاريع" : "No projects"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
