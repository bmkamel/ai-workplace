import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/ai-gateway-logs")({
  head: () => ({ meta: [{ title: "سجلات بوابة الذكاء — BMK" }] }),
  component: AIGatewayLogsPage,
});

type Log = { id: string; provider: string; model: string; operation: string; latency_ms: number | null; total_tokens: number | null; cost_credits: number | null; status: string; created_at: string; agent_code: string | null };

function AIGatewayLogsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [logs, setLogs] = useState<Log[]>([]);
  const [stats, setStats] = useState({ total: 0, errors: 0, tokens: 0, cost: 0 });

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("ai_gateway_logs").select("*").order("created_at", { ascending: false }).limit(200);
      const rows = (data ?? []) as Log[];
      setLogs(rows);
      setStats({
        total: rows.length,
        errors: rows.filter((r) => r.status !== "success").length,
        tokens: rows.reduce((s, r) => s + (r.total_tokens ?? 0), 0),
        cost: rows.reduce((s, r) => s + Number(r.cost_credits ?? 0), 0),
      });
    })();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "سجلات بوابة الذكاء الاصطناعي" : "AI Gateway Logs"}</h1>
      </div>

      <div className="grid sm:grid-cols-4 gap-3 mb-4 text-sm">
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "الطلبات" : "Requests"}</div><div className="text-cream font-bold text-xl">{stats.total}</div></div>
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "الأخطاء" : "Errors"}</div><div className="text-red-400 font-bold text-xl">{stats.errors}</div></div>
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "الرموز" : "Tokens"}</div><div className="text-cream font-bold text-xl">{stats.tokens.toLocaleString()}</div></div>
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "التكلفة (credits)" : "Cost (credits)"}</div><div className="text-gold font-bold text-xl">{stats.cost.toFixed(2)}</div></div>
      </div>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الوقت" : "Time"}</th>
              <th className="p-2 text-start">{ar ? "المزوّد" : "Provider"}</th>
              <th className="p-2 text-start">{ar ? "النموذج" : "Model"}</th>
              <th className="p-2 text-start">{ar ? "الوكيل" : "Agent"}</th>
              <th className="p-2 text-end">{ar ? "الرموز" : "Tokens"}</th>
              <th className="p-2 text-end">ms</th>
              <th className="p-2 text-end">{ar ? "التكلفة" : "Cost"}</th>
              <th className="p-2">{ar ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-border/30 text-cream">
                <td className="p-2 text-xs">{new Date(l.created_at).toLocaleString()}</td>
                <td className="p-2">{l.provider}</td>
                <td className="p-2 text-xs">{l.model}</td>
                <td className="p-2 text-xs">{l.agent_code ?? "—"}</td>
                <td className="p-2 text-end">{l.total_tokens ?? "—"}</td>
                <td className="p-2 text-end">{l.latency_ms ?? "—"}</td>
                <td className="p-2 text-end">{l.cost_credits == null ? "—" : Number(l.cost_credits).toFixed(3)}</td>
                <td className="p-2 text-center">
                  <span className={`px-2 py-0.5 rounded text-xs ${l.status === "success" ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"}`}>{l.status}</span>
                </td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-cream/50">{ar ? "لا سجلات" : "No logs yet"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
