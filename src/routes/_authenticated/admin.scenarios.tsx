import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Settings, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/scenarios")({
  head: () => ({ meta: [{ title: "إدارة السيناريوهات — BMK" }] }),
  component: AdminScenariosPage,
});

type Scenario = { id: string; code: string; title_en: string; title_ar: string; category: string; difficulty: string; is_active: boolean; duration_minutes: number };

function AdminScenariosPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [items, setItems] = useState<Scenario[]>([]);
  const [form, setForm] = useState({ code: "", title_en: "", title_ar: "", category: "accounting", difficulty: "medium", duration_minutes: 30, description: "" });

  const load = async () => {
    const { data } = await supabase.from("simulation_scenarios").select("*").order("created_at", { ascending: false });
    setItems((data ?? []) as Scenario[]);
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.code || !form.title_en) { toast.error(ar ? "الكود والعنوان مطلوبان" : "Code and title required"); return; }
    const { error } = await supabase.from("simulation_scenarios").insert({ ...form, steps: [], expected_outcomes: {} });
    if (error) { toast.error(error.message); return; }
    toast.success(ar ? "تم الإنشاء" : "Created");
    setForm({ code: "", title_en: "", title_ar: "", category: "accounting", difficulty: "medium", duration_minutes: 30, description: "" });
    load();
  };

  const toggle = async (id: string, is_active: boolean) => {
    await supabase.from("simulation_scenarios").update({ is_active: !is_active }).eq("id", id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm(ar ? "حذف؟" : "Delete?")) return;
    await supabase.from("simulation_scenarios").delete().eq("id", id);
    load();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10 space-y-6">
      <div className="flex items-center gap-3"><Settings className="h-6 w-6 text-gold" /><h1 className="font-display text-2xl text-cream">{ar ? "سيناريوهات المحاكاة" : "Simulation Scenarios"}</h1></div>

      <div className="rounded-xl border border-border/40 bg-card/40 p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <input className="bg-background border border-border/40 rounded px-3 py-2 text-cream" placeholder={ar ? "الرمز" : "code"} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <input className="bg-background border border-border/40 rounded px-3 py-2 text-cream" placeholder={ar ? "العنوان (بالإنجليزية)" : "Title (EN)"} value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} />
        <input className="bg-background border border-border/40 rounded px-3 py-2 text-cream" placeholder="العنوان (AR)" value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} />
        <select className="bg-background border border-border/40 rounded px-3 py-2 text-cream" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {["accounting","audit","tax","payroll","procurement","treasury","reporting","closing"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="bg-background border border-border/40 rounded px-3 py-2 text-cream" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
          {["easy","medium","hard","expert"].map((d) => <option key={d}>{d}</option>)}
        </select>
        <input type="number" className="bg-background border border-border/40 rounded px-3 py-2 text-cream" placeholder={ar ? "المدة (بالدقائق)" : "Duration (min)"} value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })} />
        <textarea className="sm:col-span-2 lg:col-span-3 bg-background border border-border/40 rounded px-3 py-2 text-cream" placeholder={ar ? "الوصف" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button onClick={create} className="bg-gold text-bmk-blue rounded px-4 py-2 font-semibold flex items-center gap-2 justify-center"><Plus className="h-4 w-4" />{ar ? "إنشاء" : "Create"}</button>
      </div>

      <div className="space-y-2">
        {items.map((s) => (
          <div key={s.id} className="rounded-lg border border-border/40 bg-card/40 p-3 flex justify-between items-center">
            <div>
              <div className="text-cream font-semibold">{ar ? s.title_ar : s.title_en} <span className="text-xs text-cream/50 font-mono">({s.code})</span></div>
              <div className="text-xs text-cream/60">{s.category} • {s.difficulty} • {s.duration_minutes}min</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggle(s.id, s.is_active)} className={`text-xs px-3 py-1 rounded ${s.is_active ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-700 text-cream/60"}`}>{s.is_active ? (ar ? "نشط" : "Active") : (ar ? "متوقف" : "Inactive")}</button>
              <button onClick={() => remove(s.id)} className="text-rose-400"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا توجد سيناريوهات" : "No scenarios"}</p>}
      </div>
    </div>
  );
}
