import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  LogOut, User as UserIcon, Shield, Users, Sparkles, Briefcase, Award, ArrowLeft, ArrowRight,
  Search, Star, StarOff, Building2, FileText, Wallet, ShoppingCart, Package, Boxes, Banknote,
  Receipt, BarChart3, LineChart, PieChart, BookOpen, GraduationCap, Brain, ShieldAlert,
  ClipboardList, Bell, Workflow, Factory, Store, Archive, FileSearch, Library, Leaf, HandCoins,
  TrendingUp, Network, Target, Cog, Database, Settings2, BadgeCheck, Mail, Eye,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loadPreferredAddress, formalAddress, hasPreferredAddress } from "@/lib/preferred-name";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { getActiveWorkspace } from "@/lib/active-workspace";
import { JourneyProgressPanel } from "@/components/JourneyProgressPanel";
import { LearnerNextStep } from "@/components/LearnerNextStep";
import { DailyFocusCard } from "@/components/DailyFocusCard";
import { InteractiveDueCard } from "@/components/InteractiveDueCard";
import { ManagerDailyBrief } from "@/components/ManagerDailyBrief";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import { PressurePanel } from "@/components/PressurePanel";
import { GrowthCard } from "@/components/GrowthCard";
import { InstallAppButton } from "@/components/InstallAppButton";
import { useServerFn } from "@tanstack/react-start";
import { autoIssueEligibleCertificates } from "@/lib/certificates.functions";
import { useIsRealAdmin } from "@/hooks/use-page-visibility";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [
    { title: "BMK Learner Dashboard | لوحة المتدرب" },
    { name: "description", content: "Your career target, current task, learning results and next step on BMK." },
    { property: "og:title", content: "BMK Learner Dashboard" },
    { property: "og:description", content: "Follow your personal accounting training journey." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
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
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null | undefined>(undefined);
  const [points, setPoints] = useState<number>(0);
  const rpcAdmin = useIsRealAdmin();
  const isAdmin = rpcAdmin || roles.includes("admin");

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
        officeTitle: "المكتب الرقمي",
        activeOffice: "لديك جلسة عمل افتراضية نشطة.",
        inactiveOffice: "اقبل عرضًا افتراضيًا لبدء أول يوم عمل.",
        resumeOffice: "استأنف جلسة العمل",
        offers: "عرض عروض العمل الافتراضية",
        openOffice: "افتح المكتب الرقمي",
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
        officeTitle: "Digital Office",
        activeOffice: "You have an active virtual work session.",
        inactiveOffice: "Accept a virtual offer to start your first workday.",
        resumeOffice: "Resume work session",
        offers: "View virtual offers",
        openOffice: "Open Digital Office",
        points: "Points",
        paths: "Career paths",
        sim: "Simulations",
        admin: "Manage users",
      };

  const autoIssueCerts = useServerFn(autoIssueEligibleCertificates);
  useEffect(() => { autoIssueCerts().catch(() => {}); }, [autoIssueCerts]);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const [{ data: p }, { data: r }, { data: ob }, { data: pts }, workspaceId] = await Promise.all([
        supabase.from("profiles").select("full_name,email,avatar_url,professional_title,country").eq("id", u.user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", u.user.id),
        supabase.from("user_onboarding").select("completed").eq("user_id", u.user.id).maybeSingle(),
        supabase.from("points_ledger").select("delta").eq("user_id", u.user.id),
        getActiveWorkspace(u.user.id).catch(() => undefined),
      ]);
      setActiveWorkspaceId(workspaceId);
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
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div className="min-w-0">
          <p className="text-sm text-gold">{t.welcome}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cream mt-1 break-all">
            {formalAddress(loadPreferredAddress(profile?.full_name), ar) || "—"}
          </h1>
          <p className="text-cream/70 mt-1 text-sm">{t.overview}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
          <Link to="/profile" className="inline-flex items-center gap-2 rounded-md border border-border/60 px-3 py-1.5 text-sm text-cream hover:border-gold hover:text-gold">
            <UserIcon className="h-4 w-4" /> {ar ? "الملف الشخصي والإعدادات" : "Profile & settings"}
          </Link>
          <button
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-md border border-border/60 px-3 py-1.5 text-sm text-cream hover:border-gold hover:text-gold"
          >
            <LogOut className="h-4 w-4" /> {t.logout}
          </button>
        </div>

      </div>

      {!hasPreferredAddress() && (
        <div className="mb-6 rounded-2xl border border-gold/50 bg-gold/10 p-5">
          <h2 className="font-display text-lg text-cream">{ar ? "الاسم المفضّل للمخاطبة" : "Preferred form of address"}</h2>
          <p className="mt-1 text-sm text-cream/75">{ar ? "يرجى تحديد الاسم الأول واللقب الرسمي (أستاذ / أستاذة) الذي تفضّل أن تخاطبك به المنصة." : "Please set the first name and formal title you prefer the platform to use when addressing you."}</p>
          <Link to="/profile" className="mt-3 inline-flex rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{ar ? "تحديد الاسم المفضّل" : "Set preferred name"}</Link>
        </div>
      )}

      <LearnerNextStep />
      <div className="mb-6">
        <InteractiveDueCard />
      </div>

      <ManagerDailyBrief hasWorkspace={!!activeWorkspaceId} />
      <MeetingsPanel />
      <PressurePanel />

      {/* Beginners: one clear first step, before anything else */}
      {onboardingDone === false && (
        <div className="mb-6 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/10 to-navy-deep p-5 sm:p-6">
          <div className="flex items-center gap-2 text-gold mb-2">
            <Sparkles className="h-5 w-5" />
            <h2 className="font-display text-xl text-cream">{t.startJourney}</h2>
          </div>
          <p className="text-cream/75 text-sm leading-relaxed mb-4 max-w-2xl">{t.startJourneyText}</p>
          <ol className="mb-5 grid gap-2 sm:grid-cols-4 text-xs text-cream/80">
            {(ar
              ? ["اختر وظيفتك", "تقييم سريع", "يوم عمل افتراضي", "شهادتك"]
              : ["Pick your job", "Quick assessment", "Virtual workday", "Your certificate"]
            ).map((s, i) => (
              <li key={s} className="flex items-center gap-2 rounded-lg border border-border/40 bg-card/30 px-3 py-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-navy-deep text-[11px] font-bold">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <Link
            to="/onboarding"
            className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-md bg-gold px-5 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
          >
            {t.startCta} <Arrow className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Daily task + streak */}
      <div className="mb-6">
        <DailyFocusCard />
        {onboardingDone && (
          <>
            <GrowthCard />
            <InstallAppButton />
          </>
        )}
      </div>

      {/* Virtual-employment journey: where you are and what is next. */}
      <div className="mb-6 rounded-2xl border border-border/50 bg-card/30 p-4">
        <p className="text-xs uppercase tracking-widest text-gold mb-3">
          {ar ? "رحلة التوظيف الافتراضي" : "Virtual-employment journey"}
        </p>
        <ol className="grid gap-2 sm:grid-cols-5 text-xs text-cream/80">
          {(ar
            ? ["الدولة والوظيفة والمستوى", "مقابلة وعقد", "مكتب ومهام", "تقييم وشهادة خبرة", "وظيفة حقيقية"]
            : ["Country, job & level", "Interview & contract", "Office & tasks", "Assessment & experience certificate", "Real job"]
          ).map((s, i) => {
            const current = onboardingDone === false ? 0 : activeWorkspaceId ? 2 : 1;
            return (
              <li key={s} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${i === current ? "border-gold/60 bg-gold/10 text-cream" : "border-border/40"}`}>
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-navy-deep text-[11px] font-bold">{i + 1}</span>
                {s}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs text-cream/60">
          {onboardingDone === false
            ? (ar ? "خطوتك التالية: أكمل الإعداد لاختيار دولتك ووظيفتك ومستواك — أو استكشف كل الأدوات بالأسفل بحرية." : "Next step: finish setup to choose your country, job and level — or explore all tools below freely.")
            : activeWorkspaceId
              ? (ar ? "خطوتك التالية: أكمل مهام مكتبك الافتراضي اليوم." : "Next step: continue today's virtual-office tasks.")
              : (ar ? "خطوتك التالية: قدّم على عرض وظيفة افتراضية ووقّع عقدك." : "Next step: apply for a virtual job offer and sign your contract.")}
        </p>
      </div>

      <div className="mb-8">
        <JourneyProgressPanel />
      </div>

      {onboardingDone && (
        <div className="mb-8 rounded-2xl border border-gold/40 bg-gradient-to-br from-navy-deep to-background p-6">
          <div className="flex items-center gap-2 text-gold mb-2">
            <Briefcase className="h-5 w-5" />
            <h2 className="font-display text-xl text-cream">{t.officeTitle}</h2>
          </div>
          <div className="text-cream/75 text-sm space-y-2">
            {activeWorkspaceId ? (
              <>
                <p>{t.activeOffice}</p>
                <Link className="text-gold underline" to="/workspace/$id" params={{ id: activeWorkspaceId }}>
                  {t.resumeOffice} <Arrow className="inline h-4 w-4" />
                </Link>
              </>
            ) : activeWorkspaceId === null ? (
              <>
                <p>{t.inactiveOffice}</p>
                <Link className="text-gold underline" to="/virtual-offers">{t.offers}</Link>
              </>
            ) : (
              <Link className="text-gold underline" to="/office">{t.openOffice}</Link>
            )}
          </div>
        </div>
      )}

      {(onboardingDone || isAdmin) && (
        <Link
          to="/future-leaders"
          className="block mb-8 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/15 via-bmk-blue/40 to-bmk-blue p-6 hover:border-gold transition group"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-cream">{ar ? "BMK Future Leaders — ابنِ شركتك الأولى" : "BMK Future Leaders — Build your first startup"}</h2>
              <p className="text-cream/70 text-sm max-w-2xl mt-1">{ar ? "ادعُ أصدقاءك. أطلق منتجاتك. حقّق المبيعات. تعلّم المال والقيادة من خلال إدارة شركة حقيقية." : "Invite friends. Launch products. Make sales. Learn money & leadership by running a real company."}</p>
            </div>
            <span className="text-gold inline-flex items-center gap-1 text-sm font-semibold group-hover:translate-x-0.5 transition"><Arrow className="h-4 w-4" /></span>
          </div>
        </Link>
      )}

      <Link to="/quick-interview" className="flex items-center justify-between rounded-xl border border-gold/30 bg-gold/5 px-5 py-4 hover:border-gold">
        <span className="text-cream font-semibold">🎙️ {ar ? "مقابلة صوتية سريعة — سؤالان في دقيقتين" : "Quick voice interview — 2 questions in 2 minutes"}</span>
        <span className="text-gold text-sm">{ar ? "ابدأ" : "Start"}</span>
      </Link>

      {/* Tools are never hidden: onboarding guides, it does not gate. */}
      <ModulesHub ar={ar} isAdmin={isAdmin} />
    </div>
  );
}

// ---------- Modules Hub: organized, searchable, with favorites ----------

type ModuleItem = {
  to: string;
  params?: Record<string, string>;
  ar: string;
  en: string;
  keywords?: string;
  Icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
};

type ModuleGroup = {
  ar: string;
  en: string;
  Icon: React.ComponentType<{ className?: string }>;
  items: ModuleItem[];
};

const GROUPS: ModuleGroup[] = [
  {
    ar: "المسار المهني", en: "Career Track", Icon: Briefcase,
    items: [
      { to: "/virtual-jobs", ar: "الوظائف الافتراضية", en: "Virtual Jobs", Icon: Briefcase, highlight: true },
      { to: "/virtual-offers", ar: "عروض العمل", en: "Offers", Icon: Mail },
      { to: "/vacancies", ar: "الشواغر", en: "Vacancies", Icon: ClipboardList },
      { to: "/applications", ar: "طلباتي", en: "Applications", Icon: FileText },
      { to: "/workspace", ar: "المكتب الافتراضي", en: "Workspace", Icon: Building2 },
      { to: "/office", ar: "المكتب الرقمي", en: "Digital Office", Icon: Cog },
      { to: "/career-paths", ar: "المسارات المهنية", en: "Career Paths", Icon: Network },
      { to: "/career-progression", ar: "مساري المهني", en: "My Career", Icon: TrendingUp },
      { to: "/achievements", ar: "إنجازاتي", en: "Achievements", Icon: Award },
      { to: "/certificates", ar: "شهاداتي", en: "Certificates", Icon: BadgeCheck },
      { to: "/transcript", ar: "شهادة الخبرة وسجل الكفاءات", en: "Experience Certificate", Icon: FileText, highlight: true, keywords: "transcript certificate سجل كفاءات شهادة" },
      { to: "/cv-builder", ar: "صانع السيرة الذاتية CV", en: "CV Builder", Icon: FileText, highlight: true, keywords: "cv resume سيرة ذاتية" },
    ],
  },
  {
    ar: "المحاسبة والمالية", en: "Accounting & Finance", Icon: Wallet,
    items: [
      { to: "/erp", ar: "محاكي ERP", en: "ERP Simulator", Icon: Database, highlight: true },
      { to: "/financial-reports", ar: "التقارير المالية", en: "Financial Reports", Icon: BarChart3 },
      { to: "/budgets", ar: "الموازنات", en: "Budgets", Icon: PieChart },
      { to: "/treasury", ar: "الخزينة", en: "Treasury", Icon: Wallet },
      { to: "/tax", ar: "الضرائب", en: "Tax", Icon: Receipt },
      { to: "/payroll", ar: "الرواتب", en: "Payroll", Icon: HandCoins },
      { to: "/fixed-assets", ar: "الأصول الثابتة", en: "Fixed Assets", Icon: Boxes },
      { to: "/bank-reconciliation", ar: "تسوية البنوك", en: "Bank Recon", Icon: Banknote },
      { to: "/loans", ar: "القروض", en: "Loans", Icon: HandCoins },
      { to: "/investments", ar: "الاستثمارات", en: "Investments", Icon: TrendingUp },
    ],
  },
  {
    ar: "العمليات والتشغيل", en: "Operations", Icon: Workflow,
    items: [
      { to: "/procurement", ar: "المشتريات", en: "Procurement", Icon: ShoppingCart },
      { to: "/inventory", ar: "المخزون", en: "Inventory", Icon: Package },
      { to: "/sales", ar: "المبيعات", en: "Sales", Icon: LineChart },
      { to: "/crm", ar: "CRM", en: "CRM", Icon: Users },
      { to: "/manufacturing", ar: "التصنيع", en: "Manufacturing", Icon: Factory },
      { to: "/pos", ar: "نقاط البيع", en: "POS", Icon: Store },
      { to: "/projects", ar: "المشاريع", en: "Projects", Icon: Target },
      { to: "/contracts", ar: "العقود", en: "Contracts", Icon: FileText },
      { to: "/workflows", ar: "الموافقات", en: "Workflows", Icon: Workflow },
      { to: "/notifications", ar: "الإشعارات", en: "Notifications", Icon: Bell },
    ],
  },
  {
    ar: "الذكاء والتحليلات", en: "Intelligence & Analytics", Icon: Brain,
    items: [
      { to: "/assistant", ar: "المساعد الذكي", en: "AI Assistant", Icon: Sparkles, highlight: true },
      { to: "/insights", ar: "رؤى", en: "Insights", Icon: PieChart, highlight: true },
      { to: "/analytics", ar: "تحليلات", en: "Analytics", Icon: BarChart3 },
      { to: "/documents", ar: "تحليل المستندات", en: "Documents", Icon: FileSearch },
      { to: "/fraud-detection", ar: "كشف الاحتيال", en: "Fraud Detection", Icon: ShieldAlert },
      { to: "/risk", ar: "المخاطر والامتثال", en: "Risk & Compliance", Icon: Shield },
      { to: "/esg", ar: "الاستدامة", en: "ESG", Icon: Leaf },
    ],
  },
  {
    ar: "التعلم والمعرفة", en: "Learning & Knowledge", Icon: GraduationCap,
    items: [
      { to: "/academy/$slug", params: { slug: "ifrs" }, ar: "أكاديمية IFRS", en: "IFRS Academy", Icon: BookOpen },
      { to: "/academy/$slug", params: { slug: "ipsas" }, ar: "أكاديمية IPSAS", en: "IPSAS Academy", Icon: BookOpen },
      { to: "/knowledge", ar: "قاعدة المعرفة", en: "Knowledge Base", Icon: Library, highlight: true },
      { to: "/office-skills", ar: "مهارات Office وExcel والبريد المهني", en: "Office Skills, Excel & Email", Icon: GraduationCap, keywords: "excel email microsoft word powerpoint بريد إكسل" },
      { to: "/tracks", ar: "المحاسبة لغير المحاسبين وأساسيات CMA", en: "Non-Accountants & CMA Foundation", Icon: GraduationCap, keywords: "cma non accountant tracks مسارات غير المحاسبين" },
      { to: "/country-packs", ar: "حزم الدول (18 دولة)", en: "Country Packs (18 countries)", Icon: BookOpen, keywords: "country vat tax payroll egypt saudi uae دولة ضريبة رواتب" },
      { to: "/meetings", ar: "الاجتماعات الافتراضية", en: "Virtual Meetings", Icon: GraduationCap, keywords: "meeting minutes action items اجتماع محضر" },
      { to: "/document-registry", ar: "أرشيف المستندات", en: "Doc Registry", Icon: Archive },
    ],
  },
];

const ADMIN_GROUP: ModuleGroup = {
  ar: "إدارة المنصة", en: "Platform Admin", Icon: Settings2,
  items: [
    { to: "/admin/users", ar: "المستخدمون", en: "Users", Icon: Users },
    { to: "/admin/companies", ar: "الشركات", en: "Companies", Icon: Building2 },
    { to: "/admin/departments", ar: "الأقسام", en: "Departments", Icon: Network },
    { to: "/admin/job-grades", ar: "الدرجات", en: "Grades", Icon: BadgeCheck },
    { to: "/admin/competencies", ar: "الكفاءات", en: "Competencies", Icon: Target },
    { to: "/admin/vacancies", ar: "الشواغر", en: "Vacancies", Icon: ClipboardList },
    { to: "/admin/content", ar: "محتوى الموقع", en: "Site Content", Icon: FileText },
    { to: "/admin/ai-skills", ar: "مهارات AI", en: "AI Skills", Icon: Sparkles },
    { to: "/admin/ai-agents", ar: "وكلاء AI", en: "AI Agents", Icon: Brain },
    { to: "/admin/ai-providers", ar: "مزوّدو AI", en: "AI Providers", Icon: Cog },
    { to: "/admin/modules", ar: "سجل الوحدات", en: "Modules", Icon: Database },
    { to: "/admin/audit-logs", ar: "سجل التدقيق", en: "Audit Logs", Icon: FileSearch },
    { to: "/admin/page-visibility", ar: "إدارة ظهور الصفحات", en: "Page Visibility", Icon: Eye, highlight: true },
    { to: "/admin/content-control", ar: "مركز التحكم بالمحتوى", en: "Content Control", Icon: Database, highlight: true },
    { to: "/admin/seo", ar: "لوحة SEO", en: "SEO Center", Icon: Database, highlight: true },
    { to: "/admin/dev-studio", ar: "استوديو تطوير AI", en: "AI Dev Studio", Icon: Database, highlight: true },
    { to: "/admin/ai-content", ar: "استوديو المحتوى الذكي", en: "AI Content Studio", Icon: Database, highlight: true },
    { to: "/admin/growth", ar: "التحليلات والنمو", en: "Analytics & Growth", Icon: Database, highlight: true },
    { to: "/admin/contact-submissions", ar: "رسائل تواصل معنا", en: "Contact Messages", Icon: Mail },
    { to: "/admin/permissions", ar: "الصلاحيات", en: "Permissions", Icon: Shield },
    { to: "/admin/approval-matrix", ar: "مصفوفة الاعتماد", en: "Approval Matrix", Icon: Workflow },
    { to: "/admin/standards", ar: "المعايير المحاسبية", en: "Standards", Icon: BookOpen },
    { to: "/admin/standard-videos", ar: "فيديوهات المعايير", en: "Standard Videos", Icon: BookOpen },
    { to: "/admin/branding", ar: "الهوية البصرية", en: "Branding", Icon: Sparkles },
    { to: "/admin/integrations", ar: "التكاملات", en: "Integrations", Icon: Cog },
    { to: "/admin/scenarios", ar: "السيناريوهات", en: "Scenarios", Icon: ClipboardList },
    { to: "/admin/seed-sectors", ar: "بيانات القطاعات", en: "Sector Seeds", Icon: Database },
    { to: "/admin/industry-coa", ar: "أدلة الحسابات", en: "Industry COA", Icon: Database },
    { to: "/admin/ai-gateway-logs", ar: "سجلات بوابة AI", en: "AI Gateway Logs", Icon: FileSearch },
  ],
};

function ModulesHub({ ar, isAdmin }: { ar: boolean; isAdmin: boolean }) {
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("bmk:dash:favs") || "[]"); } catch { return []; }
  });
  const [activeTab, setActiveTab] = useState<string>("all");

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("bmk:dash:favs", JSON.stringify(favs));
  }, [favs]);

  const groups = useMemo(() => isAdmin ? [...GROUPS, ADMIN_GROUP] : GROUPS, [isAdmin]);

  const keyOf = (it: ModuleItem) => it.to + JSON.stringify(it.params || {});
  const toggleFav = (k: string) => setFavs((f) => f.includes(k) ? f.filter((x) => x !== k) : [...f, k]);

  const q = query.trim().toLowerCase();
  const matches = (it: ModuleItem) => !q || it.ar.toLowerCase().includes(q) || it.en.toLowerCase().includes(q) || (it.keywords ?? "").toLowerCase().includes(q);

  const favItems = groups.flatMap((g) => g.items).filter((it) => favs.includes(keyOf(it)));

  const tabs = [
    { id: "all", ar: "الكل", en: "All" },
    ...(favItems.length ? [{ id: "fav", ar: "المفضلة", en: "Favorites" }] : []),
    ...groups.map((g, i) => ({ id: `g${i}`, ar: g.ar, en: g.en })),
  ];

  const visibleGroups = activeTab === "all"
    ? groups
    : activeTab === "fav"
      ? [{ ar: "المفضلة", en: "Favorites", Icon: Star, items: favItems }]
      : [groups[parseInt(activeTab.slice(1), 10)]];

  return (
    <section className="mt-8 rounded-2xl border border-border/40 bg-card/30 p-5 backdrop-blur">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gold">{ar ? "وحدات المنصة" : "Platform Modules"}</h2>
          <p className="text-xs text-cream/60 mt-1">
            {ar ? "تصفح أو ابحث عن أي وحدة، وثبّت المفضّلة للوصول السريع." : "Browse, search, and pin favorites for quick access."}
          </p>
        </div>
        <div className="relative md:w-72">
          <Search className="absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-cream/50" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? "ابحث عن وحدة…" : "Search modules…"}
            className="w-full rounded-lg border border-border/50 bg-background/60 ps-9 pe-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 border-b border-border/30 pb-3">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setActiveTab(tb.id)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              activeTab === tb.id
                ? "bg-gold text-background"
                : "bg-card/50 text-cream/70 hover:text-gold hover:bg-card"
            }`}
          >
            {ar ? tb.ar : tb.en}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-6">
        {visibleGroups.map((g) => {
          const items = g.items.filter(matches);
          if (!items.length) return null;
          const GIcon = g.Icon;
          return (
            <div key={g.ar}>
              <div className="mb-3 flex items-center gap-2 text-gold">
                <GIcon className="h-4 w-4" />
                <h3 className="text-sm font-bold">{ar ? g.ar : g.en}</h3>
                <span className="text-[10px] text-cream/40">({items.length})</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {items.map((it) => {
                  const k = keyOf(it);
                  const isFav = favs.includes(k);
                  const Icon = it.Icon;
                  return (
                    <div key={k} className="group relative">
                      <Link
                        to={it.to}
                        params={it.params as never}
                        className={`flex h-full items-start gap-2.5 rounded-xl border p-3 transition ${
                          it.highlight
                            ? "border-gold/50 bg-gold/5 hover:bg-gold/10"
                            : "border-border/40 bg-card/40 hover:border-gold/60 hover:bg-card/70"
                        }`}
                      >
                        <span className={`mt-0.5 rounded-md p-1.5 ${it.highlight ? "bg-gold/15 text-gold" : "bg-background/40 text-cream/80 group-hover:text-gold"}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-semibold leading-tight text-cream group-hover:text-gold">
                          {ar ? it.ar : it.en}
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); toggleFav(k); }}
                        className={`absolute top-1.5 end-1.5 rounded-md p-1 opacity-0 transition group-hover:opacity-100 ${isFav ? "opacity-100 text-gold" : "text-cream/50 hover:text-gold"}`}
                        aria-label={isFav ? (ar ? "إزالة من المفضلة" : "Unpin") : (ar ? "أضف للمفضلة" : "Pin")}
                      >
                        {isFav ? <Star className="h-3.5 w-3.5 fill-current" /> : <StarOff className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {visibleGroups.every((g) => g.items.filter(matches).length === 0) && (
          <div className="rounded-lg border border-dashed border-border/40 p-8 text-center text-sm text-cream/50">
            {ar ? "لا توجد نتائج مطابقة" : "No matching modules"}
          </div>
        )}
      </div>
    </section>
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
