import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/permissions")({
  head: () => ({ meta: [{ title: "الصلاحيات — BMK" }] }),
  component: PermissionsPage,
});

type Permission = { id: string; code: string; name_en: string; name_ar: string; category: string };
type RP = { role: string; permission_id: string };
const ROLES = ["admin", "accountant", "student", "organization"] as const;

function PermissionsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [perms, setPerms] = useState<Permission[]>([]);
  const [grants, setGrants] = useState<Set<string>>(new Set());

  async function load() {
    const [{ data: p }, { data: rp }] = await Promise.all([
      supabase.from("permissions").select("*").order("category, code"),
      supabase.from("role_permissions").select("role, permission_id"),
    ]);
    setPerms((p ?? []) as Permission[]);
    setGrants(new Set((rp ?? []).map((r: RP) => `${r.role}:${r.permission_id}`)));
  }
  useEffect(() => { load(); }, []);

  async function toggle(role: string, permId: string) {
    const key = `${role}:${permId}`;
    if (grants.has(key)) {
      const { error } = await supabase.from("role_permissions").delete().eq("role", role as any).eq("permission_id", permId);
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("role_permissions").insert({ role: role as any, permission_id: permId });
      if (error) return toast.error(error.message);
    }
    load();
  }

  const grouped = perms.reduce((acc, p) => { (acc[p.category] ??= []).push(p); return acc; }, {} as Record<string, Permission[]>);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مصفوفة الصلاحيات" : "Permissions Matrix"}</h1>
      </div>

      {Object.entries(grouped).map(([cat, list]) => (
        <div key={cat} className="mb-6 rounded-xl border border-border/40 overflow-hidden">
          <div className="bg-card/60 px-3 py-2 text-cream font-semibold">{cat}</div>
          <table className="w-full text-sm">
            <thead className="bg-card/40 text-cream/70">
              <tr>
                <th className="p-2 text-start">{ar ? "الصلاحية" : "Permission"}</th>
                {ROLES.map((r) => <th key={r} className="p-2 text-center">{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-t border-border/30 text-cream">
                  <td className="p-2">{ar ? p.name_ar : p.name_en}<div className="text-xs text-cream/40">{p.code}</div></td>
                  {ROLES.map((r) => (
                    <td key={r} className="p-2 text-center">
                      <input type="checkbox" checked={grants.has(`${r}:${p.id}`)} onChange={() => toggle(r, p.id)} className="h-4 w-4 accent-gold" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
