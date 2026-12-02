import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { AdminBreadcrumbs } from "@/components/site/AdminBreadcrumbs";

export const Route = createFileRoute("/_authenticated/admin/modules")({
  head: () => ({ meta: [{ title: "Module Registry — BMK Admin" }] }),
  component: AdminModules,
});

type Mod = {
  id: string; slug: string;
  name_en: string; name_ar: string;
  category: string; status: string; version: string;
  description_en: string | null; description_ar: string | null;
  owner: string | null; sort_order: number; enabled: boolean;
};

const STATUSES = ["planned", "in-progress", "beta", "live", "deprecated"];

function AdminModules() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [mods, setMods] = useState<Mod[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
        setIsAdmin((r ?? []).some((x: { role: string }) => x.role === "admin"));
      }
      const { data } = await supabase.from("bmk_modules").select("*").order("sort_order");
      setMods((data ?? []) as Mod[]);
      setLoading(false);
    })();
  }, []);

  const categories = useMemo(() => Array.from(new Set(mods.map((m) => m.category))).sort(), [mods]);

  const filtered = mods.filter((m) => {
    if (catFilter !== "all" && m.category !== catFilter) return false;
    if (statusFilter !== "all" && m.status !== statusFilter) return false;
    const q = search.toLowerCase();
    return !q || m.name_en.toLowerCase().includes(q) || m.name_ar.includes(search) || m.slug.includes(q);
  });

  const statusColor = (s: string) =>
    s === "live" ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
    : s === "beta" ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
    : s === "in-progress" ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
    : s === "deprecated" ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
    : "bg-cream/10 text-cream/70 border-cream/20";

  async function save(m: Mod) {
    if (!isAdmin) return;
    const { error } = await supabase.from("bmk_modules").update({
      status: m.status, version: m.version, enabled: m.enabled,
      owner: m.owner, description_en: m.description_en, description_ar: m.description_ar,
    }).eq("id", m.id);
    if (error) return toast.error(error.message);
    toast.success(ar ? "تم الحفظ" : "Saved");
  }

  if (loading) return <div className="p-12 text-center text-cream"><Loader2 className="inline animate-spin" /></div>;

  const counts = {
    total: mods.length,
    live: mods.filter((m) => m.status === "live").length,
    planned: mods.filter((m) => m.status === "planned").length,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <AdminBreadcrumbs />
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-cream">{ar ? "سجل وحدات المنصة" : "Module Registry"}</h1>
        <p className="text-cream/60 text-sm mt-1">
          {ar ? "كتالوج محركات BMK المؤسسية" : "BMK Enterprise engines catalog"} — {counts.total} {ar ? "وحدة" : "modules"} · {counts.live} live · {counts.planned} planned
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder={ar ? "بحث…" : "Search…"}
          className="flex-1 min-w-[220px] bg-card/40 border border-border/40 rounded-md px-3 py-2 text-sm text-cream" />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}
          className="bg-card/40 border border-border/40 rounded-md px-3 py-2 text-sm text-cream">
          <option value="all">{ar ? "كل الفئات" : "All categories"}</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-card/40 border border-border/40 rounded-md px-3 py-2 text-sm text-cream">
          <option value="all">{ar ? "كل الحالات" : "All statuses"}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid gap-3">
        {filtered.map((m) => (
          <details key={m.id} className="rounded-xl border border-border/40 bg-card/40">
            <summary className="cursor-pointer flex items-center gap-3 p-4">
              <span className={`h-2 w-2 rounded-full ${m.enabled ? "bg-emerald-400" : "bg-cream/30"}`} />
              <div className="flex-1 min-w-0">
                <div className="text-cream font-semibold">{ar ? m.name_ar : m.name_en}</div>
                <div className="text-xs text-cream/50 truncate">{m.category} · {m.slug} · v{m.version}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(m.status)}`}>{m.status}</span>
            </summary>
            {isAdmin && (
              <div className="border-t border-border/40 p-4 grid sm:grid-cols-2 gap-3 text-sm">
                <label className="block">
                  <span className="text-xs text-cream/60">{ar ? "الحالة" : "Status"}</span>
                  <select value={m.status} onChange={(e) => setMods((p) => p.map((x) => x.id === m.id ? { ...x, status: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-cream/60">{ar ? "الإصدار" : "Version"}</span>
                  <input value={m.version} onChange={(e) => setMods((p) => p.map((x) => x.id === m.id ? { ...x, version: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </label>
                <label className="block">
                  <span className="text-xs text-cream/60">{ar ? "المالك" : "Owner"}</span>
                  <input value={m.owner ?? ""} onChange={(e) => setMods((p) => p.map((x) => x.id === m.id ? { ...x, owner: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </label>
                <label className="inline-flex items-center gap-2 mt-6">
                  <input type="checkbox" checked={m.enabled} onChange={(e) => setMods((p) => p.map((x) => x.id === m.id ? { ...x, enabled: e.target.checked } : x))} />
                  <span className="text-cream">{ar ? "مفعّل" : "Enabled"}</span>
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs text-cream/60">{ar ? "الوصف (عربي)" : "Description (AR)"}</span>
                  <textarea rows={2} value={m.description_ar ?? ""} onChange={(e) => setMods((p) => p.map((x) => x.id === m.id ? { ...x, description_ar: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs text-cream/60">{ar ? "الوصف (إنجليزي)" : "Description (EN)"}</span>
                  <textarea rows={2} value={m.description_en ?? ""} onChange={(e) => setMods((p) => p.map((x) => x.id === m.id ? { ...x, description_en: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </label>
                <div className="sm:col-span-2 flex justify-end">
                  <button onClick={() => save(m)} className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
                    <Save className="h-4 w-4" /> {ar ? "حفظ" : "Save"}
                  </button>
                </div>
              </div>
            )}
            {!isAdmin && (m.description_en || m.description_ar) && (
              <div className="border-t border-border/40 p-4 text-sm text-cream/70">
                {ar ? m.description_ar : m.description_en}
              </div>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
