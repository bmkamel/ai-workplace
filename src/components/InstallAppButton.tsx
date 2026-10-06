import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Shows an "Install app" button when the browser supports adding the site to the home screen. */
export function InstallAppButton() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [evt, setEvt] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if (standalone) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const h = (e: Event) => { e.preventDefault(); setEvt(e as PromptEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  if (!evt && !ios) return null;
  return (
    <section className="rounded-xl border border-gold/20 bg-card/40 p-4 flex flex-wrap items-center justify-between gap-3" dir={ar ? "rtl" : "ltr"}>
      <p className="text-sm text-cream/80">
        {ios && !evt
          ? (ar ? "لتثبيت المنصة على جهازك: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»." : "To install: tap Share, then “Add to Home Screen”.")
          : (ar ? "ثبّت المنصة كتطبيق على جهازك للوصول السريع." : "Install the platform as an app for quick access.")}
      </p>
      {evt && (
        <button
          onClick={async () => { await evt.prompt(); await evt.userChoice; setEvt(null); }}
          className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep"
        >
          <Download className="h-4 w-4" /> {ar ? "تثبيت التطبيق" : "Install app"}
        </button>
      )}
    </section>
  );
}
