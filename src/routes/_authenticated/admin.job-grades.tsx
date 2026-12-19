import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Layers, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/job-grades")({
  head: () => ({ meta: [{ title: "المستويات الوظيفية — BMK" }] }),
  component: JobGradesPage,
});

type Row = { id: string; level: number; title_en: string; title_ar: string; min_salary: number; max_salary: number; company_id: string | null };

function JobGradesPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ level: "1", title_en: "", title_ar: "", min_salary: "", max_salary: "" });

  async function load() {
    const { data } = await supabase.from("job_grades").select("*").order("level");
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("job_grades").insert({
      level: Number(form.level), title_en: form.title_en, title_ar: form.title_ar,
      min_salary: Number(form.min_salary) || 0, max_salary: Number(form.max_salary) || 0,
    });
    if (error) return toast.error(error.message);
    setForm({ level: "1", title_en: "", title_ar: "", min_salary: "", max_salary: "" });
    load();
  }
  async function del(id: string) { await supabase.from("job_grades").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Layers className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الدرجات الوظيفية" : "Job Grades"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required type="number" placeholder={ar ? "المستوى" : "Level"} value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "المسمى بالإنجليزية" : "Title EN"} value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder="المسمى" value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
        <input type="number" placeholder={ar ? "حد أدنى" : "Min Salary"} value={form.min_salary} onChange={(e) => setForm({ ...form, min_salary: e.target.value })} className="sm:col-span-3 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "حد أعلى" : "Max Salary"} value={form.max_salary} onChange={(e) => setForm({ ...form, max_salary: e.target.value })} className="sm:col-span-3 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr><th className="p-2 text-start">{ar ? "المستوى" : "Level"}</th><th className="p-2 text-start">{ar ? "المسمى" : "Title"}</th><th className="p-2 text-end">{ar ? "نطاق الراتب" : "Salary Range"}</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2 font-display text-gold">L{r.level}</td>
                <td className="p-2">{ar ? r.title_ar : r.title_en}</td>
                <td className="p-2 text-end font-mono text-cream/80">{Number(r.min_salary).toLocaleString()} — {Number(r.max_salary).toLocaleString()}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
