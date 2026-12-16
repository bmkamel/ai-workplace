import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { analyticsConfigured, readAnalyticsEnv, readConsent, saveConsent, type ConsentChoice } from "@/lib/analytics-consent";

/**
 * Asks for explicit analytics consent. It appears only when analytics is
 * switched on for the site and the visitor has not chosen yet; until they
 * accept, nothing is tracked, and a refusal is saved and respected.
 */
export function AnalyticsConsentBanner({ onChoice }: { onChoice?: (c: ConsentChoice) => void }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(analyticsConfigured(readAnalyticsEnv()) && readConsent() === null);
  }, []);

  if (!open) return null;
  const choose = (c: ConsentChoice) => { saveConsent(c); setOpen(false); onChoice?.(c); };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={ar ? "موافقة التحليلات" : "Analytics consent"}
      dir={ar ? "rtl" : "ltr"}
      data-testid="analytics-consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-xl border border-border bg-background p-4 shadow-2xl print:hidden"
    >
      <p className="text-sm leading-relaxed text-foreground">
        {ar
          ? "نودّ استخدام تحليلات مجهولة لقياس الصفحات الأكثر زيارة وتحسين المنصة. لا نسجّل اسمك أو بريدك، ونسجّل مسار الصفحة فقط. لن يبدأ أي تتبع إلا بموافقتك."
          : "We would like to use anonymous analytics to see which pages are visited and improve the platform. We never record your name or email, and only the page path is recorded. No tracking starts unless you agree."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("granted")} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          {ar ? "أوافق" : "Accept"}
        </button>
        <button type="button" onClick={() => choose("denied")} className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted">
          {ar ? "أرفض" : "Decline"}
        </button>
      </div>
    </div>
  );
}
