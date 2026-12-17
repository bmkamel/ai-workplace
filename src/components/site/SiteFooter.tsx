import { Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import bmkLogo from "@/assets/bmk-logo.png";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  CONTACT_WHATSAPP_URL,
} from "@/lib/contact-notify";

export function SiteFooter() {
  const { t, lang } = useLang();
  const year = new Date().getFullYear();

  const links = [
    { to: "/about", label: t.nav.about },
    { to: "/career-paths", label: t.nav.paths },
    { to: "/academies", label: t.nav.academies },
    { to: "/simulation", label: t.nav.simulation },
    { to: "/assessment", label: t.nav.assessment },
    { to: "/jobs", label: t.nav.jobs },
    { to: "/library", label: t.nav.library },
    { to: "/tools", label: lang === "ar" ? "أدوات مجانية" : "Free tools" },
    { to: "/challenge", label: lang === "ar" ? "التحدي الشهري" : "Monthly challenge" },
    { to: "/for-organizations", label: t.nav.organizations },
    { to: "/contact", label: t.nav.contact },
    { to: "/intellectual-property", label: t.nav.ip },
    { to: "/terms", label: lang === "ar" ? "الشروط والأحكام" : "Terms" },
    { to: "/privacy", label: lang === "ar" ? "سياسة الخصوصية" : "Privacy" },
    { to: "/refund-policy", label: lang === "ar" ? "سياسة عدم الاسترداد" : "No-Refund Policy" },
  ] as const;

  return (
    <footer className="mt-24 border-t border-border/40 bg-navy-deep/60">
      <div className="mx-auto max-w-7xl px-4 lg:px-8 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <img
              src={bmkLogo}
              alt="BMK"
              width={36}
              height={36}
              loading="lazy"
              className="h-9 w-9 rounded-full object-cover"
            />
            <span className="font-display text-base font-bold text-cream">
              {t.footer.company}
            </span>
          </div>
          <p className="mt-4 text-sm text-cream/70 leading-relaxed">
            {t.site.tagline}
          </p>
          <p className="mt-1 text-xs text-cream/50 italic">
            {t.site.taglineEn}
          </p>
          <p className="mt-4 text-sm">
            <span className="text-cream/50">{lang === "ar" ? "البريد: " : "Email: "}</span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-cream/70 hover:text-gold transition-colors" dir="ltr">
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-2 text-sm">
            <span className="text-cream/50">{lang === "ar" ? "الهاتف: " : "Phone: "}</span>
            <a href={`tel:${CONTACT_PHONE}`} className="text-cream/70 hover:text-gold transition-colors" dir="ltr">
              {CONTACT_PHONE_DISPLAY}
            </a>
            {" · "}
            <a
              href={CONTACT_WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="text-cream/70 hover:text-gold transition-colors"
            >
              {lang === "ar" ? "واتساب" : "WhatsApp"}
            </a>
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gold uppercase tracking-wider">
            {t.footer.sections}
          </h4>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-cream/70 hover:text-gold transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gold uppercase tracking-wider">
            BMK
          </h4>
          <p className="mt-4 text-sm text-cream/70 leading-relaxed">
            {t.about.intro.slice(0, 160)}…
          </p>
        </div>
      </div>
      <div className="border-t border-border/40">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 py-4 text-xs text-cream/50 flex flex-wrap justify-between gap-2">
          <span>
            © {year} BMK. {t.footer.rights}.
          </span>
          <span>From Learning to Professional Experience</span>
        </div>
      </div>
    </footer>
  );
}
