import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bug, RefreshCw, Trash2, Copy, Power } from "lucide-react";
import { PageHeader, Section } from "@/components/site/Section";
import { getTelemetryLog, clearTelemetryLog } from "@/lib/client-telemetry";
import { isDiagEnabled, setDiagEnabled } from "@/components/diagnostics/DiagOverlay";

export const Route = createFileRoute("/diagnostics")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "وضع التشخيص — BMK" },
      { name: "description", content: "عرض الأخطاء المسجَّلة وسياقها لتسهيل المتابعة." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: DiagnosticsPage,
});

function DiagnosticsPage() {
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
    <>
      <PageHeader
        title="وضع التشخيص"
        subtitle="عرض الأخطاء المسجَّلة لحظياً مع سياقها — يعمل محلياً على متصفحك بدون استدعاءات AI."
      />
      <Section>
        {/* Toggle */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between gap-4 ${
          enabled ? "border-amber-500/40 bg-amber-500/10" : "border-border bg-card/40"
        }`}>
          <div className="flex items-center gap-3">
            <Bug className={`h-5 w-5 ${enabled ? "text-amber-300" : "text-muted-foreground"}`} />
            <div>
              <div className="font-medium text-foreground">
                وضع التشخيص: {enabled ? "مُفعَّل" : "مُعطَّل"}
              </div>
              <div className="text-xs text-muted-foreground">
                عند التفعيل يظهر زر عائم في كل صفحة يعرض عدّاد الأخطاء ومعلومات السياق.
              </div>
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
            {enabled ? "إيقاف" : "تفعيل"}
          </button>
        </div>

        {/* System info */}
        <div className="mt-6 rounded-xl border border-border bg-card/40 p-4">
          <h3 className="font-semibold mb-3 text-foreground">معلومات النظام</h3>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
            {Object.entries(sysInfo).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-border/40 py-1">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-mono text-foreground/90 truncate" dir="ltr">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Events */}
        <div className="mt-6 rounded-xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h3 className="font-semibold text-foreground">
              الأخطاء المسجَّلة <span className="text-muted-foreground text-xs">({events.length})</span>
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setTick((t) => t + 1)}
                className="inline-flex items-center gap-1 text-xs rounded border border-border px-2 py-1 hover:bg-muted/30"
              >
                <RefreshCw className="h-3.5 w-3.5" /> تحديث
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(JSON.stringify(report, null, 2)); }}
                className="inline-flex items-center gap-1 text-xs rounded border border-border px-2 py-1 hover:bg-muted/30"
              >
                <Copy className="h-3.5 w-3.5" /> نسخ التقرير
              </button>
              <button
                onClick={() => { clearTelemetryLog(); setEvents([]); }}
                className="inline-flex items-center gap-1 text-xs rounded border border-red-500/40 text-red-300 px-2 py-1 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> مسح
              </button>
            </div>
          </div>
          {events.length === 0 ? (
            <div className="text-sm text-muted-foreground py-6 text-center">
              لا توجد أخطاء مسجَّلة في هذه الجلسة.
            </div>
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
          هذا الوضع يعمل بالكامل في متصفحك (sessionStorage / localStorage) ولا يستهلك أي credits.
          يمكنك أيضاً تفعيله بإضافة <code className="font-mono">?diag=1</code> لأي رابط.
        </p>
      </Section>
    </>
  );
}
