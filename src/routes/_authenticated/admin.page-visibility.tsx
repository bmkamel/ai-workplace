import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, RefreshCw, ShieldAlert, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLang } from "@/i18n/LanguageProvider";
import { useDocumentVisibility, useIsRealAdmin, usePreviewAsUser } from "@/hooks/use-page-visibility";
import {
  listPageVisibility,
  updatePageVisibility,
  bulkUpdatePageVisibility,
  syncPageVisibility,
  type PageVisibilityRow,
} from "@/lib/page-visibility.functions";

export const Route = createFileRoute("/_authenticated/admin/page-visibility")({
  component: PageVisibilityAdmin,
});

const COPY = {
  ar: {
    title: "التحكم في ظهور الصفحات",
    subtitle: "أظهر أو أخفِ أي صفحة عن المستخدمين. المدراء يرون كل الصفحات دائماً.",
    denied: "هذه الشاشة متاحة لمدراء المنصة فقط.",
    search: "ابحث بالاسم أو المسار…",
    sync: "مزامنة الصفحات الجديدة",
    showAll: "إظهار الكل",
    hideAll: "إخفاء الكل",
    visible: "ظاهرة",
    hidden: "مخفية",
    maintenance: "صيانة",
    saved: "تم الحفظ",
    added: (n: number) => (n ? `تمت إضافة ${n} صفحة جديدة` : "لا توجد صفحات جديدة"),
    counts: (v: number, t: number) => `${v} ظاهرة من ${t}`,
    previewMode: "معاينة كمستخدم عادي",
    msgTitle: "رسالة مخصصة لصفحة الصيانة",
    msgAr: "الرسالة بالعربية",
    msgEn: "الرسالة بالإنجليزية",
    backAt: "موعد العودة المتوقع (اختياري)",
    save: "حفظ الرسالة",
    previewHint: "شاهد المنصة كما يراها المستخدم العادي دون تغيير أي إعداد.",
    categories: { public: "صفحات عامة", app: "صفحات المستخدم", erp: "أنظمة ERP" } as Record<string, string>,
  },
  en: {
    title: "Page Visibility Control",
    subtitle: "Show or hide any page from users. Admins always see every page.",
    denied: "This screen is available to platform admins only.",
    search: "Search by name or path…",
    sync: "Sync new pages",
    showAll: "Show all",
    hideAll: "Hide all",
    visible: "Visible",
    hidden: "Hidden",
    maintenance: "Maintenance",
    saved: "Saved",
    added: (n: number) => (n ? `${n} new page(s) added` : "No new pages"),
    counts: (v: number, t: number) => `${v} of ${t} visible`,
    previewMode: "Preview as user",
    msgTitle: "Custom maintenance message",
    msgAr: "Arabic message",
    msgEn: "English message",
    backAt: "Expected back at (optional)",
    save: "Save message",
    previewHint: "See the platform exactly as a normal user, without changing any setting.",
    categories: { public: "Public pages", app: "User pages", erp: "ERP systems" } as Record<string, string>,
  },
};

