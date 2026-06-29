import { useEffect, useRef, useState } from "react";
import { Palette, Check } from "lucide-react";
import { useTheme, THEMES, type ThemeId } from "@/i18n/ThemeProvider";
import { useLang } from "@/i18n/LanguageProvider";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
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
        className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 text-xs font-medium text-cream/90 hover:border-gold hover:text-gold transition-colors"
        aria-label={ar ? "تغيير الثيم" : "Change theme"}
        title={ar ? "تغيير ألوان الصفحة" : "Change theme"}
      >
        <Palette className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{ar ? "الثيم" : "Theme"}</span>
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 w-64 rounded-xl border border-border/60 bg-card/95 p-2 shadow-2xl backdrop-blur-xl ${ar ? "right-0" : "left-0"}`}
        >
          <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-cream/60">
            {ar ? "اختر الثيم" : "Pick a theme"}
          </p>
          <ul className="max-h-[70vh] overflow-y-auto overscroll-contain">
            {THEMES.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => { setTheme(t.id as ThemeId); setOpen(false); }}
                  className={`w-full flex items-center justify-between gap-3 rounded-md px-2 py-2 text-sm hover:bg-white/5 ${theme === t.id ? "bg-white/5" : ""}`}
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
        </div>
      )}
    </div>
  );
}
