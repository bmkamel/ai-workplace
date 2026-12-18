import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type ThemeId =
  | "bmk-nexus-light"
  | "bmk-navy-gold"
  | "sunrise-coral"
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
  { id: "bmk-nexus-light",  name_ar: "الرئيسي الفاتح: مثل Nexus", name_en: "Main Light: Nexus", swatches: ["#F6F8FC", "#FFFFFF", "#0A234E", "#1B3A6B", "#C9A227", "#E8C96A"] },
  { id: "bmk-navy-gold",    name_ar: "كحلي وذهبي داكن", name_en: "Navy & Gold Dark", swatches: ["#0A234E", "#1B3A6B", "#C9A227", "#E8C96A", "#F6F8FC"] },
  { id: "sunrise-coral",    name_ar: "شروق نيلي ومرجاني", name_en: "Sunrise Indigo & Coral", swatches: ["#1e1b4b", "#312e81", "#fb7185", "#fdba74"] },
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

// v3: owner corrected the main theme on 2026-12-18 to the light Nexus
// background; the dark navy/gold theme and every prior theme remain
// selectable in ThemeSwitcher and are preserved below.
const STORAGE_KEY = "bmk-theme-v3";
const BG_STORAGE_KEY = "bmk-bg-color";
export const DEFAULT_THEME: ThemeId = "bmk-nexus-light";

type Ctx = {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
  bgColor: string | null;
  setBgColor: (hex: string | null) => void;
};
const ThemeContext = createContext<Ctx>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  bgColor: null,
  setBgColor: () => {},
});

function applyBgColor(hex: string | null) {
  const root = document.documentElement;
  if (!hex) {
    root.style.removeProperty("--background");
    root.style.removeProperty("--navy");
    root.style.removeProperty("--navy-deep");
    root.style.removeProperty("--bg-glow-1");
    root.style.removeProperty("--bg-glow-2");
    root.style.removeProperty("background-color");
    return;
  }
  // Override the main background tokens so the whole app picks it up.
  root.style.setProperty("--background", hex);
  root.style.setProperty("--navy", hex);
  root.style.setProperty("--navy-deep", hex);
  // Tame the radial glows so they don't fight the chosen color.
  root.style.setProperty("--bg-glow-1", "transparent");
  root.style.setProperty("--bg-glow-2", "transparent");
}

const HEX = /^#[0-9a-fA-F]{6}$/;
export const THEME_METADATA_KEY = "bmk_theme";
export const BG_METADATA_KEY = "bmk_bg_color";
export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && THEMES.some((t) => t.id === v);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [bgColor, setBgColorState] = useState<string | null>(null);
  const signedIn = useRef(false);
  const themeRef = useRef<ThemeId>(DEFAULT_THEME);
  const bgRef = useRef<string | null>(null);

  const applyTheme = (id: ThemeId) => {
    themeRef.current = id;
    setThemeState(id);
    document.documentElement.setAttribute("data-theme", id);
    try { window.localStorage.setItem(STORAGE_KEY, id); } catch { /* ignore */ }
    if (bgRef.current) applyBgColor(bgRef.current);
  };
  const applyBg = (hex: string | null) => {
    bgRef.current = hex;
    setBgColorState(hex);
    applyBgColor(hex);
    try {
      if (hex) window.localStorage.setItem(BG_STORAGE_KEY, hex);
      else window.localStorage.removeItem(BG_STORAGE_KEY);
    } catch { /* ignore */ }
  };
  // Personal settings live in the signed-in account metadata, so the same
  // choice follows the user across computer, mobile and tablet with no
  // database migration. Guests keep the device-local choice.
  const persistPersonal = () => {
    if (!signedIn.current) return;
    void supabase.auth.updateUser({
      data: { [THEME_METADATA_KEY]: themeRef.current, [BG_METADATA_KEY]: bgRef.current },
    }).catch(() => { /* local choice remains saved on this device */ });
  };

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    applyTheme(isThemeId(saved) ? saved : DEFAULT_THEME);
    const savedBg = window.localStorage.getItem(BG_STORAGE_KEY);
    if (savedBg && HEX.test(savedBg)) applyBg(savedBg);

    const adoptAccountSettings = (metadata: Record<string, unknown> | undefined) => {
      if (!metadata) return;
      if (isThemeId(metadata[THEME_METADATA_KEY])) applyTheme(metadata[THEME_METADATA_KEY]);
      const bg = metadata[BG_METADATA_KEY];
      if (typeof bg === "string" && HEX.test(bg)) applyBg(bg);
      else if (bg === null) applyBg(null);
    };
    void supabase.auth.getSession().then(({ data }) => {
      signedIn.current = Boolean(data.session);
      adoptAccountSettings(data.session?.user.user_metadata);
    }).catch(() => { /* guest/local mode */ });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      signedIn.current = Boolean(session);
      adoptAccountSettings(session?.user.user_metadata);
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setTheme = (id: ThemeId) => { applyTheme(id); persistPersonal(); };
  const setBgColor = (hex: string | null) => {
    applyBg(hex && HEX.test(hex) ? hex : null);
    persistPersonal();
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, bgColor, setBgColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
