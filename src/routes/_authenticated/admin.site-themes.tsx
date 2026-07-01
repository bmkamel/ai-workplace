import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SITE_THEMES, type SiteThemeId } from "@/data/siteThemes";
import { Check, Palette, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/site-themes")({
  head: () => ({ meta: [{ title: "تصاميم الموقع — BMK Admin" }] }),
  component: SiteThemesAdmin,
});

function SiteThemesAdmin() {
  const [active, setActive] = useState<SiteThemeId>("editorial-clay");
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    void supabase.from("site_theme_settings").select("active_theme").eq("id", 1).maybeSingle().then(({ data }) => {
      if (data?.active_theme) setActive(data.active_theme as SiteThemeId);
    });
  }, []);

  async function activate(id: SiteThemeId) {
    setSaving(id);
    const { error } = await supabase
      .from("site_theme_settings")
      .update({ active_theme: id, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setSaving(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    setActive(id);
    toast.success("تم تفعيل التصميم — سيظهر مباشرة على الصفحة الرئيسية");
  }

  return (
    <div dir="rtl" className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Palette className="h-7 w-7 text-gold" />
        <h1 className="font-display text-3xl text-cream">تصاميم الصفحة الرئيسية</h1>
      </div>
      <p className="text-cream/60 mb-8">اختر من بين ٨ تصاميم عصرية بخلفيات متحركة. التغيير يُطبَّق فوراً لكل الزوّار.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {SITE_THEMES.map((t) => {
          const isActive = t.id === active;
          return (
            <div
              key={t.id}
              className={`group relative rounded-2xl overflow-hidden border-2 transition-all ${isActive ? "border-gold shadow-2xl scale-[1.02]" : "border-white/10 hover:border-white/30"}`}
              style={{ background: t.bg, color: t.fg }}
            >
              {/* preview */}
              <div className="relative h-52 overflow-hidden">
                <ThemePreview theme={t} />
              </div>

              {/* body */}
              <div className="p-4 backdrop-blur-md" style={{ background: `${t.soft}CC`, color: t.fg }}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-lg" style={{ fontFamily: t.font }}>{t.nameAr}</div>
                    <div className="text-xs opacity-70">{t.nameEn}</div>
                  </div>
                  {isActive && <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold" style={{ background: t.accent, color: "#fff" }}><Check className="h-3 w-3" /> نشط</span>}
                </div>
                <p className="mt-2 text-xs opacity-80 leading-relaxed">{t.descAr}</p>

                <div className="mt-3 flex gap-1.5">
                  {[t.bg, t.fg, t.accent, t.alt, t.muted].map((c) => (
                    <span key={c} className="h-5 w-5 rounded-full border" style={{ background: c, borderColor: `${t.fg}22` }} />
                  ))}
                </div>

                <button
                  onClick={() => activate(t.id)}
                  disabled={isActive || saving === t.id}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60"
                  style={{ background: isActive ? `${t.fg}22` : t.accent, color: isActive ? t.fg : "#fff" }}
                >
                  {saving === t.id ? "..." : isActive ? "التصميم النشط" : (<><Sparkles className="h-4 w-4" /> تفعيل</>)}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ThemePreview({ theme: t }: { theme: (typeof SITE_THEMES)[number] }) {
  // Miniature animated preview based on theme.motion.
  const common = "absolute inset-0";
  return (
    <div className={common} style={{ background: t.bg }}>
      {t.motion === "blobs" && (
        <>
          <div className="absolute -top-6 -left-6 h-32 w-32 rounded-full blur-2xl opacity-70 animate-pulse" style={{ background: t.accent }} />
          <div className="absolute bottom-0 right-0 h-32 w-32 rounded-full blur-2xl opacity-60" style={{ background: t.alt }} />
        </>
      )}
      {t.motion === "grid" && (
        <div className={common} style={{ backgroundImage: `linear-gradient(${t.accent}44 1px,transparent 1px),linear-gradient(90deg,${t.accent}44 1px,transparent 1px)`, backgroundSize: "24px 24px" }} />
      )}
      {t.motion === "aurora" && (
        <div className={common} style={{ background: `conic-gradient(from 180deg,${t.accent}66,${t.alt}66,${t.accent}44,${t.alt}88)`, filter: "blur(24px)" }} />
      )}
      {t.motion === "marquee-strips" && (
        <>
          <div className="absolute top-1/3 left-0 right-0 h-6" style={{ background: t.accent }} />
          <div className="absolute bottom-1/4 left-0 right-0 h-4" style={{ background: t.alt }} />
        </>
      )}
      {t.motion === "orbits" && (
        <div className="absolute inset-0 flex items-center justify-center">
          {[80, 130, 180].map((s) => (
            <div key={s} className="absolute rounded-full border" style={{ width: s, height: s, borderColor: `${t.accent}55` }} />
          ))}
          <div className="absolute h-3 w-3 rounded-full" style={{ background: t.accent, boxShadow: `0 0 12px ${t.accent}` }} />
        </div>
      )}
      {t.motion === "chromatic" && (
        <div className={common} style={{ background: `linear-gradient(120deg,${t.accent},${t.alt},${t.accent})`, filter: "blur(24px) saturate(140%)" }} />
      )}
      {t.motion === "lines" && (
        <>
          {[20, 40, 60, 80].map((y) => (
            <div key={y} className="absolute h-px w-full" style={{ top: `${y}%`, background: `linear-gradient(90deg,transparent,${t.accent},transparent)` }} />
          ))}
        </>
      )}
      {t.motion === "waves" && (
        <svg className="absolute bottom-0 w-full h-24" viewBox="0 0 200 60" preserveAspectRatio="none">
          <path d="M0,30 C50,50 100,10 200,30 L200,60 L0,60 Z" fill={t.accent} opacity="0.5" />
          <path d="M0,40 C60,20 120,55 200,40 L200,60 L0,60 Z" fill={t.alt} opacity="0.5" />
        </svg>
      )}
      <div className="absolute inset-x-4 bottom-3 text-sm font-black" style={{ color: t.fg, fontFamily: t.font }}>
        BMK
      </div>
    </div>
  );
}
