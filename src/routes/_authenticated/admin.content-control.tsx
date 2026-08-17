import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import {
  listContent,
  saveContent,
  bulkContentAction,
  listContentActivity,
  CONTENT_TYPES,
  type ContentItem,
} from "@/lib/content-control.functions";
import {
  getContentHealth,
  runSeoScan,
  getAutomationSettings,
  updateAutomationSettings,
  type HealthStats,
  type AutomationSettings,
} from "@/lib/seo-admin.functions";
import { listUpdateQueue, reviewQueueItem, type QueueRow } from "@/lib/standards-admin.functions";

export const Route = createFileRoute("/_authenticated/admin/content-control")({
  head: () => ({ meta: [{ title: "مركز التحكم بالمحتوى — BMK" }, { name: "robots", content: "noindex" }] }),
  component: ContentControlPage,
});

type Tab = "catalog" | "health" | "queue" | "automation" | "activity";

function ContentControlPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [tab, setTab] = useState<Tab>("catalog");

  const fetchContent = useServerFn(listContent);
  const save = useServerFn(saveContent);
  const bulk = useServerFn(bulkContentAction);
  const health = useServerFn(getContentHealth);
  const scan = useServerFn(runSeoScan);
  const queueFn = useServerFn(listUpdateQueue);
  const reviewFn = useServerFn(reviewQueueItem);
  const settingsFn = useServerFn(getAutomationSettings);
  const saveSettingsFn = useServerFn(updateAutomationSettings);
  const activityFn = useServerFn(listContentActivity);

  const [items, setItems] = useState<ContentItem[]>([]);
  const [stats, setStats] = useState<HealthStats | null>(null);
  const [queue, setQueue] = useState<QueueRow[]>([]);
  const [settings, setSettings] = useState<AutomationSettings | null>(null);
  const [activity, setActivity] = useState<{ id: string; action: string; old_status: string | null; new_status: string | null; created_at: string }[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [denied, setDenied] = useState(false);
  const [newType, setNewType] = useState<string>("article");
  const [newSlug, setNewSlug] = useState("");

  useEffect(() => {
    fetchContent()
      .then((r) => setItems(r))
      .catch(() => setDenied(true));
    health().then(setStats).catch(() => {});
  }, [fetchContent, health]);

  useEffect(() => {
    if (tab === "queue") queueFn().then(setQueue).catch(() => {});
    if (tab === "automation") settingsFn().then(setSettings).catch(() => {});
    if (tab === "activity") activityFn().then((r) => setActivity(r)).catch(() => {});
  }, [tab, queueFn, settingsFn, activityFn]);

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (!typeFilter || i.content_type === typeFilter) &&
          (!statusFilter || i.status === statusFilter) &&
          (!search ||
            `${i.title_ar} ${i.title_en} ${i.slug}`.toLowerCase().includes(search.toLowerCase())),
      ),
    [items, typeFilter, statusFilter, search],
  );

  async function refresh() {
    setItems(await fetchContent());
    setSelected(new Set());
  }

  async function doBulk(action: Parameters<typeof bulk>[0]["data"]["action"]) {
    if (selected.size === 0) return;
    if (!window.confirm(ar ? `تأكيد تنفيذ الإجراء على ${selected.size} عنصر؟` : `Apply to ${selected.size} items?`)) return;
    try {
      await bulk({ data: { ids: [...selected], action } });
      toast.success(ar ? "تم التنفيذ" : "Done");
      await refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function toggleField(item: ContentItem, field: keyof ContentItem) {
    try {
      const updated = await save({ data: { id: item.id, patch: { [field]: !item[field] } as Partial<ContentItem> } });
      setItems((prev) => prev.map((p) => (p.id === item.id ? updated : p)));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function createItem() {
    if (!newSlug.trim()) return;
    try {
      await save({ data: { patch: { content_type: newType, slug: newSlug.trim(), status: "draft" } } });
      setNewSlug("");
      toast.success(ar ? "أُنشئ كمسودة" : "Created as draft");
      await refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  if (denied) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-cream/70">
        {ar ? "هذه الصفحة متاحة للمشرفين فقط." : "This page is available to administrators only."}
      </div>
    );
  }

  const TABS: { id: Tab; ar: string; en: string }[] = [
    { id: "catalog", ar: "المحتوى", en: "Content" },
    { id: "health", ar: "صحة المحتوى", en: "Health" },
    { id: "queue", ar: "قائمة التحديثات", en: "Update queue" },
    { id: "automation", ar: "الأتمتة", en: "Automation" },
    { id: "activity", ar: "سجل النشاط", en: "Activity" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">
        {ar ? "مركز التحكم بالمحتوى" : "Content Control Center"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "إدارة كل أنواع المحتوى: الحالة، الظهور، الفهرسة، الجدولة والأرشفة — دون حذف أي بيانات."
          : "Manage every content type: status, visibility, indexing, scheduling and archiving — nothing is ever deleted."}
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-md text-sm border ${
              tab === t.id ? "bg-gold text-navy-deep border-gold font-semibold" : "border-border/60 text-cream/80"
            }`}
          >
            {ar ? t.ar : t.en}
          </button>
        ))}
      </div>

      {tab === "catalog" && (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ar ? "بحث…" : "Search…"}
              className="rounded bg-card/40 border border-border/50 px-3 py-1.5 text-sm text-cream"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream"
            >
              <option value="">{ar ? "كل الأنواع" : "All types"}</option>
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream"
            >
              <option value="">{ar ? "كل الحالات" : "All statuses"}</option>
              {["draft", "published", "hidden", "scheduled", "archived"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {(["publish", "hide", "archive", "feature", "unfeature", "noindex"] as const).map((a) => (
              <button
                key={a}
                onClick={() => doBulk(a)}
                disabled={selected.size === 0}
                className="px-2.5 py-1 rounded border border-gold/40 text-gold text-xs disabled:opacity-40"
              >
                {a}
              </button>
            ))}
            <span className="text-xs text-cream/50 self-center">
              {selected.size} {ar ? "محدد" : "selected"}
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/50">
            <table className="w-full text-sm">
              <thead className="bg-card/50 text-cream/70 text-xs">
                <tr>
                  <th className="p-2"></th>
                  <th className="p-2 text-start">{ar ? "العنوان" : "Title"}</th>
                  <th className="p-2">{ar ? "النوع" : "Type"}</th>
                  <th className="p-2">{ar ? "الحالة" : "Status"}</th>
                  <th className="p-2">{ar ? "ظاهر" : "Visible"}</th>
                  <th className="p-2">{ar ? "مميز" : "Featured"}</th>
                  <th className="p-2">{ar ? "فهرسة" : "Index"}</th>
                  <th className="p-2">{ar ? "الرئيسية" : "Home"}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id} className="border-t border-border/40 text-cream/90">
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={selected.has(i.id)}
                        onChange={(e) => {
                          const next = new Set(selected);
                          if (e.target.checked) next.add(i.id);
                          else next.delete(i.id);
                          setSelected(next);
                        }}
                      />
                    </td>
                    <td className="p-2">
                      {(ar ? i.title_ar : i.title_en) || i.slug}
                      <div className="text-xs text-cream/40 font-mono">{i.slug}</div>
                    </td>
                    <td className="p-2 text-center text-xs">{i.content_type}</td>
                    <td className="p-2 text-center text-xs">{i.status}</td>
                    {(["is_visible", "is_featured", "search_index", "show_on_homepage"] as const).map((f) => (
                      <td key={f} className="p-2 text-center">
                        <input type="checkbox" checked={i[f]} onChange={() => toggleField(i, f)} />
                      </td>
                    ))}
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-cream/50">
                      {ar ? "لا يوجد محتوى بعد — أنشئ عنصرًا أدناه." : "No content yet — create an item below."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream"
            >
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <input
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder={ar ? "المعرف (slug)" : "slug"}
              className="rounded bg-card/40 border border-border/50 px-3 py-1.5 text-sm text-cream"
            />
            <button onClick={createItem} className="px-3 py-1.5 rounded bg-gold text-navy-deep text-sm font-semibold">
              {ar ? "إنشاء مسودة" : "Create draft"}
            </button>
          </div>
        </>
      )}

      {tab === "health" && (
        <div>
          <button
            onClick={async () => {
              try {
                const r = await scan();
                toast.success(ar ? `تم فحص ${r.scanned} عنصر` : `Scanned ${r.scanned} items`);
                setStats(await health());
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}
            className="mb-4 px-3 py-1.5 rounded bg-gold text-navy-deep text-sm font-semibold"
          >
            {ar ? "تشغيل فحص SEO" : "Run SEO scan"}
          </button>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats &&
              (
                [
                  ["total", ar ? "الإجمالي" : "Total"],
                  ["fresh", ar ? "محدّث" : "Fresh"],
                  ["needsReview", ar ? "يحتاج مراجعة" : "Needs review"],
                  ["outdated", ar ? "قديم" : "Outdated"],
                  ["missingSources", ar ? "بدون مصدر" : "Missing sources"],
                  ["pendingUpdates", ar ? "تحديثات معلقة" : "Pending updates"],
                  ["standardsMonitored", ar ? "معايير مراقبة" : "Standards monitored"],
                  ["openFindings", ar ? "ملاحظات SEO مفتوحة" : "Open SEO findings"],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className="rounded-xl border border-gold/25 bg-card/40 p-4">
                  <div className="text-2xl font-bold text-gold">{stats[k] as number}</div>
                  <div className="text-xs text-cream/70 mt-1">{label}</div>
                </div>
              ))}
          </div>
          {stats?.lastRunAt && (
            <p className="text-xs text-cream/50 mt-3">
              {ar ? "آخر تشغيل تلقائي: " : "Last automated run: "}
              {new Date(stats.lastRunAt).toLocaleString(ar ? "ar" : "en")}
            </p>
          )}
        </div>
      )}

      {tab === "queue" && (
        <div className="space-y-3">
          {queue.map((q) => (
            <div key={q.id} className="rounded-xl border border-border/50 bg-card/40 p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                <span className="font-mono text-gold">{q.standard_code ?? "—"}</span>
                <span className="text-cream/50">{q.priority}</span>
                <span className="text-cream/50">{q.risk_level}</span>
                <span className="text-cream/50">{q.status}</span>
              </div>
              <p className="text-sm text-cream/90">{ar ? q.reason_ar : q.reason_en}</p>
              {q.source_url && (
                <a href={q.source_url} target="_blank" rel="noreferrer" className="text-xs text-gold underline">
                  {ar ? "المصدر الرسمي" : "Official source"}
                </a>
              )}
              {q.status === "pending" && (
                <div className="flex gap-2 mt-3">
                  {(["approve", "reject", "publish"] as const).map((a) => (
                    <button
                      key={a}
                      onClick={async () => {
                        try {
                          await reviewFn({ data: { id: q.id, action: a } });
                          setQueue(await queueFn());
                        } catch (e) {
                          toast.error((e as Error).message);
                        }
                      }}
                      className="px-2.5 py-1 rounded border border-gold/40 text-gold text-xs"
                    >
                      {a}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {queue.length === 0 && <div className="text-cream/50 text-sm">{ar ? "لا توجد تحديثات معلقة." : "No pending updates."}</div>}
        </div>
      )}

      {tab === "automation" && settings && (
        <div className="space-y-2 max-w-xl">
          {(
            [
              ["weekly_content_review", ar ? "المراجعة الأسبوعية للمحتوى" : "Weekly content review"],
              ["standards_monitoring", ar ? "مراقبة المعايير" : "Standards monitoring"],
              ["low_risk_auto_updates", ar ? "تحديثات تلقائية منخفضة المخاطر" : "Low-risk auto updates"],
              ["auto_publish_standards", ar ? "نشر تلقائي لتغييرات المعايير" : "Auto-publish standards changes"],
              ["auto_translation", ar ? "الترجمة التلقائية" : "Auto translation"],
              ["seo_improvements", ar ? "تحسينات SEO" : "SEO improvements"],
              ["weekly_report", ar ? "التقرير الأسبوعي" : "Weekly report"],
              ["notifications", ar ? "الإشعارات" : "Notifications"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex items-center justify-between rounded-lg border border-border/50 bg-card/40 px-4 py-2.5 text-sm text-cream/90">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={settings[k]}
                onChange={async (e) => {
                  const next = { ...settings, [k]: e.target.checked };
                  setSettings(next);
                  try {
                    await saveSettingsFn({ data: { [k]: e.target.checked } });
                  } catch (err) {
                    toast.error((err as Error).message);
                  }
                }}
              />
            </label>
          ))}
          <p className="text-xs text-cream/50">
            {ar
              ? "النشر التلقائي لتغييرات المعايير معطّل افتراضيًا — كل تغيير جوهري يمر بمراجعة المشرف."
              : "Auto-publishing standards changes is off by default — every material change goes through admin review."}
          </p>
        </div>
      )}

      {tab === "activity" && (
        <div className="rounded-xl border border-border/50 divide-y divide-border/40">
          {activity.map((a) => (
            <div key={a.id} className="p-3 text-sm text-cream/80 flex justify-between gap-3">
              <span>
                {a.action}
                {a.old_status || a.new_status ? ` · ${a.old_status ?? "—"} → ${a.new_status ?? "—"}` : ""}
              </span>
              <span className="text-xs text-cream/40">{new Date(a.created_at).toLocaleString(ar ? "ar" : "en")}</span>
            </div>
          ))}
          {activity.length === 0 && <div className="p-4 text-cream/50 text-sm">—</div>}
        </div>
      )}
    </div>
  );
}
