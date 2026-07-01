import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_THEME, getTheme, type SiteTheme, type SiteThemeId } from "@/data/siteThemes";

/**
 * Wrap public pages (Home, About) so they pick up the admin-selected theme.
 * - Reads active_theme from public.site_theme_settings (public SELECT).
 * - Injects palette as CSS variables on a wrapper: --th-bg/-fg/-accent/-alt/-muted/-soft/-font.
 * - Renders a fixed animated background layer selected by theme.motion.
 * - Subscribes to realtime UPDATE so theme swaps propagate instantly.
 */
export function SiteThemeShell({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<SiteThemeId>(DEFAULT_THEME);

  useEffect(() => {
    let cancelled = false;
    void supabase
      .from("site_theme_settings")
      .select("active_theme")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled && data?.active_theme) setThemeId(data.active_theme as SiteThemeId);
      });

    const ch = supabase
      .channel("site-theme")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "site_theme_settings" }, (p) => {
        const next = (p.new as { active_theme?: string })?.active_theme;
        if (next) setThemeId(next as SiteThemeId);
      })
      .subscribe();
    return () => {
      cancelled = true;
      void supabase.removeChannel(ch);
    };
  }, []);

  const theme = getTheme(themeId);
  const cssVars: React.CSSProperties = {
    // consumed via var(--th-*) in the page markup
    ["--th-bg" as string]: theme.bg,
    ["--th-fg" as string]: theme.fg,
    ["--th-accent" as string]: theme.accent,
    ["--th-alt" as string]: theme.alt,
    ["--th-muted" as string]: theme.muted,
    ["--th-soft" as string]: theme.soft,
    ["--th-font" as string]: theme.font,
    backgroundColor: theme.bg,
    color: theme.fg,
    fontFamily: theme.font,
  };

  return (
    <div style={cssVars} className="relative min-h-screen overflow-hidden">
      <MotionLayer theme={theme} />
      <div className="relative z-10">{children}</div>
      <ThemeKeyframes />
    </div>
  );
}

/* -------------------- Motion Layers -------------------- */
function MotionLayer({ theme }: { theme: SiteTheme }) {
  switch (theme.motion) {
    case "blobs":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
          <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full blur-3xl opacity-60 animate-[th-drift_18s_ease-in-out_infinite]"
               style={{ background: `radial-gradient(circle, ${theme.accent}33, transparent 60%)` }} />
          <div className="absolute top-40 -right-32 h-[440px] w-[440px] rounded-full blur-3xl opacity-60 animate-[th-drift2_22s_ease-in-out_infinite]"
               style={{ background: `radial-gradient(circle, ${theme.alt}33, transparent 60%)` }} />
        </div>
      );
    case "grid":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 opacity-70">
          <div className="absolute inset-0 animate-[th-gridpan_30s_linear_infinite]"
               style={{
                 backgroundImage: `linear-gradient(${theme.accent}22 1px, transparent 1px), linear-gradient(90deg, ${theme.accent}22 1px, transparent 1px)`,
                 backgroundSize: "48px 48px",
               }} />
          <div className="absolute -bottom-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full blur-3xl opacity-40 animate-pulse"
               style={{ background: `radial-gradient(circle, ${theme.accent}55, transparent 60%)` }} />
        </div>
      );
    case "aurora":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
          <div className="absolute inset-0 animate-[th-aurora_20s_ease-in-out_infinite]"
               style={{
                 background: `conic-gradient(from 180deg at 50% 50%, ${theme.accent}44, ${theme.alt}44, ${theme.accent}22, ${theme.alt}55, ${theme.accent}33)`,
                 filter: "blur(60px)", opacity: 0.55,
               }} />
        </div>
      );
    case "marquee-strips":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-90">
          <div className="absolute top-[18%] left-0 right-0 h-8 whitespace-nowrap animate-[th-marq_28s_linear_infinite]" style={{ background: theme.accent }}>
            <span className="text-white font-black uppercase tracking-widest px-4">BMK · ENTERPRISE SIMULATION · GULF · MENA · SAP · ORACLE · </span>
            <span className="text-white font-black uppercase tracking-widest px-4">BMK · ENTERPRISE SIMULATION · GULF · MENA · SAP · ORACLE · </span>
          </div>
          <div className="absolute bottom-[22%] left-0 right-0 h-6 whitespace-nowrap animate-[th-marqR_22s_linear_infinite]" style={{ background: theme.alt }}>
            <span className="font-black uppercase tracking-widest px-4" style={{ color: theme.fg }}>ZATCA · IFRS · IPSAS · SOCPA · FTA · </span>
            <span className="font-black uppercase tracking-widest px-4" style={{ color: theme.fg }}>ZATCA · IFRS · IPSAS · SOCPA · FTA · </span>
          </div>
        </div>
      );
    case "orbits":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center">
          {[280, 460, 660, 880].map((s, i) => (
            <div key={s} className="absolute rounded-full border animate-[th-spin_40s_linear_infinite]"
                 style={{ width: s, height: s, borderColor: `${theme.accent}22`, animationDuration: `${20 + i * 8}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
              <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full" style={{ background: theme.accent, boxShadow: `0 0 12px ${theme.accent}` }} />
            </div>
          ))}
        </div>
      );
    case "chromatic":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
          <div className="absolute inset-0 animate-[th-hue_14s_linear_infinite]"
               style={{ background: `linear-gradient(120deg, ${theme.accent}55, ${theme.alt}55, ${theme.accent}33, ${theme.alt}44)`, filter: "blur(80px) saturate(140%)" }} />
        </div>
      );
    case "lines":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="absolute h-px w-full animate-[th-slide_9s_linear_infinite]"
                 style={{ top: `${15 + i * 18}%`, background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)`, animationDelay: `${i * 1.4}s` }} />
          ))}
        </div>
      );
    case "waves":
      return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <svg className="absolute bottom-0 left-0 w-[200%] h-[40vh] animate-[th-wave_22s_linear_infinite]" viewBox="0 0 1200 200" preserveAspectRatio="none">
            <path d="M0,100 C300,180 600,20 1200,100 L1200,200 L0,200 Z" fill={theme.accent} opacity="0.35" />
            <path d="M0,120 C400,60 800,180 1200,120 L1200,200 L0,200 Z" fill={theme.alt} opacity="0.35" />
          </svg>
        </div>
      );
  }
}

function ThemeKeyframes() {
  return (
    <style>{`
      @keyframes th-drift  { 0%,100%{transform:translate(0,0)}50%{transform:translate(40px,-30px)} }
      @keyframes th-drift2 { 0%,100%{transform:translate(0,0)}50%{transform:translate(-50px,20px)} }
      @keyframes th-gridpan { from{background-position:0 0}to{background-position:48px 48px} }
      @keyframes th-aurora { 0%,100%{transform:rotate(0) scale(1.1)}50%{transform:rotate(20deg) scale(1.25)} }
      @keyframes th-marq  { from{transform:translateX(0)}to{transform:translateX(-50%)} }
      @keyframes th-marqR { from{transform:translateX(-50%)}to{transform:translateX(0)} }
      @keyframes th-spin  { from{transform:rotate(0)}to{transform:rotate(360deg)} }
      @keyframes th-hue   { 0%{filter:blur(80px) hue-rotate(0deg) saturate(140%)}100%{filter:blur(80px) hue-rotate(360deg) saturate(140%)} }
      @keyframes th-slide { 0%{transform:translateX(-100%)}100%{transform:translateX(100%)} }
      @keyframes th-wave  { from{transform:translateX(0)}to{transform:translateX(-50%)} }
    `}</style>
  );
}
