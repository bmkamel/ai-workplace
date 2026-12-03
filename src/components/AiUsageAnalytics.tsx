import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { getAiUsageAnalytics } from "@/lib/ai-providers.functions";
import type { AiFeatureStats } from "@/lib/ai-analytics";

export function AiUsageAnalytics({ ar }: { ar: boolean }) {
  const load = useServerFn(getAiUsageAnalytics);
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState<AiFeatureStats[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let off = false;
    setRows(null); setErr(null);
    load({ data: { days } }).then((r) => { if (!off) setRows(r.features); })
      .catch((e: unknown) => { if (!off) setErr(e instanceof Error ? e.message : String(e)); });
    return () => { off = true; };
  }, [days, load]);

  return (
    <section aria-labelledby="ai-usage-title" className="mb-8 rounded-lg border border-border/50 bg-card/40 p-4">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <h2 id="ai-usage-title" className="font-display text-lg font-semibold text-cream">{ar ? "استخدام ميزات الذكاء الاصطناعي" : "AI feature usage"}</h2>
        <label className="text-sm text-cream/70 flex items-center gap-2">
          {ar ? "الفترة" : "Period"}
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-md bg-background border border-border/50 px-2 py-1 text-cream">
            <option value={1}>{ar ? "24 ساعة" : "24 hours"}</option>
            <option value={7}>{ar ? "7 أيام" : "7 days"}</option>
            <option value={30}>{ar ? "30 يومًا" : "30 days"}</option>
          </select>
        </label>
      </div>
      {err && <p role="alert" className="text-sm text-red-400">{err === "Forbidden" ? (ar ? "للمسؤول فقط." : "Administrators only.") : err}</p>}
      {!rows && !err && <Loader2 className="h-5 w-5 animate-spin text-gold" />}
      {rows && rows.length === 0 && <p className="text-sm text-cream/60">{ar ? "لا توجد طلبات ذكاء اصطناعي في هذه الفترة." : "No AI requests in this period."}</p>}
      {rows && rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-cream/60">
              <tr className="border-b border-border/40">
                <th className="p-2 text-start">{ar ? "الميزة" : "Feature"}</th>
                <th className="p-2 text-end">{ar ? "الطلبات" : "Requests"}</th>
                <th className="p-2 text-end">{ar ? "ناجح" : "Succeeded"}</th>
                <th className="p-2 text-end">{ar ? "فاشل" : "Failed"}</th>
                <th className="p-2 text-end">{ar ? "نسبة النجاح" : "Success rate"}</th>
                <th className="p-2 text-end">{ar ? "متوسط الزمن" : "Avg time"}</th>
                <th className="p-2 text-end">{ar ? "زمن 95%" : "p95 time"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.feature} className="border-b border-border/20 text-cream">
                  <td className="p-2 font-mono text-xs" dir="ltr">{r.feature}</td>
                  <td className="p-2 text-end">{r.total}</td>
                  <td className="p-2 text-end text-emerald-300">{r.success}</td>
                  <td className="p-2 text-end text-red-300">{r.failed}</td>
                  <td className="p-2 text-end">{Math.round(r.successRate * 100)}%</td>
                  <td className="p-2 text-end">{r.avgLatencyMs != null ? `${(r.avgLatencyMs / 1000).toFixed(1)}s` : "—"}</td>
                  <td className="p-2 text-end">{r.p95LatencyMs != null ? `${(r.p95LatencyMs / 1000).toFixed(1)}s` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
