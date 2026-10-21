import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { RefreshCw, ExternalLink, BookOpen } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { listStandards } from "@/lib/standards-admin.functions";
import { filterStandards, officialStandardUrl, REGISTRY_STATUSES } from "@/lib/standards-registry";

const registryQuery = queryOptions({ queryKey: ["admin", "standards-registry"], queryFn: () => listStandards(), staleTime: 0 });

export const Route = createFileRoute("/_authenticated/admin/standards")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 200) : "",
    status: REGISTRY_STATUSES.some((status) => status === search.status) ? String(search.status) : "all",
    framework: typeof search.framework === "string" ? search.framework : "all",
  }),
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(registryQuery); },
  head: () => ({ meta: [
    { title: "BMK — Accounting Standards Registry | سجل المعايير" },
    { name: "description", content: "BMK IFRS and IPSAS registry: official sources, effective dates, superseded and future standards." },
    { property: "og:title", content: "BMK Accounting Standards Registry" },
    { property: "og:description", content: "Updated IFRS and IPSAS reference registry with effective dates and status." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminStandardsPage,
  errorComponent: RegistryError,
  notFoundComponent: () => <RegistryError />,
});

function RegistryError() {
  const { lang } = useLang();
  const router = useRouter();
  return <div role="alert" className="mx-auto max-w-3xl p-6 text-foreground">
    <h1 className="text-xl font-semibold">{lang === "ar" ? "تعذّر تحميل سجل المعايير" : "Standards registry unavailable"}</h1>
    <p className="my-3 text-muted-foreground">{lang === "ar" ? "يلزم حساب إدارة واتصال متاح لقراءة السجل." : "An admin account and an available connection are required."}</p>
    <Button variant="outline" onClick={() => { void router.invalidate(); }}><RefreshCw />{lang === "ar" ? "إعادة المحاولة" : "Retry"}</Button>
  </div>;
}

function AdminStandardsPage() {
  const { lang, dir } = useLang();
  const ar = lang === "ar";
  const { data: rows, refetch, isFetching } = useSuspenseQuery(registryQuery);
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const displayed = filterStandards(rows, filters);
  const labels: Record<string, string> = {
    active: ar ? "ساري" : "Active",
    superseded: ar ? "مستبدَل" : "Superseded",
    not_yet_effective: ar ? "لم يسرِ بعد" : "Not yet effective",
  };
  const date = (value: string | null) => value ? new Intl.DateTimeFormat(ar ? "ar-EG" : "en-GB", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`)) : (ar ? "غير محدد" : "Not specified");
  function update(key: "q" | "status" | "framework", value: string) {
    void navigate({ search: (previous) => ({ ...previous, [key]: value }), replace: true });
  }
  return <div dir={dir} className="mx-auto max-w-6xl px-4 py-8 text-foreground">
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
      <div className="min-w-0">
        <h1 className="flex items-center gap-2 font-display text-2xl"><BookOpen className="size-6 shrink-0 text-primary" />{ar ? "سجل المعايير المحاسبية" : "Accounting Standards Registry"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">IFRS · IAS · IPSAS · ISSB</p>
      </div>
      <Button variant="outline" disabled={isFetching} onClick={() => { void refetch(); }}><RefreshCw className={isFetching ? "animate-spin" : ""} />{ar ? "تحديث" : "Refresh"}</Button>
    </header>
    <dl className="mb-6 grid grid-cols-2 gap-4 border-b border-border pb-5 md:grid-cols-4">
      {["all", ...REGISTRY_STATUSES].map((status) => <div key={status}>
        <dt className="text-sm text-muted-foreground">{status === "all" ? (ar ? "إجمالي المعايير" : "Total standards") : labels[status]}</dt>
        <dd className="mt-1 text-2xl font-semibold tabular-nums">{status === "all" ? rows.length : rows.filter((row) => row.status === status).length}</dd>
      </div>)}
    </dl>
    <div className="mb-5 grid gap-3 md:grid-cols-3">
      <label className="text-sm">{ar ? "بحث" : "Search"}<input aria-label={ar ? "بحث" : "Search"} value={filters.q} onChange={(event) => update("q", event.target.value)} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-foreground" /></label>
      <label className="text-sm">{ar ? "الحالة" : "Status"}<select aria-label={ar ? "الحالة" : "Status"} value={filters.status} onChange={(event) => update("status", event.target.value)} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-foreground">
        <option value="all">{ar ? "جميع الحالات" : "All statuses"}</option>{REGISTRY_STATUSES.map((status) => <option key={status} value={status}>{labels[status]}</option>)}
      </select></label>
      <label className="text-sm">{ar ? "الإطار" : "Framework"}<select aria-label={ar ? "الإطار" : "Framework"} value={filters.framework} onChange={(event) => update("framework", event.target.value)} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-foreground">
        <option value="all">{ar ? "جميع الأطر" : "All frameworks"}</option>{Array.from(new Set(rows.map((row) => row.framework))).sort().map((framework) => <option key={framework}>{framework}</option>)}
      </select></label>
    </div>
    <p role="status" className="mb-4 text-sm text-muted-foreground">{ar ? `عرض ${displayed.length} من ${rows.length}` : `Showing ${displayed.length} of ${rows.length}`}</p>
    {displayed.length === 0 && <p className="py-8 text-muted-foreground">{ar ? "لا توجد معايير مطابقة." : "No matching standards."}</p>}
    <div className="grid gap-4 md:grid-cols-2">
      {displayed.map((row) => {
        const source = officialStandardUrl(row.official_source_url);
        return <article key={row.id} data-standard-code={row.standard_code} className="min-w-0 rounded-lg border border-border bg-card p-4 text-card-foreground">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span dir="ltr" className="font-mono text-sm font-semibold text-primary">{row.standard_code}</span>
            <span data-standard-status={row.status} className={`rounded border px-2 py-1 text-xs font-semibold ${row.status === "superseded" ? "border-destructive/40 bg-destructive/10 text-foreground" : row.status === "not_yet_effective" ? "border-primary/40 bg-primary/10 text-foreground" : "border-border bg-muted text-foreground"}`}>{labels[row.status] ?? row.status}</span>
          </div>
          <h2 className="break-words font-semibold">{ar ? row.name_ar : row.name_en}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{row.framework} · {ar ? "الإصدار" : "Version"}: {row.current_version}</p>
          <dl className="my-3 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">{ar ? "تاريخ النشر" : "Published"}</dt><dd className="mt-1">{date(row.published_date)}</dd></div>
            <div><dt className="text-muted-foreground">{row.status === "superseded" ? (ar ? "السريان التاريخي" : "Historical effective date") : (ar ? "تاريخ السريان" : "Effective date")}</dt><dd className="mt-1">{date(row.effective_date)}</dd></div>
          </dl>
          {row.status === "superseded" && <p className="mb-2 text-sm font-medium">{ar ? "معيار مستبدَل — مرجع تاريخي، وليس معيارًا ساريًا." : "Superseded standard — historical reference, not currently active."}</p>}
          {row.status === "not_yet_effective" && <p className="mb-2 text-sm font-medium">{ar ? "سريان مستقبلي — لا يُعرض كمعيار ساري حاليًا." : "Future effective date — not listed as currently active."}</p>}
          {(ar ? row.summary_ar : row.summary_en) && <p className="break-words text-sm leading-relaxed text-muted-foreground">{ar ? row.summary_ar : row.summary_en}</p>}
          {source && <Button asChild variant="link" className="mt-2 h-auto px-0"><a href={source} target="_blank" rel="noopener noreferrer"><ExternalLink />{ar ? "المصدر الرسمي" : "Official source"}</a></Button>}
        </article>;
      })}
    </div>
  </div>;
}
