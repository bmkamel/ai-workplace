import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Palette } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/branding")({
  head: () => ({ meta: [{ title: "Branding — BMK Admin" }] }),
  component: BrandingAdmin,
});

type Brand = { id?: string; tenant_slug: string; display_name: string; primary_color: string | null; logo_url: string | null; custom_domain: string | null; hero_tagline: string | null; hero_tagline_ar: string | null };

function BrandingAdmin() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [items, setItems] = useState<Brand[]>([]);
  const [form, setForm] = useState<Brand>({ tenant_slug: "", display_name: "", primary_color: "#D4AF37", logo_url: "", custom_domain: "", hero_tagline: "", hero_tagline_ar: "" });

  async function load() {
    const { data } = await supabase.from("tenant_branding").select("*").order("created_at", { ascending: false });
    setItems((data ?? []) as Brand[]);
  }
  useEffect(() => { void load(); }, []);

  async function save() {
    const { error } = await supabase.from("tenant_branding").insert(form);
    if (error) toast.error(error.message);
    else { toast.success(ar ? "تم الحفظ" : "Saved"); void load(); }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-4">
        <Palette className="h-6 w-6 text-gold" /> {ar ? "العلامة البيضاء (White-Label)" : "White-Label Branding"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "اضبط هوية مخصصة لكل جامعة/شركة." : "Configure per-tenant identity for universities or enterprises."}</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm" placeholder="tenant-slug" value={form.tenant_slug} onChange={(e) => setForm({ ...form, tenant_slug: e.target.value })} />
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm" placeholder={ar ? "اسم العرض" : "Display name"} value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm" placeholder="#D4AF37" value={form.primary_color ?? ""} onChange={(e) => setForm({ ...form, primary_color: e.target.value })} />
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm" placeholder={ar ? "رابط الشعار" : "Logo URL"} value={form.logo_url ?? ""} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} />
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm col-span-2" placeholder={ar ? "النطاق المخصص" : "Custom domain"} value={form.custom_domain ?? ""} onChange={(e) => setForm({ ...form, custom_domain: e.target.value })} />
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm" placeholder={ar ? "الشعار النصي بالإنجليزية" : "EN tagline"} value={form.hero_tagline ?? ""} onChange={(e) => setForm({ ...form, hero_tagline: e.target.value })} />
        <input className="p-2 bg-navy/40 border border-cream/15 rounded text-cream text-sm" placeholder={ar ? "الشعار النصي بالعربية" : "AR tagline"} value={form.hero_tagline_ar ?? ""} onChange={(e) => setForm({ ...form, hero_tagline_ar: e.target.value })} />
      </div>
      <button onClick={save} className="px-4 py-2 bg-gold text-navy rounded font-semibold">{ar ? "حفظ" : "Save"}</button>

      <div className="mt-8 space-y-2">
        {items.map((b) => (
          <div key={b.id} className="border border-cream/10 rounded p-3 flex items-center gap-3">
            <div className="h-8 w-8 rounded" style={{ background: b.primary_color ?? "#D4AF37" }} />
            <div className="flex-1">
              <div className="text-cream text-sm font-medium">{b.display_name}</div>
              <div className="text-cream/40 text-xs">/{b.tenant_slug} · {b.custom_domain}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
