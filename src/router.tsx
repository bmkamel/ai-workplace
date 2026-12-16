import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

function PendingSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12" aria-busy="true">
      <div className="h-8 w-1/3 rounded bg-muted/40 animate-pulse" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="h-32 rounded-2xl bg-muted/30 animate-pulse" />
        <div className="h-32 rounded-2xl bg-muted/30 animate-pulse" />
        <div className="h-32 rounded-2xl bg-muted/30 animate-pulse" />
      </div>
      <p role="status" className="mt-6 text-sm text-cream/60">جارٍ التحميل… / Loading…</p>
    </div>
  );
}

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: PendingSkeleton,
    defaultPendingMs: 300,
  });

  return router;
};
