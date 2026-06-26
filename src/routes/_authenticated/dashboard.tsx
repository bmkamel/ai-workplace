import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogOut, User as UserIcon, Shield, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "لوحة التحكم — ACCOUNTECH" }] }),
  component: Dashboard,
});

type Profile = {
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  professional_title: string | null;
  country: string | null;
};

function Dashboard() {
  const { lang } = useLang();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<string[]>([]);

  const t =
    lang === "ar"
      ? {
          welcome: "مرحباً",
          overview: "نظرة عامة على حسابك",
          email: "البريد",
          title: "المسمى المهني",
          country: "الدولة",
          role: "الدور",
          logout: "تسجيل الخروج",
          loggedOut: "تم تسجيل الخروج",
          next: "ابدأ رحلتك",
          nextText: "استكشف المسارات المهنية وبيئات المحاكاة لاكتساب خبرة عملية حقيقية.",
          paths: "المسارات المهنية",
          sim: "بيئات المحاكاة",
        }
      : {
          welcome: "Welcome",
          overview: "Account overview",
          email: "Email",
          title: "Professional title",
          country: "Country",
          role: "Role",
          logout: "Sign out",
          loggedOut: "Signed out",
          next: "Start your journey",
          nextText: "Explore career paths and simulation environments to gain real practical experience.",
          paths: "Career paths",
          sim: "Simulations",
        };

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const [{ data: p }, { data: r }] = await Promise.all([
        supabase.from("profiles").select("full_name,email,avatar_url,professional_title,country").eq("id", u.user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", u.user.id),
      ]);
      setProfile(p as Profile);
      setRoles((r ?? []).map((x: { role: string }) => x.role));
    })();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success(t.loggedOut);
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-12">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-gold">{t.welcome}</p>
          <h1 className="font-display text-3xl font-bold text-cream mt-1">
            {profile?.full_name || profile?.email || "—"}
          </h1>
          <p className="text-cream/70 mt-1 text-sm">{t.overview}</p>
        </div>
        <button
          onClick={signOut}
          className="inline-flex items-center gap-2 rounded-md border border-border/60 px-3 py-1.5 text-sm text-cream hover:border-gold hover:text-gold"
        >
          <LogOut className="h-4 w-4" /> {t.logout}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border/40 bg-card/40 p-5">
          <div className="flex items-center gap-2 text-gold mb-3">
            <UserIcon className="h-4 w-4" />
            <span className="text-sm font-semibold">{t.overview}</span>
          </div>
          <dl className="grid gap-2 text-sm">
            <Row label={t.email} value={profile?.email} />
            <Row label={t.title} value={profile?.professional_title} />
            <Row label={t.country} value={profile?.country} />
          </dl>
        </div>
        <div className="rounded-xl border border-border/40 bg-card/40 p-5">
          <div className="flex items-center gap-2 text-gold mb-3">
            <Shield className="h-4 w-4" />
            <span className="text-sm font-semibold">{t.role}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {roles.length === 0 && <span className="text-cream/60 text-sm">—</span>}
            {roles.map((r) => (
              <span key={r} className="rounded-full bg-gold/10 text-gold border border-gold/30 px-3 py-1 text-xs">
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-gold/40 bg-gradient-to-br from-navy-deep to-background p-6">
        <h2 className="font-display text-xl text-cream">{t.next}</h2>
        <p className="text-cream/70 mt-1 text-sm">{t.nextText}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/career-paths" className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{t.paths}</a>
          <a href="/simulation" className="rounded-md border border-border/60 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{t.sim}</a>
          {roles.includes("admin") && (
            <Link to="/admin/users" className="inline-flex items-center gap-1.5 rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">
              <Users className="h-4 w-4" /> {lang === "ar" ? "إدارة المستخدمين" : "Manage users"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/30 pb-1.5">
      <dt className="text-cream/60">{label}</dt>
      <dd className="text-cream text-end">{value || "—"}</dd>
    </div>
  );
}
