import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Network, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/departments")({
  head: () => ({ meta: [{ title: "الأقسام — BMK" }] }),
  component: DepartmentsPage,
});

type Co = { id: string; name_en: string; name_ar: string };
type Dept = { id: string; company_id: string; parent_id: string | null; code: string; name_en: string; name_ar: string; manager_name: string | null };

function DepartmentsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [companies, setCompanies] = useState<Co[]>([]);
  const [companyId, setCompanyId] = useState<string>("");
  const [rows, setRows] = useState<Dept[]>([]);
  const [form, setForm] = useState({ code: "", name_en: "", name_ar: "", manager_name: "", parent_id: "" });

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("virtual_companies").select("id, name_en, name_ar").eq("is_active", true);
      setCompanies((data ?? []) as Co[]);
      if (data && data[0]) setCompanyId(data[0].id);
    })();
  }, []);
  useEffect(() => {
    if (!companyId) return;
    supabase.from("departments").select("*").eq("company_id", companyId).order("code")
      .then(({ data }) => setRows((data ?? []) as Dept[]));
  }, [companyId]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!companyId) return;
    const { error } = await supabase.from("departments").insert({
      company_id: companyId, code: form.code, name_en: form.name_en, name_ar: form.name_ar,
      manager_name: form.manager_name || null, parent_id: form.parent_id || null,
    });
    if (error) return toast.error(error.message);
    setForm({ code: "", name_en: "", name_ar: "", manager_name: "", parent_id: "" });
    const { data } = await supabase.from("departments").select("*").eq("company_id", companyId).order("code");
    setRows((data ?? []) as Dept[]);
  }
  async function del(id: string) {
    await supabase.from("departments").delete().eq("id", id);
    setRows((r) => r.filter((x) => x.id !== id));
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Network className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الأقسام والهيكل التنظيمي" : "Departments & Org Structure"}</h1>
      </div>

      <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mb-4 rounded bg-background border border-border/60 px-3 py-2 text-sm text-cream w-full sm:w-auto">
        {companies.map((c) => <option key={c.id} value={c.id}>{ar ? c.name_ar : c.name_en}</option>)}
      </select>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الرمز" : "Code"} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الاسم بالإنجليزية" : "Name EN"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder="الاسم" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "المدير" : "Manager"} value={form.manager_name} onChange={(e) => setForm({ ...form, manager_name: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="">— {ar ? "بدون أب" : "No parent"} —</option>
          {rows.map((r) => <option key={r.id} value={r.id}>{r.code} - {r.name_en}</option>)}
        </select>
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr><th className="p-2 text-start">{ar ? "الرمز" : "Code"}</th><th className="p-2 text-start">{ar ? "الاسم" : "Name"}</th><th className="p-2 text-start">{ar ? "المدير" : "Manager"}</th><th className="p-2 text-start">{ar ? "تابع لـ" : "Parent"}</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2 font-mono">{r.code}</td>
                <td className="p-2">{ar ? r.name_ar : r.name_en}</td>
                <td className="p-2 text-cream/70">{r.manager_name}</td>
                <td className="p-2 text-cream/60 text-xs">{rows.find((p) => p.id === r.parent_id)?.code ?? "—"}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-cream/50">{ar ? "لا أقسام" : "No departments"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
