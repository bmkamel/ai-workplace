import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import {
  analyticsEnabled,
  hasAnalyticsConsentDecision,
  setAnalyticsConsent,
  trackPageview,
} from "@/lib/analytics";

/**
 * Analytics consent banner. Renders only when analytics is configured
 * (flag + key) and the visitor has not decided yet. Nothing is tracked
 * before an explicit grant; declining is stored and respected.
 */
export function AnalyticsConsentBanner() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(analyticsEnabled() && !hasAnalyticsConsentDecision());
  }, []);

  if (!visible) return null;

  const decide = (granted: boolean) => {
    setAnalyticsConsent(granted);
    setVisible(false);
    if (granted) trackPageview(window.location.pathname);
  };

  return (
    <div
      role="region"
      aria-label={ar ? "موافقة التحليلات" : "Analytics consent"}
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-2xl border border-gold/40 bg-navy-deep p-4 shadow-xl"
    >
      <p className="text-sm text-cream/85 leading-relaxed">
        {ar
          ? "نستخدم تحليلات مجهولة لتحسين المنصة وقياس رحلة التعلم. لا تُرسل أي بيانات قبل موافقتك، ولا نجمع بريدك أو سيرتك أو إجاباتك."
          : "We use anonymous analytics to improve the platform and measure the learning journey. Nothing is sent before you agree, and we never collect your email, CV, or answers."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => decide(true)}
          className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
        >
          {ar ? "أوافق" : "Accept"}
        </button>
        <button
          onClick={() => decide(false)}
          className="rounded-md border border-border px-4 py-2 text-sm text-cream hover:border-gold hover:text-gold"
        >
          {ar ? "أرفض" : "Decline"}
        </button>
      </div>
    </div>
  );
}
