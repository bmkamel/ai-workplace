import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Clock, EyeOff, Home, RefreshCw, Wrench } from "lucide-react";
import { usePageVisibility, useIsAdmin, useAdminStatus, type PageState } from "@/hooks/use-page-visibility";
import { useLang } from "@/i18n/LanguageProvider";

/**
 * Blocks pages that an admin has hidden or put into maintenance mode,
 * showing a clear per-page maintenance screen with a retry option.
 * Admins always see the real page.
 */
export function PageGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/admin.")) {
    return <AdminOnly>{children}</AdminOnly>;
  }
  return <VisibilityGate pathname={pathname}>{children}</VisibilityGate>;
}

/**
 * UI guard for admin screens. Data stays protected server-side (admin checks in
 * server functions + RLS); this stops non-admins from seeing admin screens at all.
 */
function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin, loading } = useAdminStatus();
  const { lang, dir } = useLang();
  if (loading) return <div className="min-h-[50vh]" aria-busy="true" />;
  if (isAdmin) return <>{children}</>;
  const ar = lang === "ar";
  return (
    <div dir={dir} className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div role="alert" className="max-w-md rounded-2xl border border-border/60 bg-card/70 p-8 text-center">
        <h1 className="text-xl font-bold text-cream">{ar ? "هذه الصفحة للإدارة فقط" : "Admins only"}</h1>
        <p className="mt-2 text-sm text-cream/70">
          {ar ? "ليست لديك صلاحية الوصول إلى هذه الصفحة." : "You don't have permission to view this page."}
        </p>
        <Link to="/dashboard" className="mt-5 inline-flex rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep">
          {ar ? "العودة إلى لوحتي" : "Back to my dashboard"}
        </Link>
      </div>
    </div>
  );
}

function VisibilityGate({ pathname, children }: { pathname: string; children: ReactNode }) {
  const { stateFor, loading } = usePageVisibility();
  const isAdmin = useIsAdmin();

  const state = stateFor(pathname);
  if (loading || isAdmin || (!state.hidden && !state.maintenance)) return <>{children}</>;

  return <MaintenanceScreen state={state} />;
}

function useCountdown(iso: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!iso) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [iso]);
  if (!iso) return null;
  const diff = new Date(iso).getTime() - now;
  if (Number.isNaN(diff) || diff <= 0) return null;
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return { h, m, s };
}

function MaintenanceScreen({ state }: { state: PageState }) {
  const { lang, dir } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const qc = useQueryClient();
  const [retrying, setRetrying] = useState(false);
  const left = useCountdown(state.availableAt);

  const maintenance = state.maintenance;
  const pageName = state.label ? (ar ? state.label.ar : state.label.en) : null;
  const custom = (ar ? state.messageAr : state.messageEn)?.trim() || null;

  async function retry() {
    setRetrying(true);
    await qc.invalidateQueries({ queryKey: ["page-visibility"] });
    await router.invalidate();
    setTimeout(() => setRetrying(false), 600);
  }

  const title = maintenance
    ? ar
      ? "هذه الصفحة تحت الصيانة"
      : "This page is under maintenance"
    : ar
      ? "هذه الصفحة غير متاحة حالياً"
      : "This page is currently unavailable";

  const fallback = maintenance
    ? ar
      ? "نقوم بتحديث هذه الصفحة لتحسين تجربتك. يرجى المحاولة مرة أخرى بعد قليل."
      : "We're updating this page to improve your experience. Please try again shortly."
    : ar
      ? "تم إيقاف هذه الصفحة مؤقتاً من قبل إدارة المنصة. باقي أقسام المنصة تعمل بشكل طبيعي."
      : "This page has been temporarily turned off by the platform team. The rest of the platform works normally.";

  return (
    <div dir={dir} className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-border/60 bg-card/70 p-8 text-center shadow-lg backdrop-blur">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 ring-1 ring-gold/30">
          {maintenance ? (
            <Wrench className="h-7 w-7 animate-pulse text-gold" />
          ) : (
            <EyeOff className="h-7 w-7 text-gold" />
          )}
        </div>

        {pageName && (
          <p className="mb-1 text-xs uppercase tracking-widest text-cream/50">{pageName}</p>
        )}
        <h1 className="text-2xl font-bold text-cream">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-cream/70">
          {custom ?? fallback}
        </p>

        {left && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/40 px-4 py-2 text-sm text-cream/80">
            <Clock className="h-4 w-4 text-gold" />
            {ar ? "المتوقع عودتها خلال" : "Expected back in"}{" "}
            <span className="font-mono font-semibold text-cream">
              {String(left.h).padStart(2, "0")}:{String(left.m).padStart(2, "0")}:
              {String(left.s).padStart(2, "0")}
            </span>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            disabled={retrying}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep transition hover:bg-gold-soft disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`} />
            {ar ? "إعادة المحاولة" : "Try again"}
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-md border border-border/60 px-4 py-2 text-sm font-medium text-cream/85 transition hover:bg-muted/40"
          >
            <Home className="h-4 w-4" />
            {ar ? "العودة للرئيسية" : "Back to home"}
          </Link>
        </div>

        <p className="mt-5 text-xs text-cream/45">
          {ar
            ? "إن استمرت المشكلة، تواصل مع فريق الدعم عبر صفحة اتصل بنا."
            : "If this keeps happening, reach the support team from the contact page."}
        </p>
      </div>
    </div>
  );
}
