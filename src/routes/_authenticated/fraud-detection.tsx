import { createFileRoute } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { runFraudScan } from "@/lib/intelligence.functions";
import { toast } from "sonner";
import { ShieldAlert, Loader2, Play } from "lucide-react";

export const Route = createFileRoute("/_authenticated/fraud-detection")({
  head: () => ({ meta: [{ title: "كشف الاحتيال — BMK" }] }),
  component: FraudPage,
});

type Alert = { id: string; severity: string; rule: string; finding: string; status: string; created_at: string };

function FraudPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Alert[]>([]);
  const [busy, setBusy] = useState(false);
  const scan = useServerFn(runFraudScan);

  async function load() {
    const { data } = await supabase.from("fraud_alerts").select("id, severity, rule, finding, status, created_at").order("created_at", { ascending: false }).limit(50);
    setRows((data ?? []) as Alert[]);
  }
  useEffect(() => { load(); }, []);

  async function run() {
    setBusy(true);
    try {
      const res = await scan({ data: {} as never }) as { scanned: number; alerts: number };
      toast.success(ar ? `فحص ${res.scanned} قيد — ${res.alerts} تنبيه` : `Scanned ${res.scanned} entries — ${res.alerts} alerts`);
      load();
    } catch (e) { toastAiError(e, lang, () => run()); }
    finally { setBusy(false); }
  }

  async function resolve(id: string) {
    await supabase.from("fraud_alerts").update({ status: "resolved" }).eq("id", id);
    load();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "كاشف الاحتيال" : "Fraud Detection"}</h1>
      </div>
      <p className="text-cream/60 text-sm mb-4">{ar ? "يفحص قيود اليومية لآخر 60 يومًا بحثًا عن قيم مدوّرة، قيود غير متوازنة، ووصف مشبوه." : "Scans the last 60 days of journal entries for round-number clusters, unbalanced entries, and AI-flagged anomalies."}</p>
      <button disabled={busy} onClick={run} className="mb-6 inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} {ar ? "تشغيل الفحص" : "Run Scan"}
      </button>

      <div className="space-y-2">
        {rows.map((a) => (
          <div key={a.id} className={`rounded-xl border p-4 ${a.status === "resolved" ? "border-border/30 bg-card/20 opacity-60" : a.severity === "high" ? "border-red-500/40 bg-red-500/5" : a.severity === "medium" ? "border-amber-500/40 bg-amber-500/5" : "border-border/40 bg-card/40"}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs rounded px-2 py-0.5 ${a.severity === "high" ? "bg-red-500/20 text-red-300" : a.severity === "medium" ? "bg-amber-500/20 text-amber-300" : "bg-cream/10 text-cream/70"}`}>{a.severity}</span>
                  <span className="text-xs font-mono text-gold">{a.rule}</span>
                </div>
                <p className="text-sm text-cream/90 mt-1">{a.finding}</p>
              </div>
              {a.status !== "resolved" && (
                <button onClick={() => resolve(a.id)} className="text-xs rounded border border-border/40 px-2 py-1 text-cream/70 hover:text-gold hover:border-gold">{ar ? "إغلاق" : "Resolve"}</button>
              )}
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا تنبيهات — شغّل الفحص" : "No alerts — run a scan"}</p>}
      </div>
    </div>
  );
}
