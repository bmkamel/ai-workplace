import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Stethoscope, CheckCircle2, XCircle } from "lucide-react";
import { getAiDiagnostics } from "@/lib/ai-providers.functions";
import type { AiDiagnostics } from "@/lib/ai-gateway.server";

export function AiDiagnosticsPanel({ ar }: { ar: boolean }) {
  const run = useServerFn(getAiDiagnostics);
  const [busy, setBusy] = useState(false);
  const [d, setD] = useState<AiDiagnostics | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function check() {
    setBusy(true); setErr(null);
    try { setD(await run()); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-1.5 border-b border-border/30 text-sm">
      <span className="text-cream/60 min-w-0">{label}</span>
      <span className="text-cream font-medium text-end" dir="auto">{children}</span>
    </div>
  );
  const Ok = ({ ok }: { ok: boolean }) => ok
    ? <span className="inline-flex items-center gap-1 text-emerald-400"><CheckCircle2 className="h-4 w-4" />{ar ? "يعمل" : "Working"}</span>
    : <span className="inline-flex items-center gap-1 text-red-400"><XCircle className="h-4 w-4" />{ar ? "لا يعمل" : "Not working"}</span>;

  return (
    <section aria-labelledby="ai-diag-title" className="mb-6 rounded-lg border border-border/50 bg-card/40 p-4">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
        <h2 id="ai-diag-title" className="flex items-center gap-2 font-display text-lg font-semibold text-cream">
          <Stethoscope className="h-5 w-5 text-gold" />{ar ? "تشخيص الذكاء الاصطناعي" : "AI diagnostics"}
        </h2>
        <button onClick={() => void check()} disabled={busy} className="inline-flex items-center gap-2 rounded-md border border-gold/40 text-gold px-3 py-1.5 text-sm hover:bg-gold/10 disabled:opacity-50">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}{ar ? "تشغيل الفحص" : "Run check"}
        </button>
      </div>
      <p className="text-xs text-cream/50 mb-3">{ar ? "يرسل الفحص رسالة اختبار قصيرة واحدة. لا تُعرض أي مفاتيح أو أسرار." : "The check sends one short test message. No keys or secrets are shown."}</p>
      {err && <p role="alert" className="text-sm text-red-400">{err === "Forbidden" ? (ar ? "هذه اللوحة للمسؤول فقط." : "Administrators only.") : err}</p>}
      {d && (
        <div>
          <Row label={ar ? "المزوّد الأساسي" : "Primary provider"}>{d.primaryProvider ?? (ar ? "لا يوجد" : "None")}</Row>
          <Row label={ar ? "النموذج" : "Model"}>{d.primaryModel ?? "—"}</Row>
          <Row label={ar ? "ترتيب المزوّدين الفعّال" : "Active provider order"}>{d.chain.length ? d.chain.join(" → ") : (ar ? "فارغ" : "Empty")}</Row>
          <Row label={ar ? "مفتاح خدمة Lovable AI" : "Lovable AI key"}>{d.gatewayKeyConfigured ? (ar ? "مضبوط" : "Set") : (ar ? "غير مضبوط" : "Not set")}</Row>
          <Row label={ar ? "حالة الاتصال" : "Connection"}><Ok ok={d.connection.ok} />{d.connection.latencyMs != null && <span className="ms-2 text-cream/60">{d.connection.latencyMs} ms</span>}{d.connection.error && <span className="ms-2 text-red-300 text-xs">{d.connection.error}</span>}</Row>
          <Row label={ar ? "آخر 24 ساعة" : "Last 24 hours"}>{ar ? `${d.last24h.success} ناجح / ${d.last24h.error} فاشل` : `${d.last24h.success} ok / ${d.last24h.error} failed`}</Row>
          {d.last24h.lastError && <Row label={ar ? "آخر خطأ" : "Last error"}><span className="text-xs text-red-300">{d.last24h.lastError}</span></Row>}
          <p className="mt-2 text-xs text-cream/40">{ar ? "وقت الفحص: " : "Checked: "}{new Date(d.checkedAt).toLocaleString(ar ? "ar" : "en")}</p>
        </div>
      )}
    </section>
  );
}
