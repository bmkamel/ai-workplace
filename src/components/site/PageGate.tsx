import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { EyeOff, Wrench } from "lucide-react";
import { usePageVisibility, useIsAdmin } from "@/hooks/use-page-visibility";
import { useLang } from "@/i18n/LanguageProvider";

/**
 * Blocks pages that an admin has hidden or put into maintenance mode.
 * Admins always see the real page.
 */
export function PageGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { stateFor, loading } = usePageVisibility();
  const isAdmin = useIsAdmin();
  const { lang } = useLang();

  const state = stateFor(pathname);
  if (loading || isAdmin || (!state.hidden && !state.maintenance)) return <>{children}</>;

  const maintenance = state.maintenance && !state.hidden;

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="max-w-md rounded-xl border border-border/60 bg-card/60 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          {maintenance ? <Wrench className="h-6 w-6 text-gold" /> : <EyeOff className="h-6 w-6 text-gold" />}
        </div>
        <h1 className="text-xl font-semibold text-cream">
          {maintenance
            ? lang === "ar"
              ? "الصفحة تحت الصيانة"
              : "Page under maintenance"
            : lang === "ar"
              ? "الصفحة غير متاحة حالياً"
              : "Page currently unavailable"}
        </h1>
        <p className="mt-2 text-sm text-cream/70">
          {maintenance
            ? lang === "ar"
              ? "نعمل على تحديث هذه الصفحة، عد إلينا قريباً."
              : "We're updating this page. Please check back soon."
            : lang === "ar"
              ? "تم إخفاء هذه الصفحة مؤقتاً من قبل إدارة المنصة."
              : "This page has been temporarily hidden by the platform administrators."}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
        >
          {lang === "ar" ? "العودة للرئيسية" : "Back to home"}
        </Link>
      </div>
    </div>
  );
}
