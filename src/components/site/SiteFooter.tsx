import { Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpTrademarkNotice } from "@/components/site/ErpTrademarkNotice";
import bmkLogo from "@/assets/bmk-logo.png";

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
          <p className="mt-4 text-sm text-cream/70">
            {lang === "ar" ? "للتواصل: " : "Contact: "}
            <a href="mailto:info@careersimulation.org" dir="ltr" className="text-gold hover:underline">info@careersimulation.org</a>
          </p>
          <p className="mt-1 text-sm text-cream/70">
            {lang === "ar" ? "الهاتف: " : "Phone: "}
            <a href="tel:+971559276944" dir="ltr" className="text-gold hover:underline">+971 55 927 6944</a>
          </p>
          <p className="mt-1 text-sm text-cream/70">
            <a href="https://wa.me/971559276944" target="_blank" rel="noreferrer noopener" className="text-gold hover:underline">{lang === "ar" ? "راسلنا على واتساب" : "Message us on WhatsApp"}</a>
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 lg:px-8 pb-6">
        <ErpTrademarkNotice />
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
