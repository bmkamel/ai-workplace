import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Leaf, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/esg")({
  head: () => ({ meta: [{ title: "الاستدامة ESG — BMK" }] }),
  component: EsgPage,
});

type Row = { id: string; period: string; category: string; metric: string; value: number; unit: string | null; notes: string | null };

function EsgPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ period: String(new Date().getFullYear()), category: "Environment", metric: "", value: "", unit: "" });

  async function load() {
    const { data } = await supabase.from("esg_metrics").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("esg_metrics").insert({
      user_id: u.user.id, period: form.period, category: form.category,
      metric: form.metric, value: Number(form.value) || 0, unit: form.unit || null,
    });
    if (error) return toast.error(error.message);
    setForm({ period: String(new Date().getFullYear()), category: "Environment", metric: "", value: "", unit: "" });
    load();
  }
  async function del(id: string) { await supabase.from("esg_metrics").delete().eq("id", id); load(); }

  const groups = ["Environment", "Social", "Governance"];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Leaf className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "تقارير الاستدامة ESG" : "ESG & Sustainability"}</h1>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-4 text-sm">
        {groups.map((g) => {
          const count = rows.filter((r) => r.category === g).length;
          return (
            <div key={g} className="rounded-lg border border-border/40 p-3">
              <div className="text-cream/50">{g}</div>
              <div className="text-cream font-bold text-xl">{count} {ar ? "مؤشر" : "metrics"}</div>
            </div>
          );
        })}
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الفترة" : "Period"} value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          {groups.map((g) => <option key={g}>{g}</option>)}
        </select>
        <input required placeholder={ar ? "المؤشر" : "Metric"} value={form.metric} onChange={(e) => setForm({ ...form, metric: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required type="number" step="0.0001" placeholder={ar ? "القيمة" : "Value"} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "الوحدة" : "Unit"} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الفترة" : "Period"}</th>
              <th className="p-2 text-start">{ar ? "الفئة" : "Category"}</th>
              <th className="p-2 text-start">{ar ? "المؤشر" : "Metric"}</th>
              <th className="p-2 text-end">{ar ? "القيمة" : "Value"}</th>
              <th className="p-2 text-start">{ar ? "الوحدة" : "Unit"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.period}</td>
                <td className="p-2">{r.category}</td>
                <td className="p-2">{r.metric}</td>
                <td className="p-2 text-end">{Number(r.value).toLocaleString()}</td>
                <td className="p-2">{r.unit ?? "—"}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا بيانات" : "No metrics"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
