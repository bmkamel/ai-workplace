import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/marketplace/new")({
  head: () => ({ meta: [{ title: "Publish — BMK Marketplace" }] }),
  component: NewListingPage,
});

function NewListingPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const nav = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", kind: "curriculum", price_credits: 0 });
  const [saving, setSaving] = useState(false);

  async function publish() {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setSaving(false); return; }
    const { error } = await supabase.from("marketplace_listings").insert({
      owner_id: u.user.id,
      title: form.title,
      description: form.description,
      kind: form.kind,
      price_credits: form.price_credits,
      is_published: true,
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success(ar ? "تم النشر" : "Published"); void nav({ to: "/marketplace" }); }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
      <h1 className="font-display text-2xl text-cream">{ar ? "نشر عنصر جديد" : "Publish a new listing"}</h1>
      <input className="w-full p-2 bg-navy/40 border border-cream/15 rounded text-cream" placeholder={ar ? "العنوان" : "Title"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <textarea className="w-full p-2 bg-navy/40 border border-cream/15 rounded text-cream min-h-24" placeholder={ar ? "الوصف" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <select className="w-full p-2 bg-navy/40 border border-cream/15 rounded text-cream" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
        <option value="curriculum">Curriculum</option>
        <option value="virtual_company">Virtual Company</option>
        <option value="template">Template</option>
        <option value="mentor_pack">Mentor Pack</option>
      </select>
      <input type="number" className="w-full p-2 bg-navy/40 border border-cream/15 rounded text-cream" placeholder="Price (XP credits)" value={form.price_credits} onChange={(e) => setForm({ ...form, price_credits: Number(e.target.value) })} />
      <button disabled={saving || !form.title} onClick={publish} className="px-4 py-2 bg-gold text-navy rounded font-semibold disabled:opacity-50">
        {saving ? "…" : ar ? "نشر" : "Publish"}
      </button>
    </div>
  );
}
