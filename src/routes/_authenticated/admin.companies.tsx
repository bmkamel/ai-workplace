import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Building, Plus, Trash2, Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/companies")({
  head: () => ({ meta: [{ title: "إدارة الشركات — BMK" }] }),
  component: AdminCompanies,
});

type Co = {
  id: string; slug: string; name_en: string; name_ar: string; framework: string;
  currency: string; fiscal_year_start: string; size: string | null;
  working_hours: { start: string; end: string }; working_days: string[];
  branding: { primary?: string; secondary?: string; slogan?: string };
  policies: Record<string, unknown>; is_active: boolean;
};

function AdminCompanies() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Co[]>([]);
  const [edit, setEdit] = useState<Co | null>(null);
  const [form, setForm] = useState({ slug: "", name_en: "", name_ar: "", framework: "IFRS", currency: "SAR", size: "medium" });

  async function load() {
    const { data } = await supabase.from("virtual_companies").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as unknown as Co[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("virtual_companies").insert({ ...form, is_active: true });
    if (error) return toast.error(error.message);
    setForm({ slug: "", name_en: "", name_ar: "", framework: "IFRS", currency: "SAR", size: "medium" });
    load();
  }
  async function save() {
    if (!edit) return;
    const { error } = await supabase.from("virtual_companies").update({
      name_en: edit.name_en, name_ar: edit.name_ar, framework: edit.framework,
      currency: edit.currency, fiscal_year_start: edit.fiscal_year_start,
      working_hours: edit.working_hours, working_days: edit.working_days,
      branding: edit.branding as never, policies: edit.policies as never, is_active: edit.is_active,
    }).eq("id", edit.id);
    if (error) return toast.error(error.message);
    toast.success(ar ? "تم الحفظ" : "Saved");
    load();
  }
  async function del(id: string) {
    if (!confirm(ar ? "حذف الشركة؟" : "Delete?")) return;
    await supabase.from("virtual_companies").delete().eq("id", id);
    setEdit(null); load();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Building className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إدارة الشركات الافتراضية" : "Virtual Companies"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الاسم (بالإنجليزية)" : "Name (EN)"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder="الاسم" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.framework} onChange={(e) => setForm({ ...form, framework: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option>IFRS</option><option>IPSAS</option><option>GAAP</option><option>IFRS for SMEs</option>
        </select>
        <input placeholder="SAR" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          {rows.map((r) => (
            <button key={r.id} onClick={() => setEdit({ ...r })}
              className={`w-full text-start rounded-lg border p-3 ${edit?.id === r.id ? "border-gold bg-gold/10" : "border-border/40 bg-card/40 hover:border-gold/40"}`}>
              <div className="text-cream font-semibold">{ar ? r.name_ar : r.name_en}</div>
              <div className="text-xs text-cream/60">{r.framework} • {r.currency} • {r.slug}</div>
            </button>
          ))}
          {rows.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا شركات" : "No companies"}</p>}
        </div>

        <div className="lg:col-span-2">
          {!edit && <div className="rounded-xl border border-border/40 p-8 text-center text-cream/60">{ar ? "اختر شركة" : "Select a company"}</div>}
          {edit && (
            <div className="rounded-xl border border-border/40 bg-card/40 p-4 space-y-3">
              <div className="grid sm:grid-cols-2 gap-2">
                <input value={edit.name_en} onChange={(e) => setEdit({ ...edit, name_en: e.target.value })} placeholder={ar ? "الاسم بالإنجليزية" : "Name EN"} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input value={edit.name_ar} onChange={(e) => setEdit({ ...edit, name_ar: e.target.value })} placeholder="الاسم" className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <select value={edit.framework} onChange={(e) => setEdit({ ...edit, framework: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
                  <option>IFRS</option><option>IPSAS</option><option>GAAP</option><option>IFRS for SMEs</option>
                </select>
                <input value={edit.currency} onChange={(e) => setEdit({ ...edit, currency: e.target.value.toUpperCase() })} placeholder={ar ? "العملة" : "Currency"} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input value={edit.fiscal_year_start} onChange={(e) => setEdit({ ...edit, fiscal_year_start: e.target.value })} placeholder="01-01" className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <div className="flex gap-2">
                  <input type="time" value={edit.working_hours?.start ?? "09:00"} onChange={(e) => setEdit({ ...edit, working_hours: { ...edit.working_hours, start: e.target.value } })} className="flex-1 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                  <input type="time" value={edit.working_hours?.end ?? "17:00"} onChange={(e) => setEdit({ ...edit, working_hours: { ...edit.working_hours, end: e.target.value } })} className="flex-1 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                </div>
              </div>

              <div className="text-sm text-cream/70">{ar ? "أيام العمل" : "Working days"}</div>
              <div className="flex gap-1 flex-wrap">
                {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => {
                  const on = edit.working_days?.includes(d);
                  return (
                    <button key={d} type="button" onClick={() => {
                      const days = edit.working_days ?? [];
                      setEdit({ ...edit, working_days: on ? days.filter(x => x !== d) : [...days, d] });
                    }} className={`px-2 py-1 rounded text-xs ${on ? "bg-gold text-navy-deep" : "bg-card border border-border/40 text-cream/70"}`}>{d}</button>
                  );
                })}
              </div>

              <div className="text-sm text-cream/70 mt-3">{ar ? "العلامة التجارية" : "Branding"}</div>
              <div className="grid sm:grid-cols-3 gap-2">
                <input value={edit.branding?.primary ?? "#D4AF37"} onChange={(e) => setEdit({ ...edit, branding: { ...edit.branding, primary: e.target.value } })} placeholder="#D4AF37" className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input value={edit.branding?.secondary ?? "#07182f"} onChange={(e) => setEdit({ ...edit, branding: { ...edit.branding, secondary: e.target.value } })} placeholder="#07182f" className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input value={edit.branding?.slogan ?? ""} onChange={(e) => setEdit({ ...edit, branding: { ...edit.branding, slogan: e.target.value } })} placeholder={ar ? "الشعار النصي" : "Slogan"} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
              </div>

              <div className="text-sm text-cream/70 mt-3">{ar ? "السياسات (JSON)" : "Policies (JSON)"}</div>
              <textarea value={JSON.stringify(edit.policies, null, 2)} onChange={(e) => {
                try { setEdit({ ...edit, policies: JSON.parse(e.target.value) }); } catch { /* ignore until valid */ }
              }} rows={5} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-xs font-mono text-cream" />

              <label className="flex items-center gap-2 text-sm text-cream/70">
                <input type="checkbox" checked={edit.is_active} onChange={(e) => setEdit({ ...edit, is_active: e.target.checked })} /> {ar ? "نشطة" : "Active"}
              </label>

              <div className="flex gap-2 pt-2">
                <button onClick={save} className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep"><Save className="h-4 w-4" /> {ar ? "حفظ" : "Save"}</button>
                <button onClick={() => del(edit.id)} className="inline-flex items-center gap-1.5 rounded border border-red-400/40 text-red-400 px-4 py-2 text-sm"><Trash2 className="h-4 w-4" /> {ar ? "حذف" : "Delete"}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
