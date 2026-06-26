import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { ArrowLeft, Shield, Search, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({ meta: [{ title: "إدارة المستخدمين — ACCOUNTECH" }] }),
  component: AdminUsersPage,
});

type AppRole = "admin" | "organization" | "accountant" | "student";
const ALL_ROLES: AppRole[] = ["admin", "organization", "accountant", "student"];

type UserRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  professional_title: string | null;
  country: string | null;
  created_at: string;
  roles: AppRole[];
};

function AdminUsersPage() {
  const { lang } = useLang();
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const t =
    lang === "ar"
      ? {
          title: "إدارة المستخدمين",
          subtitle: "عرض المستخدمين وإدارة الأدوار والصلاحيات",
          back: "العودة للوحة",
          search: "ابحث بالاسم أو البريد…",
          name: "الاسم",
          email: "البريد",
          role: "الدور",
          country: "الدولة",
          joined: "تاريخ التسجيل",
          empty: "لا يوجد مستخدمون",
          denied: "هذه الصفحة مخصصة للمشرفين فقط",
          saved: "تم تحديث الدور",
          failed: "فشل تحديث الدور",
          roles: { admin: "مشرف", organization: "شركة", accountant: "محاسب", student: "طالب" } as Record<AppRole, string>,
          total: "إجمالي المستخدمين",
        }
      : {
          title: "User Management",
          subtitle: "View users and manage roles and permissions",
          back: "Back to dashboard",
          search: "Search by name or email…",
          name: "Name",
          email: "Email",
          role: "Role",
          country: "Country",
          joined: "Joined",
          empty: "No users found",
          denied: "This page is restricted to administrators",
          saved: "Role updated",
          failed: "Failed to update role",
          roles: { admin: "Admin", organization: "Organization", accountant: "Accountant", student: "Student" } as Record<AppRole, string>,
          total: "Total users",
        };

  const load = useCallback(async () => {
    setLoading(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setAllowed(false);
      setLoading(false);
      return;
    }
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (!isAdmin) {
      setAllowed(false);
      setLoading(false);
      return;
    }
    setAllowed(true);

    const [{ data: profiles }, { data: roles }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id,email,full_name,professional_title,country,created_at")
        .order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id,role"),
    ]);

    const rolesByUser = new Map<string, AppRole[]>();
    (roles ?? []).forEach((r: { user_id: string; role: AppRole }) => {
      const arr = rolesByUser.get(r.user_id) ?? [];
      arr.push(r.role);
      rolesByUser.set(r.user_id, arr);
    });

    setUsers(
      (profiles ?? []).map((p) => ({
        id: p.id,
        email: p.email,
        full_name: p.full_name,
        professional_title: p.professional_title,
        country: p.country,
        created_at: p.created_at,
        roles: rolesByUser.get(p.id) ?? [],
      })),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setRole(userId: string, role: AppRole) {
    setSavingId(userId);
    const { error: delErr } = await supabase.from("user_roles").delete().eq("user_id", userId);
    if (delErr) {
      toast.error(t.failed);
      setSavingId(null);
      return;
    }
    const { error: insErr } = await supabase.from("user_roles").insert({ user_id: userId, role });
    setSavingId(null);
    if (insErr) {
      toast.error(t.failed);
      return;
    }
    toast.success(t.saved);
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, roles: [role] } : u)));
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 lg:px-8 py-16 text-cream/70 flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" /> …
      </div>
    );
  }

  if (allowed === false) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Shield className="h-10 w-10 text-gold mx-auto mb-3" />
        <h1 className="font-display text-2xl text-cream">{t.denied}</h1>
        <Link to="/dashboard" className="mt-6 inline-flex items-center gap-2 text-gold hover:underline">
          <ArrowLeft className="h-4 w-4" /> {t.back}
        </Link>
      </div>
    );
  }

  const filtered = users.filter((u) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      (u.full_name ?? "").toLowerCase().includes(q) ||
      (u.email ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-gold hover:underline mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> {t.back}
          </Link>
          <h1 className="font-display text-3xl font-bold text-cream">{t.title}</h1>
          <p className="text-cream/70 text-sm mt-1">{t.subtitle}</p>
        </div>
        <div className="text-sm text-cream/70">
          {t.total}: <span className="text-gold font-semibold">{users.length}</span>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="h-4 w-4 text-cream/50 absolute top-1/2 -translate-y-1/2 start-3" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search}
          className="w-full rounded-md border border-border/60 bg-card/40 ps-9 pe-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/40 bg-card/30">
        <table className="w-full text-sm">
          <thead className="bg-navy-deep/60 text-gold text-xs uppercase tracking-wider">
            <tr>
              <th className="text-start px-4 py-3 font-semibold">{t.name}</th>
              <th className="text-start px-4 py-3 font-semibold">{t.email}</th>
              <th className="text-start px-4 py-3 font-semibold">{t.country}</th>
              <th className="text-start px-4 py-3 font-semibold">{t.role}</th>
              <th className="text-start px-4 py-3 font-semibold">{t.joined}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-10 text-cream/60">{t.empty}</td>
              </tr>
            )}
            {filtered.map((u) => {
              const currentRole = u.roles[0] ?? "student";
              return (
                <tr key={u.id} className="border-t border-border/30 hover:bg-navy-deep/30">
                  <td className="px-4 py-3 text-cream">{u.full_name || "—"}</td>
                  <td className="px-4 py-3 text-cream/80">{u.email || "—"}</td>
                  <td className="px-4 py-3 text-cream/70">{u.country || "—"}</td>
                  <td className="px-4 py-3">
                    <select
                      disabled={savingId === u.id}
                      value={currentRole}
                      onChange={(e) => setRole(u.id, e.target.value as AppRole)}
                      className="rounded-md border border-border/60 bg-background px-2 py-1 text-xs text-cream focus:outline-none focus:border-gold disabled:opacity-50"
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>{t.roles[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-cream/60 text-xs">
                    {new Date(u.created_at).toLocaleDateString(lang === "ar" ? "ar" : "en")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
