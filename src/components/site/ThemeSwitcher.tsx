import { useEffect, useRef, useState } from "react";
import { Palette, Check, RotateCcw } from "lucide-react";
import { useTheme, THEMES, type ThemeId } from "@/i18n/ThemeProvider";
import { useLang } from "@/i18n/LanguageProvider";

const BG_PRESETS = [
  "#07182f", "#0c2340", "#0a0a1a", "#064e3b",
  "#0d0d0d", "#1a4a6e", "#1f0d1a", "#2b2218",
  "#f5f3ee", "#faf8f5", "#f5f0e8", "#fafbfc",
];

export function ThemeSwitcher() {
  const { theme, setTheme, bgColor, setBgColor } = useTheme();
  const { lang } = useLang();
  const ar = lang === "ar";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border border-border/60 px-2.5 py-1.5 text-xs font-medium text-cream/90 hover:border-gold hover:text-gold transition-colors sm:min-h-0 sm:px-3"
        aria-label={ar ? "تغيير الثيم" : "Change theme"}
        title={ar ? "تغيير ألوان الصفحة" : "Change theme"}
      >
        <Palette className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{ar ? "الثيم" : "Theme"}</span>
      </button>

      {open && (
        <div
          className="fixed inset-x-3 top-16 z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl border border-border/60 bg-card/95 p-2 shadow-2xl backdrop-blur-xl sm:absolute sm:inset-x-auto sm:end-0 sm:top-auto sm:mt-2 sm:w-72"
        >
          <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-cream/60">
            {ar ? "اختر الثيم" : "Pick a theme"}
          </p>
          <p className="px-2 pb-1.5 text-[11px] text-cream/60">{ar ? "يُحفظ اختيارك في إعداداتك الشخصية ويظهر على أجهزتك عند تسجيل الدخول." : "Your choice is saved to your personal settings and follows you across devices when signed in."}</p>
          <ul className="max-h-[45vh] overflow-y-auto overscroll-contain">
            {THEMES.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => { setTheme(t.id as ThemeId); }}
                  className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-2 py-2.5 text-sm hover:bg-white/5 ${theme === t.id ? "bg-white/5" : ""}`}
                >
                  <span className="flex items-center gap-2">
                    <span className="flex h-5 w-12 overflow-hidden rounded ring-1 ring-border/60">
                      {t.swatches.map((c, i) => (
                        <span key={i} style={{ background: c }} className="h-full flex-1" />
                      ))}
                    </span>
                    <span className="text-cream/90">{ar ? t.name_ar : t.name_en}</span>
                  </span>
                  {theme === t.id && <Check className="h-3.5 w-3.5 text-gold" />}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-2 border-t border-border/60 pt-2">
            <div className="flex items-center justify-between px-2 py-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cream/60">
                {ar ? "لون الخلفية" : "Background color"}
              </p>
              {bgColor && (
                <button
                  onClick={() => setBgColor(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-cream/70 hover:text-gold"
                  title={ar ? "استعادة لون الثيم" : "Reset to theme"}
                >
                  <RotateCcw className="h-3 w-3" />
                  {ar ? "إعادة ضبط" : "Reset"}
                </button>
              )}
            </div>

            <div className="px-2 grid grid-cols-6 gap-1.5">
              {BG_PRESETS.map((c) => (
                <button
                  key={c}
                  onClick={() => setBgColor(c)}
                  className={`h-7 w-7 rounded-md ring-1 ring-border/60 hover:scale-110 transition-transform ${bgColor === c ? "ring-2 ring-gold" : ""}`}
                  style={{ background: c }}
                  aria-label={c}
                  title={c}
                />
              ))}
            </div>

            <div className="mt-2 px-2 flex items-center gap-2">
              <label className="flex items-center gap-2 text-xs text-cream/80 cursor-pointer">
                <input
                  type="color"
                  value={bgColor ?? "#0c2340"}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded border border-border/60 bg-transparent"
                />
                {ar ? "لون مخصص" : "Custom color"}
              </label>
              {bgColor && (
                <span className="ms-auto text-[11px] font-mono text-cream/70">{bgColor}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
