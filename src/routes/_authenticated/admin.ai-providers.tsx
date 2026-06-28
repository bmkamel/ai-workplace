import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Cpu } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/ai-providers")({
  head: () => ({ meta: [{ title: "مزوّدو AI — BMK" }] }),
  component: AdminProviders,
});

type Provider = { id: string; code: string; name: string; base_url: string | null; default_model: string | null; status: string };

function AdminProviders() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Provider[]>([]);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { setIsAdmin(false); return; }
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      const admin = (r ?? []).some((x: { role: string }) => x.role === "admin");
      setIsAdmin(admin);
      if (admin) {
        const { data } = await supabase.from("ai_providers").select("*").order("code");
        setRows((data ?? []) as Provider[]);
      }
    })();
  }, []);

  if (isAdmin === null) return <div className="p-8 text-cream/60">…</div>;
  if (!isAdmin) return <Navigate to="/dashboard" />;

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("ai_providers").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    setRows((rs) => rs.map((r) => r.id === id ? { ...r, status } : r));
    toast.success(ar ? "تم التحديث" : "Updated");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Cpu className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مزوّدو الذكاء الاصطناعي" : "AI Providers"}</h1>
      </div>
      <p className="text-cream/60 text-sm mb-6">{ar ? "كل استدعاءات AI تمر عبر BMK AI Gateway. فعّل المزوّد لإتاحته للوكلاء." : "All AI calls route through the BMK AI Gateway. Toggle providers to make them available to agents."}</p>
      <div className="rounded-xl border border-border/40 bg-card/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70"><tr><th className="text-start p-3">Code</th><th className="text-start p-3">Name</th><th className="text-start p-3">Default Model</th><th className="text-start p-3">Status</th><th className="p-3" /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30">
                <td className="p-3 font-mono text-gold">{r.code}</td>
                <td className="p-3 text-cream">{r.name}</td>
                <td className="p-3 text-cream/70">{r.default_model}</td>
                <td className="p-3"><span className={`rounded px-2 py-0.5 text-xs ${r.status === "available" ? "bg-emerald-500/20 text-emerald-300" : r.status === "planned" ? "bg-cream/10 text-cream/60" : "bg-amber-500/20 text-amber-300"}`}>{r.status}</span></td>
                <td className="p-3 text-end">
                  <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="rounded bg-card border border-border/40 px-2 py-1 text-cream text-xs">
                    <option value="available">available</option>
                    <option value="planned">planned</option>
                    <option value="disabled">disabled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
