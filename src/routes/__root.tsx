import { readInitialLanguage } from "@/i18n/language-preference";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  useRouterState,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { ThemeProvider } from "@/i18n/ThemeProvider";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { installClientTelemetry } from "@/lib/client-telemetry";
import { trackPageview } from "@/lib/analytics";
import { DiagOverlay } from "@/components/diagnostics/DiagOverlay";
import { SelectionReader } from "@/components/tts/SelectionReader";
import { PageGate } from "@/components/site/PageGate";
import { PreviewModeBanner } from "@/components/site/PreviewModeBanner";
import { AnalyticsConsentBanner } from "@/components/site/AnalyticsConsentBanner";
import { PublicAssistant } from "@/components/site/PublicAssistant";
import { safeInternalPath } from "@/lib/graduate-journey";
import { LEGAL_VERSION } from "@/data/legal";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-gold font-display">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-cream">Page not found / الصفحة غير موجودة</h2>
        <p className="mt-2 text-sm text-cream/70">
          The page you're looking for doesn't exist or has been moved. / الصفحة المطلوبة غير موجودة أو تغير رابطها.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
          >
            Go home / الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error: rawError, reset }: { error: unknown; reset: () => void }) {
  const error = rawError instanceof Error ? rawError : new Error(String(rawError));
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-cream">This page didn't load / تعذر تحميل الصفحة</h1>
        <p className="mt-2 text-sm text-cream/70">
          Something went wrong. Try again or head home. / حدث خطأ؛ أعد المحاولة أو عد للرئيسية.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep"
          >
            Try again / إعادة المحاولة
          </button>
          <a
            href="/"
            className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-cream"
          >
            Go home / الرئيسية
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => ({ initialLanguage: readInitialLanguage() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BMK | AI Career Simulation for Accountants & Finance" },
      {
        name: "description",
        content:
          "Build real-world experience before your first job. Work inside AI-powered virtual companies and master ERP, accounting, IFRS, IPSAS and finance skills.",
      },
      { name: "author", content: "BMK" },
      { name: "google-site-verification", content: "4G57niOyvbrdji0dqFNP0-xZewoqOPEFA-1vwVMr4xM" },
      { property: "og:site_name", content: "BMK" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#F6F8FC" },

    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Cairo:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=DM+Serif+Display:ital@0;1&family=Fira+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap",
      },
    ],
    scripts: [
      {
        // Runs before first paint: apply the saved theme (or the light
        // Nexus default) so there is no dark flash while React hydrates.
        children:
          "(function(){try{var t=localStorage.getItem('bmk-theme-v3');var ok=['bmk-nexus-light','bmk-navy-gold','sunrise-coral','royal-navy','midnight-indigo','emerald-prestige','noir-gold','ocean-deep','charcoal-ember','cloud-white','sunset-blaze','warm-sand','sage-cream','paper-ink'];document.documentElement.setAttribute('data-theme',ok.indexOf(t)>=0?t:'bmk-nexus-light');}catch(e){document.documentElement.setAttribute('data-theme','bmk-nexus-light');}})();",
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "BMK",
          description:
            "Arabic platform for professional simulation and practical training for accountants and finance professionals.",
          slogan: "From Learning to Professional Experience",
          url: "https://careersimulation.org",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "BMK",
          alternateName: "BMK Career Simulation",
          url: "https://careersimulation.org",
          inLanguage: ["ar", "en"],
          description:
            "AI-powered career simulation platform for accounting and finance professionals.",
          publisher: { "@type": "Organization", name: "BMK", url: "https://careersimulation.org" },
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const initialLanguage = Route.useMatch({ shouldThrow: false })?.loaderData?.initialLanguage ?? "ar";
  return (
    <html lang={initialLanguage} dir={initialLanguage === "ar" ? "rtl" : "ltr"} data-theme="bmk-nexus-light" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) window.scrollTo({ top: 0 });
  }, [pathname]);
  const { queryClient } = Route.useRouteContext();
  const { initialLanguage } = Route.useLoaderData();
  const router = useRouter();

  useEffect(() => {
    installClientTelemetry();
    trackPageview(window.location.pathname);
    try {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref && /^[0-9a-f-]{36}\.[0-9a-f]{32}$/i.test(ref)) localStorage.setItem("bmk:ref", ref);
    } catch { /* ignore */ }
    // Guarded: without Supabase env (CI smoke, misconfigured deploy) the
    // client throws on first touch; public pages must still render instead
    // of dying in this effect with a console error on every route.
    let sub: { subscription: { unsubscribe: () => void } } | undefined;
    try {
      sub = supabase.auth.onAuthStateChange((event, session) => {
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
        // OAuth signup returns to the origin: record the consent versions
        // the learner accepted before redirecting, and continue to the
        // intended first journey step instead of stranding them at home.
        if (event === "SIGNED_IN" && session?.user) {
          try {
            const consentRaw = localStorage.getItem("bmk_terms_consent");
            const pending = safeInternalPath(localStorage.getItem("bmk_post_auth_redirect"));
            if (consentRaw && !session.user.user_metadata?.terms_version) {
              const consent = JSON.parse(consentRaw) as { version?: string; accepted_at?: string };
              if (consent.version === LEGAL_VERSION) {
                void supabase.auth.updateUser({
                  data: {
                    terms_version: LEGAL_VERSION,
                    privacy_version: LEGAL_VERSION,
                    refund_policy_version: LEGAL_VERSION,
                    terms_accepted_at: consent.accepted_at ?? new Date().toISOString(),
                  },
                });
              }
            }
            if (pending && window.location.pathname === "/") {
              localStorage.removeItem("bmk_post_auth_redirect");
              void router.navigate({ to: pending, replace: true });
            }
          } catch { /* pending-auth recovery is best effort */ }
        }
      }).data;
    } catch { /* Supabase not configured in this environment */ }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
    }
    if ("caches" in window) {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
    }
    const onPreloadError = () => {
      if (sessionStorage.getItem("bmk:chunk-reload")) return;
      sessionStorage.setItem("bmk:chunk-reload", "1");
      window.location.reload();
    };
    window.addEventListener("vite:preloadError", onPreloadError);
    const reloadTimer = setTimeout(() => sessionStorage.removeItem("bmk:chunk-reload"), 10000);
    return () => {
      sub?.subscription.unsubscribe();
      clearTimeout(reloadTimer);
      window.removeEventListener("vite:preloadError", onPreloadError);
    };
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider initialLanguage={initialLanguage}>
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">
              <PageGate>
                <Outlet />
              </PageGate>
            </main>

            <SiteFooter />
          </div>
          <Toaster />
          <PreviewModeBanner />
          <AnalyticsConsentBanner />
          <PublicAssistant />
          <DiagOverlay />
          <SelectionReader />
        </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
