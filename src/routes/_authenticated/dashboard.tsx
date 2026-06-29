import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  LogOut, User as UserIcon, Shield, Users, Sparkles, Briefcase, Award, ArrowLeft, ArrowRight,
  Search, Star, StarOff, Building2, FileText, Wallet, ShoppingCart, Package, Boxes, Banknote,
  Receipt, BarChart3, LineChart, PieChart, BookOpen, GraduationCap, Brain, ShieldAlert,
  ClipboardList, Bell, Workflow, Factory, Store, Archive, FileSearch, Library, Leaf, HandCoins,
  TrendingUp, Network, Target, Cog, Database, Settings2, BadgeCheck, Mail,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { JourneyProgressPanel } from "@/components/JourneyProgressPanel";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "لوحة التحكم — BMK" }] }),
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
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const [points, setPoints] = useState<number>(0);

  const Arrow = ar ? ArrowLeft : ArrowRight;

  const t = ar
    ? {
        welcome: "مرحباً",
        overview: "نظرة عامة على حسابك",
        email: "البريد",
        title: "المسمى المهني",
        country: "الدولة",
        role: "الدور",
        logout: "تسجيل الخروج",
        loggedOut: "تم تسجيل الخروج",
        startJourney: "ابدأ رحلتك المهنية",
        startJourneyText: "أكمل الإعداد الأولي للحصول على بيئة عمل افتراضية مخصّصة وعروض وظائف افتراضية مناسبة لمستواك.",
        startCta: "ابدأ الإعداد الأولي",
        readyTitle: "بيئة العمل الافتراضية جاهزة",
        readyText: "استعرض الوظائف الافتراضية المتاحة لك وابدأ مقابلة العمل الافتراضية.",
        jobs: "الوظائف الافتراضية",
        points: "النقاط",
        paths: "المسارات المهنية",
        sim: "بيئات المحاكاة",
        admin: "إدارة المستخدمين",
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
        startJourney: "Start your professional journey",
        startJourneyText: "Complete onboarding to get a customized virtual workplace and matching virtual job offers.",
        startCta: "Start onboarding",
        readyTitle: "Your virtual workplace is ready",
        readyText: "Browse the virtual jobs available to you and start the AI interview.",
        jobs: "Virtual jobs",
        points: "Points",
        paths: "Career paths",
        sim: "Simulations",
        admin: "Manage users",
      };

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const [{ data: p }, { data: r }, { data: ob }, { data: pts }] = await Promise.all([
        supabase.from("profiles").select("full_name,email,avatar_url,professional_title,country").eq("id", u.user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", u.user.id),
        supabase.from("user_onboarding").select("completed").eq("user_id", u.user.id).maybeSingle(),
        supabase.from("points_ledger").select("delta").eq("user_id", u.user.id),
      ]);
      setProfile(p as Profile);
      setRoles((r ?? []).map((x: { role: string }) => x.role));
      setOnboardingDone(!!ob?.completed);
      setPoints((pts ?? []).reduce((s: number, x: { delta: number }) => s + x.delta, 0));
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
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-sm font-semibold text-gold">
            <Award className="h-4 w-4" /> {points} {t.points}
          </div>
          <button
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-md border border-border/60 px-3 py-1.5 text-sm text-cream hover:border-gold hover:text-gold"
          >
            <LogOut className="h-4 w-4" /> {t.logout}
          </button>
        </div>
      </div>

      {/* Permanent journey progress panel */}
      <div className="mb-8">
        <JourneyProgressPanel />
      </div>

      {/* BMK Future Leaders — teen entrepreneurship */}
      <Link
        to="/future-leaders"
        className="block mb-8 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/15 via-bmk-blue/40 to-bmk-blue p-6 hover:border-gold transition group"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-full bg-gold/20 border border-gold/40 text-gold text-[10px] font-mono mb-2">
              <Sparkles className="h-3 w-3" /> {ar ? "جديد · المرحلة ٤" : "NEW · PHASE 4"}
            </div>
            <h2 className="font-display text-xl text-cream">{ar ? "BMK Future Leaders — ابنِ شركتك الأولى" : "BMK Future Leaders — Build your first startup"}</h2>
            <p className="text-cream/70 text-sm max-w-2xl mt-1">{ar ? "ادعُ أصدقاءك. أطلق منتجاتك. حقّق المبيعات. تعلّم المال والقيادة من خلال إدارة شركة حقيقية." : "Invite friends. Launch products. Make sales. Learn money & leadership by running a real company."}</p>
          </div>
          <span className="text-gold inline-flex items-center gap-1 text-sm font-semibold group-hover:translate-x-0.5 transition"><Arrow className="h-4 w-4" /></span>
        </div>
      </Link>



      {/* Onboarding / Ready banner */}
      {onboardingDone === false && (
        <div className="mb-8 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/10 to-navy-deep p-6">
          <div className="flex items-center gap-2 text-gold mb-2">
            <Sparkles className="h-5 w-5" />
            <h2 className="font-display text-xl text-cream">{t.startJourney}</h2>
          </div>
          <p className="text-cream/75 text-sm leading-relaxed mb-4 max-w-2xl">{t.startJourneyText}</p>
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
          >
            {t.startCta} <Arrow className="h-4 w-4" />
          </Link>
        </div>
      )}

      {onboardingDone && (
        <div className="mb-8 rounded-2xl border border-gold/40 bg-gradient-to-br from-navy-deep to-background p-6">
          <div className="flex items-center gap-2 text-gold mb-2">
            <Briefcase className="h-5 w-5" />
            <h2 className="font-display text-xl text-cream">{t.readyTitle}</h2>
          </div>
          <p className="text-cream/75 text-sm leading-relaxed mb-4 max-w-2xl">{t.readyText}</p>
          <Link
            to="/virtual-jobs"
            className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
          >
            {t.jobs} <Arrow className="h-4 w-4" />
          </Link>
        </div>
      )}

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

      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/virtual-jobs" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{t.jobs}</Link>
        <Link to="/virtual-offers" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "عروض العمل" : "Offers"}</Link>
        <Link to="/vacancies" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الشواغر" : "Vacancies"}</Link>
        <Link to="/applications" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "طلباتي" : "Applications"}</Link>
        <Link to="/workspace" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المكتب الافتراضي" : "Workspace"}</Link>
        <Link to="/erp" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "محاكي ERP" : "ERP Simulator"}</Link>
        <Link to="/academy/$slug" params={{ slug: "ifrs" }} className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "أكاديمية IFRS" : "IFRS Academy"}</Link>
        <Link to="/academy/$slug" params={{ slug: "ipsas" }} className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "أكاديمية IPSAS" : "IPSAS Academy"}</Link>
        <Link to="/certificates" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "شهاداتي" : "Certificates"}</Link>
        <Link to="/knowledge" className="rounded-md bg-card/60 border border-gold/40 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/10">{ar ? "قاعدة المعرفة" : "Knowledge Base"}</Link>
        <Link to="/insights" className="rounded-md bg-card/60 border border-gold/40 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/10">{ar ? "رؤى" : "Insights"}</Link>
        <Link to="/tax" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الضرائب" : "Tax"}</Link>
        <Link to="/payroll" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الرواتب" : "Payroll"}</Link>
        <Link to="/treasury" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الخزينة" : "Treasury"}</Link>
        <Link to="/procurement" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المشتريات" : "Procurement"}</Link>
        <Link to="/inventory" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المخزون" : "Inventory"}</Link>
        <Link to="/fixed-assets" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الأصول الثابتة" : "Fixed Assets"}</Link>
        <Link to="/crm" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">CRM</Link>
        <Link to="/sales" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المبيعات" : "Sales"}</Link>
        <Link to="/budgets" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الموازنات" : "Budgets"}</Link>
        <Link to="/financial-reports" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "التقارير المالية" : "Reports"}</Link>
        <Link to="/workflows" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الموافقات" : "Workflows"}</Link>
        <Link to="/analytics" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "تحليلات" : "Analytics"}</Link>
        <Link to="/notifications" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الإشعارات" : "Notifications"}</Link>
        <Link to="/career-paths" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{t.paths}</Link>
        <Link to="/career-progression" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "مساري المهني" : "My Career"}</Link>
        <Link to="/office" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المكتب الرقمي" : "Digital Office"}</Link>
        <Link to="/achievements" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "إنجازاتي" : "Achievements"}</Link>
        <Link to="/documents" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "تحليل المستندات" : "Documents"}</Link>
        <Link to="/fraud-detection" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "كشف الاحتيال" : "Fraud Detection"}</Link>
        <Link to="/risk" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المخاطر والامتثال" : "Risk & Compliance"}</Link>
        <Link to="/contracts" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "العقود" : "Contracts"}</Link>
        <Link to="/projects" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "المشاريع" : "Projects"}</Link>
        <Link to="/bank-reconciliation" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "تسوية البنوك" : "Bank Recon"}</Link>
        <Link to="/loans" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "القروض" : "Loans"}</Link>
        <Link to="/investments" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الاستثمارات" : "Investments"}</Link>
        <Link to="/esg" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "الاستدامة" : "ESG"}</Link>
        <Link to="/manufacturing" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "التصنيع" : "Manufacturing"}</Link>
        <Link to="/pos" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "نقاط البيع" : "POS"}</Link>
        <Link to="/document-registry" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "أرشيف المستندات" : "Doc Registry"}</Link>
        <Link to="/office-skills" className="rounded-md bg-card/60 border border-border/40 px-4 py-2 text-sm font-semibold text-cream hover:border-gold hover:text-gold">{ar ? "مهارات Office" : "Office Skills"}</Link>
        <Link to="/assistant" className="inline-flex items-center gap-1.5 rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">
          <Sparkles className="h-4 w-4" /> {ar ? "المساعد الذكي" : "AI Assistant"}
        </Link>
        {roles.includes("admin") && (
          <>
            <Link to="/admin/users" className="inline-flex items-center gap-1.5 rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">
              <Users className="h-4 w-4" /> {t.admin}
            </Link>
            <Link to="/admin/ai-skills" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "مهارات AI" : "AI Skills"}</Link>
            <Link to="/admin/ai-agents" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "وكلاء AI" : "AI Agents"}</Link>
            <Link to="/admin/modules" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "سجل الوحدات" : "Modules"}</Link>
            <Link to="/admin/ai-providers" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "مزوّدو AI" : "AI Providers"}</Link>
            <Link to="/admin/audit-logs" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "سجل التدقيق" : "Audit Logs"}</Link>
            <Link to="/admin/companies" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "الشركات" : "Companies"}</Link>
            <Link to="/admin/departments" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "الأقسام" : "Departments"}</Link>
            <Link to="/admin/job-grades" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "الدرجات" : "Grades"}</Link>
            <Link to="/admin/competencies" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "الكفاءات" : "Competencies"}</Link>
            <Link to="/admin/vacancies" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "الشواغر" : "Vacancies"}</Link>
            <Link to="/admin/content" className="rounded-md border border-gold/60 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/20">{ar ? "محتوى الموقع" : "Site Content"}</Link>
          </>
        )}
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
