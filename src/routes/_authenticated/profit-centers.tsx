import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Building2, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profit-centers")({
  head: () => ({ meta: [{ title: "مراكز الربحية — BMK" }] }),
  component: ProfitCentersPage,
});

type PC = { id: string; code: string; name: string; manager_name: string | null; budget: number; is_active: boolean };

function ProfitCentersPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<PC[]>([]);
  const [form, setForm] = useState({ code: "", name: "", manager_name: "", budget: "" });

  async function load() {
    const { data } = await supabase.from("profit_centers").select("*").order("code");
    setRows((data ?? []) as PC[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("profit_centers").insert({
      user_id: u.user.id, code: form.code, name: form.name,
      manager_name: form.manager_name || null, budget: Number(form.budget) || 0,
    });
    if (error) return toast.error(error.message);
    setForm({ code: "", name: "", manager_name: "", budget: "" });
    load();
  }
  async function del(id: string) { await supabase.from("profit_centers").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Building2 className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مراكز الربحية" : "Profit Centers"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-5 gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
        <input required placeholder={ar ? "الرمز" : "Code"} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الاسم" : "Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "المدير" : "Manager"} value={form.manager_name} onChange={(e) => setForm({ ...form, manager_name: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "الموازنة" : "Budget"} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-5 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr><th className="p-2 text-start">{ar ? "الرمز" : "Code"}</th><th className="p-2 text-start">{ar ? "الاسم" : "Name"}</th><th className="p-2 text-start">{ar ? "المدير" : "Manager"}</th><th className="p-2 text-end">{ar ? "الموازنة" : "Budget"}</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2 font-mono">{r.code}</td>
                <td className="p-2">{r.name}</td>
                <td className="p-2">{r.manager_name ?? "—"}</td>
                <td className="p-2 text-end">{Number(r.budget).toLocaleString()}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-cream/50">{ar ? "لا مراكز" : "No centers"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