function PageVisibilityAdmin() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const isAdmin = useIsRealAdmin();
  const { previewAsUser, setPreviewAsUser } = usePreviewAsUser();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  const tabVisible = useDocumentVisibility();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["page-visibility"],
    queryFn: () => listPageVisibility(),
  });

  // Re-read the list the moment the tab becomes visible again (bfcache, tab switch,
  // background restore) so another admin's change is never shown stale.
  useEffect(() => {
    if (tabVisible) void refetch();
  }, [tabVisible, refetch]);

  // Register any page added to the code registry since the last visit.
  useEffect(() => {
    if (!isAdmin) return;
    syncPageVisibility({})
      .then((r) => {
        if (r.added) qc.invalidateQueries({ queryKey: ["page-visibility"] });
      })
      .catch(() => {});
  }, [isAdmin, qc]);


  const rows: PageVisibilityRow[] = useMemo(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(
      (r) =>
        r.path.toLowerCase().includes(needle) ||
        r.label_en.toLowerCase().includes(needle) ||
        r.label_ar.includes(q.trim()),
    );
  }, [rows, q]);

  const grouped = useMemo(() => {
    const g: Record<string, PageVisibilityRow[]> = {};
    for (const r of filtered) (g[r.category] ??= []).push(r);
    return g;
  }, [filtered]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["page-visibility"] });

  type Patch = {
    isVisible?: boolean;
    maintenanceMode?: boolean;
    messageAr?: string | null;
    messageEn?: string | null;
    availableAt?: string | null;
  };

  async function toggle(row: PageVisibilityRow, patch: Patch) {
    try {
      await updatePageVisibility({ data: { path: row.path, ...patch } });
      toast.success(c.saved);
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  }

  async function bulk(isVisible: boolean) {
    setBusy(true);
    try {
      await bulkUpdatePageVisibility({ data: { paths: filtered.map((r) => r.path), isVisible } });
      toast.success(c.saved);
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function sync() {
    setBusy(true);
    try {
      const res = await syncPageVisibility({});
      toast.success(c.added(res.added));
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-2xl p-6" dir={dir}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              {c.title}
            </CardTitle>
            <CardDescription>{c.denied}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const visibleCount = rows.filter((r) => r.is_visible).length;

  return (
    <div className="container mx-auto max-w-5xl space-y-6 p-6" dir={dir}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-cream">{c.title}</h1>
          <p className="mt-1 text-sm text-cream/70">{c.subtitle}</p>
        </div>
        <div className="text-end">
          <span className="text-xs text-cream/60">{c.counts(visibleCount, rows.length)}</span>
          <p className="mt-1 max-w-xs text-[11px] text-cream/50">{c.previewHint}</p>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={c.search}
          className="max-w-xs"
        />
        <Button variant="outline" size="sm" onClick={sync} disabled={busy}>
          <RefreshCw className="h-4 w-4" /> {c.sync}
        </Button>
        <Button variant="outline" size="sm" onClick={() => bulk(true)} disabled={busy}>
          <Eye className="h-4 w-4" /> {c.showAll}
        </Button>
        <Button variant="outline" size="sm" onClick={() => bulk(false)} disabled={busy}>
          <EyeOff className="h-4 w-4" /> {c.hideAll}
        </Button>
        <label className="ms-auto flex items-center gap-2 rounded-md border border-gold/40 px-3 py-1.5 text-xs text-cream/90">
          <Eye className="h-3.5 w-3.5 text-gold" />
          {c.previewMode}
          <Switch checked={previewAsUser} onCheckedChange={setPreviewAsUser} />
        </label>
        {(busy || isLoading) && <Loader2 className="h-4 w-4 animate-spin text-cream/70" />}
      </div>

      {Object.entries(grouped).map(([cat, list]) => (
        <Card key={cat}>
          <CardHeader>
            <CardTitle className="text-base">{c.categories[cat] ?? cat}</CardTitle>
            <CardDescription>{list.length}</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border/60">
            {list.map((row) => (
              <div key={row.id} className="space-y-3 py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-cream">
                      {lang === "ar" ? row.label_ar : row.label_en}
                    </div>
                    <div className="truncate text-xs text-cream/60">{row.path}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-cream/80">
                      <Wrench className="h-3.5 w-3.5" />
                      {c.maintenance}
                      <Switch
                        checked={row.maintenance_mode}
                        onCheckedChange={(v) => toggle(row, { maintenanceMode: v })}
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs text-cream/80">
                      {row.is_visible ? c.visible : c.hidden}
                      <Switch
                        checked={row.is_visible}
                        onCheckedChange={(v) => toggle(row, { isVisible: v })}
                      />
                    </label>
                  </div>
                </div>
                {(!row.is_visible || row.maintenance_mode) && (
                  <MessageEditor row={row} copy={c} onSave={toggle} />
                )}
              </div>
            ))}

          </CardContent>
        </Card>
      ))}
    </div>
  );
}

type Copy = (typeof COPY)["en"];

/** Per-page maintenance copy shown to users on the blocked screen. */
function MessageEditor({
  row,
  copy,
  onSave,
}: {
  row: PageVisibilityRow;
  copy: Copy;
  onSave: (
    row: PageVisibilityRow,
    patch: { messageAr?: string | null; messageEn?: string | null; availableAt?: string | null },
  ) => Promise<void>;
}) {
  const [ar, setAr] = useState(row.message_ar ?? "");
  const [en, setEn] = useState(row.message_en ?? "");
  const [at, setAt] = useState(row.available_at ? row.available_at.slice(0, 16) : "");
  const [saving, setSaving] = useState(false);

  const dirty =
    ar !== (row.message_ar ?? "") ||
    en !== (row.message_en ?? "") ||
    at !== (row.available_at ? row.available_at.slice(0, 16) : "");

  async function save() {
    setSaving(true);
    await onSave(row, {
      messageAr: ar.trim() || null,
      messageEn: en.trim() || null,
      availableAt: at ? new Date(at).toISOString() : null,
    });
    setSaving(false);
  }

  return (
    <div className="rounded-lg border border-border/50 bg-background/30 p-3">
      <p className="mb-2 text-xs font-medium text-cream/70">{copy.msgTitle}</p>
      <div className="grid gap-2 md:grid-cols-2">
        <Input value={ar} onChange={(e) => setAr(e.target.value)} placeholder={copy.msgAr} dir="rtl" />
        <Input value={en} onChange={(e) => setEn(e.target.value)} placeholder={copy.msgEn} dir="ltr" />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="text-xs text-cream/60">{copy.backAt}</label>
        <Input
          type="datetime-local"
          value={at}
          onChange={(e) => setAt(e.target.value)}
          className="w-auto"
        />
        <Button size="sm" onClick={save} disabled={!dirty || saving}>
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {copy.save}
        </Button>
      </div>
    </div>
  );
}
