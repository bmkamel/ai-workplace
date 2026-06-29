import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, Save, RotateCcw, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { useSiteContent } from "@/hooks/use-site-content";

export const Route = createFileRoute("/_authenticated/admin/content")({
  head: () => ({ meta: [{ title: "تنقيح محتوى الموقع — BMK" }] }),
  component: AdminContentPage,
});

type ContentType = "text" | "richtext" | "url" | "video";

type Preset = {
  key: string;
  page: string;
  type: ContentType;
  label_ar: string;
  label_en: string;
  default_ar: string;
  default_en: string;
};

const PRESETS: Preset[] = [
  // Home
  { key: "home.hero.eyebrow", page: "home", type: "text", label_ar: "شارة الهيرو", label_en: "Hero eyebrow", default_ar: "منصة عربية احترافية", default_en: "Arabic professional platform" },
  { key: "home.hero.title", page: "home", type: "text", label_ar: "عنوان الهيرو", label_en: "Hero title", default_ar: "من التعلم إلى الخبرة المهنية", default_en: "From Learning to Professional Experience" },
  { key: "home.hero.subtitle", page: "home", type: "richtext", label_ar: "وصف الهيرو", label_en: "Hero subtitle", default_ar: "تدرّب داخل شركات افتراضية وأنظمة محاسبية تفاعلية واكتسب خبرة قابلة للقياس.", default_en: "Train inside virtual companies and interactive accounting systems, and earn measurable experience." },
  { key: "home.hero.cta_primary", page: "home", type: "text", label_ar: "زر CTA الأساسي", label_en: "Primary CTA", default_ar: "ابدأ رحلتك المجانية", default_en: "Start Free Journey" },
  { key: "home.hero.cta_secondary", page: "home", type: "text", label_ar: "زر CTA الثانوي", label_en: "Secondary CTA", default_ar: "شاهد المحاكاة", default_en: "Watch Demo" },
  { key: "home.hero.video_url", page: "home", type: "video", label_ar: "رابط فيديو الهيرو", label_en: "Hero video URL", default_ar: "", default_en: "" },
  { key: "home.contact.email", page: "home", type: "text", label_ar: "البريد الإلكتروني", label_en: "Contact email", default_ar: "", default_en: "" },
  { key: "home.contact.phone", page: "home", type: "text", label_ar: "رقم الواتساب", label_en: "WhatsApp phone", default_ar: "", default_en: "" },

  // Academies
  { key: "academies.explainer.video_url", page: "academies", type: "video", label_ar: "فيديو شرح الأكاديميات", label_en: "Academies explainer video", default_ar: "", default_en: "" },

  // Company / About
  { key: "about.tour.video_url", page: "about", type: "video", label_ar: "فيديو جولة الشركة", label_en: "Company tour video", default_ar: "", default_en: "" },
];

const PAGE_TABS: { id: string; ar: string; en: string }[] = [
  { id: "home", ar: "الرئيسية", en: "Home" },
  { id: "academies", ar: "الأكاديميات", en: "Academies" },
  { id: "about", ar: "عن المنصة", en: "About" },
  { id: "custom", ar: "مفاتيح مخصصة", en: "Custom keys" },
];

