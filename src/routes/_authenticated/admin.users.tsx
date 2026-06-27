import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useMemo } from "react";
import { ArrowLeft, Shield, Search, Loader2, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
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

type SortKey = "full_name" | "email" | "country" | "role" | "created_at";
type SortDir = "asc" | "desc";

function AdminUsersPage() {
  const { lang } = useLang();
  const isRTL = lang === "ar";
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<AppRole | "all">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [savingId, setSavingId] = useState<string | null>(null);

  const t =
    lang === "ar"
      ? {
          title: "إدارة المستخدمين",
          subtitle: "عرض المستخدمين وإدارة الأدوار والصلاحيات",
          back: "العودة للوحة",
          search: "ابحث بالاسم أو البريد…",
          filterRole: "تصفية حسب الدور",
          allRoles: "جميع الأدوار",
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
          showing: "عرض",
          of: "من",
          perPage: "في الصفحة",
          prev: "السابق",
          next: "التالي",
          page: "صفحة",
        }
      : {
          title: "User Management",
          subtitle: "View users and manage roles and permissions",
          back: "Back to dashboard",
          search: "Search by name or email…",
          filterRole: "Filter by role",
          allRoles: "All roles",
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
          showing: "Showing",
          of: "of",
          perPage: "per page",
          prev: "Previous",
          next: "Next",
          page: "Page",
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

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let list = users.filter((u) => {
      if (!query && roleFilter === "all") return true;
      const q = query.toLowerCase();
      const matchesQuery =
        !query ||
        (u.full_name ?? "").toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || u.roles.includes(roleFilter);
      return matchesQuery && matchesRole;
    });

    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      switch (sortKey) {
        case "full_name": {
          const av = (a.full_name ?? "").toLowerCase();
          const bv = (b.full_name ?? "").toLowerCase();
          return av.localeCompare(bv) * dir;
        }
        case "email": {
          const av = (a.email ?? "").toLowerCase();
          const bv = (b.email ?? "").toLowerCase();
          return av.localeCompare(bv) * dir;
        }
        case "country": {
          const av = (a.country ?? "").toLowerCase();
          const bv = (b.country ?? "").toLowerCase();
          return av.localeCompare(bv) * dir;
        }
        case "role": {
          const av = a.roles[0] ?? "";
          const bv = b.roles[0] ?? "";
          return av.localeCompare(bv) * dir;
        }
        case "created_at": {
          return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * dir;
        }
        default:
          return 0;
      }
    });

    return list;
  }, [users, query, roleFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginated = filtered.slice(startIndex, startIndex + pageSize);

  const pageNumbers = useMemo(() => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    let start = Math.max(2, safePage - 1);
    let end = Math.min(totalPages - 1, safePage + 1);
    if (safePage <= 3) {
      start = 2;
      end = Math.min(totalPages - 1, 4);
    } else if (safePage >= totalPages - 2) {
      start = totalPages - 3;
      end = totalPages - 1;
    }
    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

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

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ChevronUp className="h-3 w-3 opacity-30" />;
    return sortDir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />;
  };

  const headerBtn = (label: string, column: SortKey) => (
    <button
      onClick={() => handleSort(column)}
      className="inline-flex items-center gap-1 hover:text-gold transition-colors cursor-pointer"
    >
      {label}
      <SortIcon column={column} />
    </button>
  );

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

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-cream/50 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t.search}
            className="w-full rounded-md border border-border/60 bg-card/40 ps-9 pe-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as AppRole | "all");
            setPage(1);
          }}
          className="rounded-md border border-border/60 bg-card/40 px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold"
        >
          <option value="all">{t.allRoles}</option>
          {ALL_ROLES.map((r) => (
            <option key={r} value={r}>{t.roles[r]}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/40 bg-card/30">
        <table className="w-full text-sm">
          <thead className="bg-navy-deep/60 text-gold text-xs uppercase tracking-wider">
            <tr>
              <th className="text-start px-4 py-3 font-semibold">{headerBtn(t.name, "full_name")}</th>
              <th className="text-start px-4 py-3 font-semibold">{headerBtn(t.email, "email")}</th>
              <th className="text-start px-4 py-3 font-semibold">{headerBtn(t.country, "country")}</th>
              <th className="text-start px-4 py-3 font-semibold">{headerBtn(t.role, "role")}</th>
              <th className="text-start px-4 py-3 font-semibold">{headerBtn(t.joined, "created_at")}</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-10 text-cream/60">{t.empty}</td>
              </tr>
            )}
            {paginated.map((u) => {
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
                    {new Date(u.created_at).toLocaleDateString(isRTL ? "ar" : "en")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
        <div className="text-xs text-cream/60">
          {t.showing} <span className="text-gold font-medium">{filtered.length > 0 ? startIndex + 1 : 0}-{Math.min(startIndex + pageSize, filtered.length)}</span> {t.of} <span className="text-gold font-medium">{filtered.length}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-card/40 px-2.5 py-1.5 text-xs text-cream hover:bg-navy-deep/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {isRTL ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            {t.prev}
          </button>

          <div className="flex items-center gap-1">
            {pageNumbers.map((p, i) =>
              p === "..." ? (
                <span key={`ellipsis-${i}`} className="px-2 text-cream/40 text-xs">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={`h-8 min-w-[2rem] rounded-md px-2 text-xs font-medium transition-colors cursor-pointer ${
                    safePage === p
                      ? "bg-gold text-navy-deep"
                      : "border border-border/60 bg-card/40 text-cream hover:bg-navy-deep/40"
                  }`}
                >
                  {p}
                </button>
              )
            )}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-card/40 px-2.5 py-1.5 text-xs text-cream hover:bg-navy-deep/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {t.next}
            {isRTL ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-cream/60">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-md border border-border/60 bg-card/40 px-2 py-1 text-xs text-cream focus:outline-none focus:border-gold"
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span>{t.perPage}</span>
        </div>
      </div>
    </div>
  );
}
