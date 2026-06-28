import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Building2, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/fixed-assets")({
  head: () => ({ meta: [{ title: "الأصول الثابتة — BMK" }] }),
  component: FixedAssetsPage,
});

type Row = { id: string; asset_code: string; name: string; category: string | null; acquisition_date: string; cost: number; useful_life_years: number; salvage_value: number; accumulated_depreciation: number; status: string };

function FixedAssetsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ asset_code: "", name: "", category: "", cost: "", useful_life_years: "5", salvage_value: "0" });

  async function load() {
    const { data } = await supabase.from("fixed_assets").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("fixed_assets").insert({
      user_id: u.user.id, asset_code: form.asset_code, name: form.name,
      category: form.category || null, cost: Number(form.cost) || 0,
      useful_life_years: Number(form.useful_life_years) || 5,
      salvage_value: Number(form.salvage_value) || 0,
    });
    if (error) return toast.error(error.message);
    setForm({ asset_code: "", name: "", category: "", cost: "", useful_life_years: "5", salvage_value: "0" });
    load();
  }
  async function runDepreciation(r: Row) {
    const annual = (Number(r.cost) - Number(r.salvage_value)) / Number(r.useful_life_years);
    const newAcc = Math.min(Number(r.accumulated_depreciation) + annual, Number(r.cost) - Number(r.salvage_value));
    const { error } = await supabase.from("fixed_assets").update({ accumulated_depreciation: newAcc }).eq("id", r.id);
    if (error) return toast.error(error.message);
    toast.success(ar ? `استهلاك سنوي: ${annual.toLocaleString()}` : `Annual depreciation: ${annual.toLocaleString()}`);
    load();
  }
  async function del(id: string) { await supabase.from("fixed_assets").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Building2 className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الأصول الثابتة" : "Fixed Assets"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "كود" : "Code"} value={form.asset_code} onChange={(e) => setForm({ ...form, asset_code: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الاسم" : "Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "فئة" : "Category"} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required type="number" step="0.01" placeholder={ar ? "التكلفة" : "Cost"} value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "العمر" : "Life (yrs)"} value={form.useful_life_years} onChange={(e) => setForm({ ...form, useful_life_years: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الكود" : "Code"}</th>
              <th className="p-2 text-start">{ar ? "الاسم" : "Name"}</th>
              <th className="p-2 text-end">{ar ? "التكلفة" : "Cost"}</th>
              <th className="p-2 text-end">{ar ? "المتراكم" : "Acc. Depr."}</th>
              <th className="p-2 text-end">{ar ? "القيمة الدفترية" : "NBV"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.asset_code}</td>
                <td className="p-2">{r.name}</td>
                <td className="p-2 text-end">{Number(r.cost).toLocaleString()}</td>
                <td className="p-2 text-end text-amber-400">{Number(r.accumulated_depreciation).toLocaleString()}</td>
                <td className="p-2 text-end text-gold font-semibold">{(Number(r.cost) - Number(r.accumulated_depreciation)).toLocaleString()}</td>
                <td className="p-2 text-end flex gap-2 justify-end">
                  <button onClick={() => runDepreciation(r)} className="rounded bg-gold/20 text-gold px-2 py-1 text-xs">{ar ? "استهلاك" : "Depreciate"}</button>
                  <button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا أصول" : "No assets"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