function AdminContentPage() {
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLang();
  const ar = lang === "ar";
  const { all, refresh } = useSiteContent();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<string>("home");
  const [draft, setDraft] = useState<Record<string, { ar: string; en: string }>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newAr, setNewAr] = useState("");
  const [newEn, setNewEn] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      setIsAdmin(Boolean(data));
    });
  }, [user]);

  // Hydrate drafts from DB values
  useEffect(() => {
    const next: Record<string, { ar: string; en: string }> = {};
    for (const [k, row] of Object.entries(all)) {
      next[k] = { ar: row.value_ar ?? "", en: row.value_en ?? "" };
    }
    setDraft((d) => ({ ...next, ...d }));
  }, [all]);

  const rowsForTab = useMemo(() => {
    if (activeTab === "custom") {
      const presetKeys = new Set(PRESETS.map((p) => p.key));
      return Object.values(all)
        .filter((r) => !presetKeys.has(r.key))
        .map((r) => ({ key: r.key, page: r.page, type: r.type as ContentType, label_ar: r.key, label_en: r.key, default_ar: "", default_en: "" }));
    }
    return PRESETS.filter((p) => p.page === activeTab);
  }, [activeTab, all]);

  async function save(key: string, type: ContentType, page: string) {
    setSavingKey(key);
    const d = draft[key] ?? { ar: "", en: "" };
    const { error } = await supabase
      .from("site_content")
      .upsert({ key, value_ar: d.ar || null, value_en: d.en || null, type, page, updated_by: user?.id ?? null });
    setSavingKey(null);
    if (error) {
      toast.error(ar ? "تعذّر الحفظ" : "Save failed", { description: error.message });
    } else {
      toast.success(ar ? "تم الحفظ" : "Saved");
      await refresh();
    }
  }

  async function reset(key: string) {
    setSavingKey(key);
    const { error } = await supabase.from("site_content").delete().eq("key", key);
    setSavingKey(null);
    if (error) {
      toast.error(ar ? "تعذّر الحذف" : "Delete failed", { description: error.message });
    } else {
      setDraft((d) => {
        const { [key]: _, ...rest } = d;
        return rest;
      });
      toast.success(ar ? "تمت الإعادة إلى الافتراضي" : "Reset to default");
      await refresh();
    }
  }

  async function createCustom() {
    if (!newKey.trim()) return;
    const key = newKey.trim();
    const { error } = await supabase
      .from("site_content")
      .upsert({ key, value_ar: newAr || null, value_en: newEn || null, type: "text", page: "custom", updated_by: user?.id ?? null });
    if (error) {
      toast.error(ar ? "تعذّر الإضافة" : "Add failed", { description: error.message });
      return;
    }
    toast.success(ar ? "تمت الإضافة" : "Added");
    setNewKey("");
    setNewAr("");
    setNewEn("");
    setActiveTab("custom");
    await refresh();
  }

  if (authLoading || isAdmin === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-cream/80">{ar ? "هذه الصفحة مخصصة للمشرفين فقط" : "Admins only"}</p>
        <Link to="/dashboard" className="mt-4 inline-flex items-center gap-2 text-gold underline">
          {ar ? "العودة" : "Back"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-cream">
            {ar ? "تنقيح محتوى الموقع" : "Site Content Editor"}
          </h1>
          <p className="mt-1 text-sm text-cream/70">
            {ar
              ? "عدّل النصوص وروابط الفيديو الظاهرة في الصفحات العامة. التعديل يطبَّق فورًا."
              : "Edit text and video URLs shown on public pages. Changes apply immediately."}
          </p>
        </div>
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-cream/70 hover:text-gold">
          <ArrowLeft className="h-4 w-4" /> {ar ? "العودة" : "Back"}
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-border/40 pb-2">
        {PAGE_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id ? "bg-gold text-navy-deep" : "text-cream/80 hover:bg-white/5"
            }`}
          >
            {ar ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {activeTab === "custom" && (
        <div className="card-elevated p-5 mb-6">
          <h3 className="font-display text-sm font-bold text-gold mb-3">
            {ar ? "إضافة مفتاح مخصص" : "Add custom key"}
          </h3>
          <div className="grid md:grid-cols-4 gap-2">
            <input
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="page.section.field"
              className="rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
            />
            <input
              value={newAr}
              onChange={(e) => setNewAr(e.target.value)}
              placeholder={ar ? "القيمة بالعربية" : "Arabic value"}
              className="rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
            />
            <input
              value={newEn}
              onChange={(e) => setNewEn(e.target.value)}
              placeholder={ar ? "القيمة بالإنجليزية" : "English value"}
              className="rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
            />
            <button
              onClick={createCustom}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
            >
              <Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {rowsForTab.length === 0 && (
          <p className="text-sm text-cream/60 italic">{ar ? "لا توجد عناصر" : "No items"}</p>
        )}
        {rowsForTab.map((p) => {
          const d = draft[p.key] ?? { ar: "", en: "" };
          const currentRow = all[p.key];
          const isVideo = p.type === "video" || p.type === "url";
          return (
            <div key={p.key} className="card-elevated p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h4 className="font-semibold text-cream text-sm">
                    {ar ? p.label_ar : p.label_en}
                  </h4>
                  <code className="text-[11px] text-cream/50">{p.key}</code>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-gold/70 bg-gold/10 px-2 py-0.5 rounded">
                  {p.type}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-cream/60 mb-1">
                    {ar ? "العربية" : "Arabic"}
                  </label>
                  {p.type === "richtext" ? (
                    <textarea
                      dir="rtl"
                      rows={3}
                      value={d.ar}
                      onChange={(e) => setDraft((s) => ({ ...s, [p.key]: { ...d, ar: e.target.value } }))}
                      placeholder={p.default_ar}
                      className="w-full rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
                    />
                  ) : (
                    <input
                      dir={isVideo ? "ltr" : "rtl"}
                      value={d.ar}
                      onChange={(e) => setDraft((s) => ({ ...s, [p.key]: { ...d, ar: e.target.value } }))}
                      placeholder={p.default_ar || (isVideo ? "https://…" : "")}
                      className="w-full rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-xs text-cream/60 mb-1">
                    {ar ? "الإنجليزية" : "English"}
                  </label>
                  {p.type === "richtext" ? (
                    <textarea
                      rows={3}
                      value={d.en}
                      onChange={(e) => setDraft((s) => ({ ...s, [p.key]: { ...d, en: e.target.value } }))}
                      placeholder={p.default_en}
                      className="w-full rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
                    />
                  ) : (
                    <input
                      value={d.en}
                      onChange={(e) => setDraft((s) => ({ ...s, [p.key]: { ...d, en: e.target.value } }))}
                      placeholder={p.default_en || (isVideo ? "https://…" : "")}
                      className="w-full rounded-md border border-border/60 bg-navy-deep/40 px-3 py-2 text-sm text-cream"
                    />
                  )}
                </div>
              </div>

              {isVideo && (d.ar || d.en) && (
                <div className="mt-3 rounded-md border border-border/40 overflow-hidden max-w-md">
                  <video src={d.en || d.ar} controls className="w-full" />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 mt-4">
                {currentRow && (
                  <button
                    onClick={() => reset(p.key)}
                    disabled={savingKey === p.key}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 text-xs text-cream/80 hover:border-red-500/60 hover:text-red-400"
                  >
                    {activeTab === "custom" ? <Trash2 className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                    {activeTab === "custom" ? (ar ? "حذف" : "Delete") : (ar ? "إعادة افتراضي" : "Reset")}
                  </button>
                )}
                <button
                  onClick={() => save(p.key, p.type, p.page)}
                  disabled={savingKey === p.key}
                  className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-1.5 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50"
                >
                  {savingKey === p.key ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {ar ? "حفظ" : "Save"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
