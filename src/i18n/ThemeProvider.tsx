import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type ThemeId =
  | "royal-navy"
  | "midnight-indigo"
  | "emerald-prestige"
  | "noir-gold"
  | "ocean-deep"
  | "charcoal-ember"
  | "cloud-white"
  | "sunset-blaze"
  | "warm-sand"
  | "sage-cream"
  | "paper-ink";

export type ThemeMeta = {
  id: ThemeId;
  name_ar: string;
  name_en: string;
  swatches: string[]; // 4 hex previews
};

export const THEMES: ThemeMeta[] = [
  { id: "royal-navy",       name_ar: "كحلي ملكي",     name_en: "Royal Navy",       swatches: ["#07182f", "#0c2340", "#c9a84c", "#f5f0e0"] },
  { id: "midnight-indigo",  name_ar: "إنديغو الليل",  name_en: "Midnight Indigo",  swatches: ["#0a0a1a", "#141432", "#4f46e5", "#e2e8f0"] },
  { id: "emerald-prestige", name_ar: "زمرد فاخر",     name_en: "Emerald Prestige", swatches: ["#064e3b", "#0d7a5f", "#c9a84c", "#f5f0e0"] },
  { id: "noir-gold",        name_ar: "أسود وذهبي",    name_en: "Noir & Gold",      swatches: ["#0d0d0d", "#1a1a1a", "#c9a84c", "#f0d78c"] },
  { id: "ocean-deep",       name_ar: "أعماق المحيط",  name_en: "Ocean Deep",       swatches: ["#0c2340", "#1a4a6e", "#2d8a9e", "#e8f0f8"] },
  { id: "charcoal-ember",   name_ar: "فحم وجمر",      name_en: "Charcoal Ember",   swatches: ["#1a1a1a", "#2d2d2d", "#e85d3a", "#f5e6dd"] },
  { id: "sunset-blaze",     name_ar: "وهج الغروب",    name_en: "Sunset Blaze",     swatches: ["#1f0d1a", "#3a1530", "#ff6b35", "#fff1e6"] },
  { id: "cloud-white",      name_ar: "أبيض سحابي",    name_en: "Cloud White",      swatches: ["#fafbfc", "#e8ecf1", "#3b82f6", "#0f172a"] },
  { id: "warm-sand",        name_ar: "رمال دافئة",    name_en: "Warm Sand",        swatches: ["#faf8f5", "#f0ebe3", "#8b7355", "#2b2218"] },
  { id: "sage-cream",       name_ar: "مريمية وكريمي", name_en: "Sage & Cream",     swatches: ["#f5f0e8", "#dce5d4", "#5a7a55", "#1f2a1c"] },
  { id: "paper-ink",        name_ar: "ورق وحبر",       name_en: "Paper & Ink",      swatches: ["#f5f3ee", "#e8e4dd", "#2d2d2d", "#0d0d0d"] },
];

const STORAGE_KEY = "bmk-theme";
const DEFAULT_THEME: ThemeId = "royal-navy";

type Ctx = { theme: ThemeId; setTheme: (id: ThemeId) => void };
const ThemeContext = createContext<Ctx>({ theme: DEFAULT_THEME, setTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    const saved = (typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY)) as ThemeId | null;
    const initial = saved && THEMES.some((t) => t.id === saved) ? saved : DEFAULT_THEME;
    setThemeState(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const setTheme = (id: ThemeId) => {
    setThemeState(id);
    document.documentElement.setAttribute("data-theme", id);
    try { window.localStorage.setItem(STORAGE_KEY, id); } catch { /* ignore */ }
  };

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
