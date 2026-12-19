import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Briefcase, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/vacancies")({
  head: () => ({ meta: [{ title: "إدارة الشواغر — BMK" }] }),
  component: AdminVacancies,
});

type Co = { id: string; name_en: string; name_ar: string };
type V = { id: string; company_id: string; title_en: string; title_ar: string; description: string | null; requirements: string[] | null; responsibilities: string[] | null; status: string; created_at: string };

function AdminVacancies() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [companies, setCompanies] = useState<Co[]>([]);
  const [rows, setRows] = useState<V[]>([]);
  const [form, setForm] = useState({ company_id: "", title_en: "", title_ar: "", description: "", requirements: "", responsibilities: "" });

  async function load() {
    const { data: c } = await supabase.from("virtual_companies").select("id, name_en, name_ar").eq("is_active", true);
    setCompanies((c ?? []) as Co[]);
    if (c && c[0] && !form.company_id) setForm((f) => ({ ...f, company_id: c[0].id }));
    const { data: v } = await supabase.from("job_vacancies").select("*").order("created_at", { ascending: false });
    setRows((v ?? []) as V[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("job_vacancies").insert({
      company_id: form.company_id, title_en: form.title_en, title_ar: form.title_ar,
      description: form.description || null,
      requirements: form.requirements.split("\n").map((s) => s.trim()).filter(Boolean),
      responsibilities: form.responsibilities.split("\n").map((s) => s.trim()).filter(Boolean),
      status: "open",
    });
    if (error) return toast.error(error.message);
    setForm({ ...form, title_en: "", title_ar: "", description: "", requirements: "", responsibilities: "" });
    load();
  }
  async function setStatus(id: string, status: string) {
    await supabase.from("job_vacancies").update({ status }).eq("id", id); load();
  }
  async function del(id: string) { await supabase.from("job_vacancies").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Briefcase className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إدارة الشواغر" : "Manage Vacancies"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-2 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <select required value={form.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          {companies.map((c) => <option key={c.id} value={c.id}>{ar ? c.name_ar : c.name_en}</option>)}
        </select>
        <div />
        <input required placeholder={ar ? "المسمى بالإنجليزية" : "Title EN"} value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder="المسمى" value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <textarea rows={2} placeholder={ar ? "وصف الوظيفة" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <textarea rows={3} placeholder={ar ? "المتطلبات (سطر لكل عنصر)" : "Requirements (one per line)"} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <textarea rows={3} placeholder={ar ? "المسؤوليات (سطر لكل عنصر)" : "Responsibilities (one per line)"} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep"><Plus className="h-4 w-4" /> {ar ? "نشر الشاغر" : "Publish Vacancy"}</button>
      </form>

      <div className="space-y-2">
        {rows.map((v) => (
          <div key={v.id} className="rounded-xl border border-border/40 bg-card/40 p-3 flex justify-between items-center">
            <div>
              <div className="text-cream font-semibold">{ar ? v.title_ar : v.title_en}</div>
              <div className="text-xs text-cream/50">{companies.find((c) => c.id === v.company_id)?.[ar ? "name_ar" : "name_en"]}</div>
            </div>
            <div className="flex gap-2 items-center">
              <select value={v.status} onChange={(e) => setStatus(v.id, e.target.value)} className="rounded bg-background border border-border/60 px-2 py-1 text-xs text-cream">
                <option value="open">open</option>
                <option value="paused">paused</option>
                <option value="closed">closed</option>
              </select>
              <button onClick={() => del(v.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
