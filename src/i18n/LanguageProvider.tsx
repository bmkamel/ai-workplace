import { persistLanguage } from "./language-preference";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { translations, type Lang, type Translations } from "./translations";

type Ctx = {
  lang: Lang;
  dir: "rtl" | "ltr";
  t: Translations;
  setLang: (l: Lang) => void;
  toggle: () => void;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children, initialLanguage = null }: { children: ReactNode; initialLanguage?: Lang | null }) {
  const [lang, setLangState] = useState<Lang>(initialLanguage ?? "ar");

  // Migrate preferences saved before the language cookie was introduced.
  useEffect(() => {
    if (initialLanguage) return;
    try {
      const stored = window.localStorage.getItem("accountech.lang") as Lang | null;
      if (stored === "ar" || stored === "en") {
        setLangState(stored);
        persistLanguage(stored);
      }
    } catch {
      /* ignore */
    }
  }, [initialLanguage]);

  // Sync <html lang> and dir.
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      persistLanguage(l);
      window.localStorage.setItem("accountech.lang", l);
    } catch {
      /* ignore */
    }
  };

  const value: Ctx = {
    lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    t: translations[lang],
    setLang,
    toggle: () => setLang(lang === "ar" ? "en" : "ar"),
  };

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
