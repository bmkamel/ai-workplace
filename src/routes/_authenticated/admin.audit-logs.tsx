import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/audit-logs")({
  head: () => ({ meta: [{ title: "سجل التدقيق — BMK" }] }),
  component: AuditLogsPage,
});

type Log = { id: string; actor_id: string | null; action: string; entity: string; entity_id: string | null; metadata: Record<string, unknown>; created_at: string };

function AuditLogsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [logs, setLogs] = useState<Log[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(200);
      setLogs((data ?? []) as Log[]);
    })();
  }, []);

  const filtered = logs.filter((l) =>
    !q || l.action.includes(q) || l.entity.includes(q) || (l.entity_id ?? "").includes(q)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "سجل التدقيق (Audit Logs)" : "Audit Logs"}</h1>
      </div>

      <input placeholder={ar ? "بحث..." : "Search..."} value={q} onChange={(e) => setQ(e.target.value)}
        className="mb-4 w-full rounded bg-background border border-border/60 px-3 py-2 text-sm text-cream" />

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الوقت" : "Time"}</th>
              <th className="p-2 text-start">{ar ? "الإجراء" : "Action"}</th>
              <th className="p-2 text-start">{ar ? "الكيان" : "Entity"}</th>
              <th className="p-2 text-start">ID</th>
              <th className="p-2 text-start">{ar ? "البيانات" : "Metadata"}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-t border-border/30 text-cream">
                <td className="p-2 text-cream/60 text-xs">{new Date(l.created_at).toLocaleString()}</td>
                <td className="p-2"><span className="rounded bg-gold/20 text-gold px-2 py-0.5 text-xs">{l.action}</span></td>
                <td className="p-2">{l.entity}</td>
                <td className="p-2 text-cream/60 text-xs">{l.entity_id}</td>
                <td className="p-2 text-cream/70 text-xs font-mono max-w-xs truncate">{JSON.stringify(l.metadata)}</td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-cream/50">{ar ? "لا سجلات" : "No logs"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
