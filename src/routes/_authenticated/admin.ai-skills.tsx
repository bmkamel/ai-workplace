import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Loader2, Search, Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/ai-skills")({
  head: () => ({ meta: [{ title: "AI Skills — BMK Admin" }] }),
  component: AdminAiSkills,
});

type Cat = { id: string; slug: string; name_en: string; name_ar: string };
type Skill = {
  id: string; category_id: string | null; slug: string;
  name_en: string; name_ar: string; description: string | null;
  version: string; enabled: boolean; provider: string; model: string;
  prompt_template: string | null; allowed_roles: string[];
  cost_per_call_credits: number;
};

function AdminAiSkills() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [cats, setCats] = useState<Cat[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
        setIsAdmin((r ?? []).some((x: { role: string }) => x.role === "admin"));
      }
      const [{ data: c }, { data: s }] = await Promise.all([
        supabase.from("ai_skill_categories").select("*").order("sort_order"),
        supabase.from("ai_skills").select("*").order("name_en"),
      ]);
      setCats((c ?? []) as Cat[]);
      setSkills((s ?? []) as Skill[]);
      setLoading(false);
    })();
  }, []);

  async function toggleEnabled(s: Skill) {
    const { error } = await supabase.from("ai_skills").update({ enabled: !s.enabled }).eq("id", s.id);
    if (error) return toast.error(error.message);
    setSkills((prev) => prev.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x)));
    toast.success(ar ? "تم التحديث" : "Updated");
  }

  async function saveSkill(s: Skill) {
    const { error } = await supabase
      .from("ai_skills")
      .update({
        version: s.version, provider: s.provider, model: s.model,
        prompt_template: s.prompt_template, cost_per_call_credits: s.cost_per_call_credits,
        description: s.description,
      })
      .eq("id", s.id);
    if (error) return toast.error(error.message);
    toast.success(ar ? "تم الحفظ" : "Saved");
  }

  const filtered = skills.filter((s) => {
    if (catFilter !== "all" && s.category_id !== catFilter) return false;
    const q = search.toLowerCase();
    return !q || s.name_en.toLowerCase().includes(q) || s.name_ar.includes(search) || s.slug.includes(q);
  });

  if (loading) return <div className="p-12 text-center text-cream"><Loader2 className="inline animate-spin" /></div>;
  if (!isAdmin) return <div className="p-12 text-center text-cream/70">{ar ? "غير مصرّح" : "Unauthorized"}</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-cream">{ar ? "مهارات الذكاء الاصطناعي" : "AI Skills"}</h1>
          <p className="text-cream/60 text-sm mt-1">{ar ? "إدارة قدرات الذكاء الاصطناعي القابلة للتكوين" : "Manage configurable AI capabilities"} — {skills.length} {ar ? "مهارة" : "skills"}</p>
        </div>
        <Link to="/admin/ai-agents" className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10">{ar ? "الوكلاء" : "Agents"} →</Link>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={ar ? "بحث…" : "Search…"}
            className="w-full bg-card/40 border border-border/40 rounded-md ps-9 pe-3 py-2 text-sm text-cream"
          />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}
          className="bg-card/40 border border-border/40 rounded-md px-3 py-2 text-sm text-cream">
          <option value="all">{ar ? "جميع الفئات" : "All categories"}</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{ar ? c.name_ar : c.name_en}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((s) => {
          const cat = cats.find((c) => c.id === s.category_id);
          return (
            <details key={s.id} className="rounded-xl border border-border/40 bg-card/40">
              <summary className="cursor-pointer flex items-center gap-3 p-4">
                <span className={`h-2 w-2 rounded-full ${s.enabled ? "bg-emerald-400" : "bg-cream/30"}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-cream font-semibold">{ar ? s.name_ar : s.name_en}</div>
                  <div className="text-xs text-cream/50 truncate">{cat ? (ar ? cat.name_ar : cat.name_en) : "—"} · {s.slug} · {s.version}</div>
                </div>
                <span className="text-xs text-cream/60">{s.model}</span>
                <button onClick={(e) => { e.preventDefault(); toggleEnabled(s); }}
                  className={`text-xs px-3 py-1 rounded-full border ${s.enabled ? "border-emerald-400/40 text-emerald-300 bg-emerald-500/10" : "border-cream/20 text-cream/60"}`}>
                  {s.enabled ? (ar ? "مفعّل" : "Enabled") : (ar ? "معطّل" : "Disabled")}
                </button>
              </summary>
              <div className="border-t border-border/40 p-4 grid sm:grid-cols-2 gap-3 text-sm">
                <Field label={ar ? "الإصدار" : "Version"} value={s.version} onChange={(v) => setSkills((p) => p.map((x) => x.id === s.id ? { ...x, version: v } : x))} />
                <Field label={ar ? "المزوّد" : "Provider"} value={s.provider} onChange={(v) => setSkills((p) => p.map((x) => x.id === s.id ? { ...x, provider: v } : x))} />
                <Field label={ar ? "النموذج" : "Model"} value={s.model} onChange={(v) => setSkills((p) => p.map((x) => x.id === s.id ? { ...x, model: v } : x))} />
                <Field label={ar ? "تكلفة الاستدعاء (رصيد)" : "Cost / call (credits)"} value={String(s.cost_per_call_credits)} onChange={(v) => setSkills((p) => p.map((x) => x.id === s.id ? { ...x, cost_per_call_credits: Number(v) || 0 } : x))} />
                <div className="sm:col-span-2">
                  <label className="text-xs text-cream/60">{ar ? "الوصف" : "Description"}</label>
                  <textarea value={s.description ?? ""} rows={2}
                    onChange={(e) => setSkills((p) => p.map((x) => x.id === s.id ? { ...x, description: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-cream/60">{ar ? "قالب الموجّه (Prompt Template)" : "Prompt Template"}</label>
                  <textarea value={s.prompt_template ?? ""} rows={5}
                    onChange={(e) => setSkills((p) => p.map((x) => x.id === s.id ? { ...x, prompt_template: e.target.value } : x))}
                    placeholder={ar ? "تعليمات النظام لهذه المهارة…" : "System instructions for this skill…"}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream font-mono text-xs" />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button onClick={() => saveSkill(s)}
                    className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
                    <Save className="h-4 w-4" /> {ar ? "حفظ" : "Save"}
                  </button>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs text-cream/60">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
    </div>
  );
}
