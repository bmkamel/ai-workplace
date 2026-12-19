import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { BadgeCheck, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/competencies")({
  head: () => ({ meta: [{ title: "الكفاءات — BMK" }] }),
  component: CompetenciesPage,
});

type Row = { id: string; code: string; name_en: string; name_ar: string; category: string; description: string | null };

const CATS = ["technical", "erp", "accounting", "communication", "behavior"];

function CompetenciesPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ code: "", name_en: "", name_ar: "", category: "accounting", description: "" });

  async function load() {
    const { data } = await supabase.from("competencies").select("*").order("category").order("code");
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("competencies").insert({
      code: form.code.toUpperCase(), name_en: form.name_en, name_ar: form.name_ar,
      category: form.category, description: form.description || null,
    });
    if (error) return toast.error(error.message);
    setForm({ code: "", name_en: "", name_ar: "", category: "accounting", description: "" });
    load();
  }
  async function del(id: string) { await supabase.from("competencies").delete().eq("id", id); load(); }

  const filtered = filter ? rows.filter((r) => r.category === filter) : rows;
  const counts = CATS.map((c) => ({ c, n: rows.filter((r) => r.category === c).length }));

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <BadgeCheck className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إدارة الكفاءات" : "Competencies"}</h1>
      </div>

      <div className="flex gap-2 flex-wrap mb-4">
        <button onClick={() => setFilter("")} className={`px-3 py-1 rounded text-xs ${!filter ? "bg-gold text-navy-deep" : "bg-card border border-border/40 text-cream/70"}`}>{ar ? "الكل" : "All"} ({rows.length})</button>
        {counts.map(({ c, n }) => (
          <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1 rounded text-xs ${filter === c ? "bg-gold text-navy-deep" : "bg-card border border-border/40 text-cream/70"}`}>{c} ({n})</button>
        ))}
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الرمز" : "CODE"} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الاسم بالإنجليزية" : "Name EN"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder="الاسم" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">{CATS.map(c => <option key={c}>{c}</option>)}</select>
        <input placeholder={ar ? "وصف" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70"><tr><th className="p-2 text-start">{ar ? "الرمز" : "Code"}</th><th className="p-2 text-start">{ar ? "الاسم" : "Name"}</th><th className="p-2 text-start">{ar ? "الفئة" : "Category"}</th><th></th></tr></thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2 font-mono text-xs text-gold">{r.code}</td>
                <td className="p-2">{ar ? r.name_ar : r.name_en}</td>
                <td className="p-2"><span className="rounded bg-card/60 px-2 py-0.5 text-xs">{r.category}</span></td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
