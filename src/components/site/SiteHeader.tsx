import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Languages, LayoutDashboard, LogOut, Building2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { BmkLogo } from "@/components/site/BmkLogo";
import { NotificationsBell } from "@/components/site/NotificationsBell";
import { ThemeSwitcher } from "@/components/site/ThemeSwitcher";
import { usePageVisibility, useIsAdmin } from "@/hooks/use-page-visibility";


export function SiteHeader() {
  const { t, lang, toggle } = useLang();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  // Primary links shown on desktop nav — kept focused to avoid confusion with real product features.
  const primaryLinks = [
    { to: "/", label: t.nav.home },
    user
      ? ({ to: "/journey", label: lang === "ar" ? "رحلتي" : "My journey" } as const)
      : ({ to: "/assessment", label: lang === "ar" ? "ابدأ هنا" : "Start here" } as const),
    { to: "/career-paths", label: t.nav.paths },
    { to: "/tools", label: lang === "ar" ? "أدوات مجانية" : "Free tools" },
    { to: "/pricing", label: lang === "ar" ? "الأسعار" : "Pricing" },
  ] as const;

  // Secondary links surface only in the mobile menu.
  const secondaryLinks = [
    { to: "/simulation", label: t.nav.simulation },
    { to: "/academies", label: t.nav.academies },
    { to: "/library", label: lang === "ar" ? "المكتبة" : "Library" },
    { to: "/jobs", label: t.nav.jobs },
    ...(user ? [{ to: "/cv-builder", label: lang === "ar" ? "صانع السيرة" : "CV Builder" } as const] : []),
    { to: "/about", label: t.nav.about },
    { to: "/for-organizations", label: t.nav.organizations },
  ] as const;

  // Hide links to pages an admin turned off (admins keep seeing everything).
  const { isHidden } = usePageVisibility();
  const isAdmin = useIsAdmin();
  const visible = <T extends { to: string }>(items: readonly T[]) =>
    isAdmin ? [...items] : items.filter((l) => !isHidden(l.to));

  const navLinks = visible(primaryLinks);
  const links = visible([...primaryLinks, ...secondaryLinks]);



  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-navy-deep/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
        <Link to="/" className="flex items-center gap-2 group">
          <BmkLogo variant="header" />
          <span className="hidden sm:inline font-display text-sm md:text-base font-bold tracking-tight text-cream truncate max-w-[180px] md:max-w-none">
            {lang === "ar" ? "محاكاة المسارات المهنية" : "Career Simulation"}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 text-sm">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="px-3 py-2 rounded-md text-cream/80 hover:text-gold hover:bg-white/5 transition-colors"
              activeProps={{ className: "text-gold bg-white/5" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://bmknexus.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-gold/60 px-2.5 py-1.5 text-xs font-semibold text-gold hover:bg-gold/10 transition-colors"
            aria-label={lang === "ar" ? "الانتقال إلى منصة BMK Nexus" : "Go to BMK Nexus"}
            title={lang === "ar" ? "الانتقال إلى منصة BMK Nexus" : "Go to BMK Nexus"}
          >
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">BMK Nexus</span>
          </a>
          <button
            onClick={toggle}
            className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 text-xs font-medium text-cream/90 hover:border-gold hover:text-gold transition-colors"
            aria-label="Toggle language"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === "ar" ? "EN" : "عربي"}
          </button>
          <ThemeSwitcher />
          {loading ? (
            <span aria-busy="true" className="inline-flex items-center rounded-md border border-border/60 px-3 py-1.5 text-xs text-cream/60">…</span>
          ) : user ? (
            <>
              <NotificationsBell />
              <Link
                to="/dashboard"
                className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-gold/60 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold/10"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                {lang === "ar" ? "لوحتي" : "Dashboard"}
              </Link>
              <Link
                to="/profile"
                className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 text-xs text-cream/90 hover:border-gold hover:text-gold"
              >
                {lang === "ar" ? "ملفي" : "Profile"}
              </Link>
              <button
                onClick={signOut}
                className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-border/60 px-3 py-1.5 text-xs text-cream/90 hover:border-gold hover:text-gold"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              search={{ mode: "signup", redirect: "/onboarding" }}
              className="inline-flex items-center rounded-md bg-gold px-3 md:px-4 py-1.5 text-xs md:text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors whitespace-nowrap"
            >
              {lang === "ar" ? "ابدأ مجاناً" : "Start free"}
            </Link>
          )}
          <button
            className="lg:hidden p-2 text-cream"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-border/40 bg-navy-deep/95 px-4 py-3 flex flex-col gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-cream/90 hover:bg-white/5"
              activeProps={{ className: "text-gold" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
          <a
            href="https://bmknexus.com"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md font-semibold text-gold hover:bg-white/5"
          >
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {lang === "ar" ? "الانتقال إلى منصة BMK Nexus" : "Go to BMK Nexus"}
          </a>
          {user ? (
            <>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-md border border-border/60 px-3 py-2">
                <span className="text-sm text-cream/90">{lang === "ar" ? "إعدادات المظهر والثيم" : "Appearance and theme settings"}</span>
                <ThemeSwitcher />
              </div>
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                className="rounded-md border border-border/60 px-4 py-2 text-center text-sm text-cream"
              >
                {lang === "ar" ? "إعداداتي الشخصية" : "My personal settings"}
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-md border border-gold/60 px-4 py-2 text-center text-sm font-semibold text-gold"
              >
                {lang === "ar" ? "لوحتي" : "Dashboard"}
              </Link>
              <button
                onClick={() => {
                  setOpen(false);
                  void signOut();
                }}
                className="rounded-md border border-border/60 px-4 py-2 text-sm text-cream"
              >
                {lang === "ar" ? "تسجيل الخروج" : "Sign out"}
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-md bg-gold px-4 py-2 text-center text-sm font-semibold text-navy-deep"
            >
              {lang === "ar" ? "تسجيل الدخول" : "Sign in"}
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
