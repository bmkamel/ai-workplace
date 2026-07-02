import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bug, RefreshCw, Trash2, Copy, Power } from "lucide-react";
import { PageHeader, Section } from "@/components/site/Section";
import { getTelemetryLog, clearTelemetryLog } from "@/lib/client-telemetry";
import { isDiagEnabled, setDiagEnabled } from "@/components/diagnostics/DiagOverlay";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/diagnostics")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Diagnostics — BMK / وضع التشخيص" },
      { name: "description", content: "View recorded errors and their context for easier follow-up." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: DiagnosticsPage,
});

const COPY = {
  ar: {
    title: "وضع التشخيص",
    subtitle: "عرض الأخطاء المسجَّلة لحظياً مع سياقها — يعمل محلياً على متصفحك بدون استدعاءات AI.",
    modeOn: "مُفعَّل", modeOff: "مُعطَّل",
    mode: "وضع التشخيص:",
    hint: "عند التفعيل يظهر زر عائم في كل صفحة يعرض عدّاد الأخطاء ومعلومات السياق.",
    enable: "تفعيل", disable: "إيقاف",
    sysInfo: "معلومات النظام",
    errors: "الأخطاء المسجَّلة",
    refresh: "تحديث", copyReport: "نسخ التقرير", clear: "مسح",
    empty: "لا توجد أخطاء مسجَّلة في هذه الجلسة.",
    footer: "هذا الوضع يعمل بالكامل في متصفحك (sessionStorage / localStorage) ولا يستهلك أي credits. يمكنك أيضاً تفعيله بإضافة",
    footerSuffix: "لأي رابط.",
  },
  en: {
    title: "Diagnostics",
    subtitle: "View recorded errors in real time with context — runs locally in your browser, no AI calls.",
    modeOn: "On", modeOff: "Off",
    mode: "Diagnostics mode:",
    hint: "When on, a floating badge appears on every page showing the error count and context.",
    enable: "Enable", disable: "Disable",
    sysInfo: "System info",
    errors: "Recorded errors",
    refresh: "Refresh", copyReport: "Copy report", clear: "Clear",
    empty: "No errors recorded in this session.",
    footer: "This mode runs entirely in your browser (sessionStorage / localStorage) and consumes no credits. You can also enable it by appending",
    footerSuffix: "to any URL.",
  },
};

function DiagnosticsPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const [enabled, setEnabled] = useState(false);
  const [events, setEvents] = useState<ReturnType<typeof getTelemetryLog>>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setEnabled(isDiagEnabled());
    setEvents(getTelemetryLog());
  }, [tick]);

  const sysInfo = typeof window !== "undefined" ? {
    href: window.location.href,
    route: window.location.pathname,
    viewport: `${window.innerWidth}×${window.innerHeight}`,
    dpr: String(window.devicePixelRatio),
    language: navigator.language,
    ua: navigator.userAgent,
    online: String(navigator.onLine),
    cookieEnabled: String(navigator.cookieEnabled),
    timestamp: new Date().toISOString(),
  } : {};

  const report = {
    enabledAt: new Date().toISOString(),
    system: sysInfo,
    eventsCount: events.length,
    events,
  };

  return (
    <div dir={dir}>
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <Section>
        <div className={`rounded-2xl border p-4 flex items-center justify-between gap-4 ${
          enabled ? "border-amber-500/40 bg-amber-500/10" : "border-border bg-card/40"
        }`}>
          <div className="flex items-center gap-3">
            <Bug className={`h-5 w-5 ${enabled ? "text-amber-300" : "text-muted-foreground"}`} />
            <div>
              <div className="font-medium text-foreground">
                {c.mode} {enabled ? c.modeOn : c.modeOff}
              </div>
              <div className="text-xs text-muted-foreground">{c.hint}</div>
            </div>
          </div>
          <button
            onClick={() => { setDiagEnabled(!enabled); setEnabled(!enabled); }}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm border ${
              enabled
                ? "border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
            }`}
          >
            <Power className="h-4 w-4" />
            {enabled ? c.disable : c.enable}
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-card/40 p-4">
          <h3 className="font-semibold mb-3 text-foreground">{c.sysInfo}</h3>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
            {Object.entries(sysInfo).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-border/40 py-1">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-mono text-foreground/90 truncate" dir="ltr">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h3 className="font-semibold text-foreground">
              {c.errors} <span className="text-muted-foreground text-xs">({events.length})</span>
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setTick((t) => t + 1)}
                className="inline-flex items-center gap-1 text-xs rounded border border-border px-2 py-1 hover:bg-muted/30"
              >
                <RefreshCw className="h-3.5 w-3.5" /> {c.refresh}
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(JSON.stringify(report, null, 2)); }}
                className="inline-flex items-center gap-1 text-xs rounded border border-border px-2 py-1 hover:bg-muted/30"
              >
                <Copy className="h-3.5 w-3.5" /> {c.copyReport}
              </button>
              <button
                onClick={() => { clearTelemetryLog(); setEvents([]); }}
                className="inline-flex items-center gap-1 text-xs rounded border border-red-500/40 text-red-300 px-2 py-1 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> {c.clear}
              </button>
            </div>
          </div>
          {events.length === 0 ? (
            <div className="text-sm text-muted-foreground py-6 text-center">{c.empty}</div>
          ) : (
            <div className="space-y-2">
              {events.slice().reverse().map((ev, i) => (
                <details key={i} className="rounded-lg border border-border bg-background/40 p-3">
                  <summary className="cursor-pointer text-sm flex items-center justify-between gap-2">
                    <span className="font-medium text-amber-300">{ev.kind}</span>
                    <span className="text-[11px] text-muted-foreground" dir="ltr">{ev.at}</span>
                  </summary>
                  <div className="mt-2 text-xs space-y-1">
                    <div><span className="text-muted-foreground">message:</span> <span className="font-mono">{ev.message}</span></div>
                    <div><span className="text-muted-foreground">route:</span> <span className="font-mono" dir="ltr">{ev.route}</span></div>
                    {ev.url && <div><span className="text-muted-foreground">url:</span> <span className="font-mono break-all" dir="ltr">{ev.url}</span></div>}
                    {ev.stack && (
                      <pre className="mt-2 overflow-auto rounded bg-zinc-950/60 p-2 text-[10px] leading-relaxed" dir="ltr">{ev.stack}</pre>
                    )}
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          {c.footer} <code className="font-mono">?diag=1</code> {c.footerSuffix}
        </p>
      </Section>
    </div>
  );
}
