import { createFileRoute, Link } from "@tanstack/react-router";
import { Smartphone, ShieldCheck, KeyRound, ExternalLink } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/mobile-sso")({
  head: () => ({ meta: [{ title: "تطبيق الجوال و SSO — BMK" }] }),
  component: MobileSso,
});

function MobileSso() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-10 space-y-8">
      <header>
        <h1 className="font-display text-2xl text-cream">{ar ? "إعداد التطبيق المحمول وSSO المؤسسي" : "Mobile App & Enterprise SSO"}</h1>
        <p className="text-cream/60 text-sm mt-2">
          {ar
            ? "هاتان الميزتان تحتاجان إعدادات خارج المنصة (حسابات مطوّر، IdP). اتبع الخطوات وأضف المفاتيح من إعدادات التكاملات."
            : "These two features need out-of-platform setup (developer accounts, IdP). Follow the steps and add credentials in Integration Keys."}
        </p>
      </header>

      <section className="rounded-xl border border-border/40 bg-card/40 p-6">
        <h2 className="font-display text-cream flex items-center gap-2 mb-3"><Smartphone className="h-5 w-5 text-gold" /> Capacitor (iOS + Android)</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-cream/80 leading-relaxed">
          <li>{ar ? "ثبّت Capacitor:" : "Install Capacitor:"} <code className="text-gold">bun add @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android</code></li>
          <li>{ar ? "أضف ملف" : "Add"} <code className="text-gold">capacitor.config.ts</code> {ar ? "في جذر المشروع." : "to the project root."}</li>
          <li>{ar ? "ابن المشروع:" : "Build:"} <code className="text-gold">bun run build</code></li>
          <li>{ar ? "أضف المنصات:" : "Add platforms:"} <code className="text-gold">npx cap add ios && npx cap add android</code></li>
          <li>{ar ? "افتح في Xcode/Android Studio:" : "Open IDE:"} <code className="text-gold">npx cap open ios</code> / <code className="text-gold">npx cap open android</code></li>
          <li>{ar ? "ضع Team ID وBundle ID في" : "Set Team ID + bundle ID under"} <Link to="/admin/integrations" className="text-gold underline">/admin/integrations</Link>.</li>
        </ol>
        <p className="text-xs text-cream/50 mt-3">
          {ar
            ? "ملاحظة: نشر التطبيقات على App Store / Google Play يتطلب حسابات مطوّر مدفوعة وتوقيع رقمي يُدار داخل Xcode/Android Studio."
            : "Publishing to App Store / Google Play requires paid developer accounts; signing certificates stay inside Xcode/Android Studio."}
        </p>
      </section>

      <section className="rounded-xl border border-border/40 bg-card/40 p-6">
        <h2 className="font-display text-cream flex items-center gap-2 mb-3"><ShieldCheck className="h-5 w-5 text-gold" /> SAML SSO (Okta / Azure AD / OneLogin)</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-cream/80 leading-relaxed">
          <li>{ar ? "أنشئ تطبيق SAML في IdP الخاص بمؤسستك." : "Create a SAML app in your IdP."}</li>
          <li>{ar ? "انسخ Metadata URL وحدّد النطاقات المسموح لها." : "Copy the Metadata URL and decide which email domains to allow."}</li>
          <li>{ar ? "احفظهما في" : "Save them in"} <Link to="/admin/integrations" className="text-gold underline">/admin/integrations → okta_saml</Link>.</li>
          <li>{ar ? "ثم اطلب من المدير تفعيل SAML من إعدادات Lovable Cloud." : "Then ask the project admin to enable SAML from Lovable Cloud auth settings."}</li>
        </ol>
        <a href="https://help.okta.com/oie/en-us/content/topics/apps/aiw-saml.htm" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-gold text-sm mt-3"><ExternalLink className="h-3 w-3" /> {ar ? "دليل Okta SAML" : "Okta SAML guide"}</a>
      </section>

      <Link to="/admin/integrations" className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep">
        <KeyRound className="h-4 w-4" /> {ar ? "افتح مفاتيح التكاملات" : "Open Integration Keys"}
      </Link>
    </div>
  );
}
