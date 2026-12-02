import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, AlertTriangle, Activity, ShieldCheck, Cpu, Database, Bot, Mail } from "lucide-react";
import { PageHeader, Section } from "@/components/site/Section";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "System Status — BMK" },
      { name: "description", content: "BMK platform status. Live service health monitoring is not configured." },
      { property: "og:title", content: "System Status — BMK" },
      { property: "og:description", content: "Track service availability, known issues, and recent updates." },
      { property: "og:url", content: "/status" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/status" }],
  }),
  component: StatusPage,
});

type Health = "operational" | "degraded" | "down" | "maintenance" | "unknown";

type Service = { key: string; icon: React.ReactNode; status: Health };
const services: Service[] = [
  { key: "web", icon: <Activity className="h-5 w-5" />, status: "unknown" },
  { key: "auth", icon: <ShieldCheck className="h-5 w-5" />, status: "unknown" },
  { key: "db", icon: <Database className="h-5 w-5" />, status: "unknown" },
  { key: "srv", icon: <Cpu className="h-5 w-5" />, status: "unknown" },
  { key: "ai", icon: <Bot className="h-5 w-5" />, status: "unknown" },
  { key: "mail", icon: <Mail className="h-5 w-5" />, status: "unknown" },
];

type Incident = {
  key: string; date: string;
  severity: "critical" | "major" | "minor";
  status: "resolved" | "monitoring" | "investigating";
};
const incidents: Incident[] = [
  { key: "tanstack",  date: "2026-06-29", severity: "major",    status: "resolved" },
  { key: "hydration", date: "2026-06-29", severity: "minor",    status: "resolved" },
  { key: "pdfcv",     date: "2026-06-28", severity: "major",    status: "resolved" },
  { key: "themes",    date: "2026-06-28", severity: "minor",    status: "resolved" },
  { key: "rls",       date: "2026-06-27", severity: "critical", status: "resolved" },
  { key: "xp",        date: "2026-06-26", severity: "major",    status: "resolved" },
];

const COPY = {
  ar: {
    title: "حالة النظام",
    subtitle: "حالة الخدمات غير متصلة بمراقبة حية؛ لا تعتمد هذه الصفحة لتأكيد التوفر الحالي.",
    allOk: "جميع الخدمات غير متحققة حالياً",
    disrupt: "توجد اضطرابات في بعض الخدمات",
    lastUpdate: "المراقبة الحية غير مهيأة — البيانات غير آنية",
    servicesTitle: "حالة الخدمات",
    incidentsTitle: "تحديثات تاريخية — لا تعكس الحالة الحالية",
    action: "الإجراء:",
    contact: "هل تواجه مشكلة غير مذكورة هنا؟",
    support: "تواصل مع الدعم",
    contactSuffix: "وسنقوم بفحصها فوراً.",
    services: {
      web: { name: "تطبيق الويب", desc: "الواجهة الرئيسية والمسارات" },
      auth: { name: "المصادقة وإدارة الجلسات", desc: "تسجيل الدخول، إعادة تعيين كلمة السر" },
      db: { name: "قاعدة البيانات", desc: "قراءة وكتابة بيانات المستخدمين" },
      srv: { name: "وظائف الخادم", desc: "Server Functions و API Routes" },
      ai: { name: "بوابة الذكاء الاصطناعي", desc: "المقابلات، التوصيات، المساعد" },
      mail: { name: "الإشعارات والبريد", desc: "رسائل النظام والتنبيهات" },
    },
    health: {
      operational: "تعمل بشكل طبيعي", degraded: "أداء منخفض",
      down: "متوقفة", maintenance: "صيانة مجدولة", unknown: "غير متحقق",
    },
    sev: { critical: "حرج", major: "كبير", minor: "بسيط" },
    st: { resolved: "تم الحل", monitoring: "تحت المراقبة", investigating: "قيد الفحص" },
    inc: {
      tanstack: { t: "تعليق الأزرار بسبب فشل تحميل وحدات TanStack", d: "Failed to fetch dynamically imported module يؤدي لعدم استجابة الواجهة.", r: "إعادة تشغيل خادم التطوير وتفعيل Telemetry لرصد أخطاء التحميل مستقبلاً." },
      hydration: { t: "Hydration Mismatch في صفحة المصادقة", d: "تباين بين رندر الخادم والعميل بسبب استخدام واجهات المتصفح أثناء SSR.", r: "تعطيل SSR لمسار /auth عبر ssr:false." },
      pdfcv: { t: "تحليل السيرة الذاتية لا يعمل على ملفات PDF", d: "قراءة الملف كنص خام أنتجت بايتات معطوبة.", r: "إضافة pdfjs-dist لاستخراج النص برمجياً مع تنبيه لملفات الـ Scanned PDF." },
      themes: { t: "الثيمات الفاتحة لا تظهر بشكل صحيح", d: "قائمة الثيمات قصيرة وخلفية الـ body تطغى على الثيمات الفاتحة.", r: "رفع ارتفاع القائمة وربط التدرّجات بمتغيرات الثيم مع override للفاتحة." },
      rls: { t: "تشديد سياسات RLS وحماية مفاتيح الذكاء الاصطناعي", d: "ثغرات قراءة عامة في جداول fl_invites, ai_agents, integration_keys.", r: "تشديد السياسات ونقل دوال SECURITY DEFINER إلى مخطط bmk_internal وإلغاء وصول العميل للمفاتيح." },
      xp: { t: "تجاوز نظام النقاط (XP Bypass)", d: "إمكانية منح النقاط عبر استدعاءات بدون تحقق من الخادم.", r: "تحويل award_xp إلى عملية محصّنة عبر supabaseAdmin مع تحقق سياقي. النظام معطّل حالياً بقرار إداري." },
    },
  },
  en: {
    title: "System Status",
    subtitle: "Live monitoring is not configured. Current service availability is unverified.",
    allOk: "Service health is currently unverified",
    disrupt: "Some services are experiencing issues",
    lastUpdate: "Live monitoring is not configured — this data is not current",
    servicesTitle: "Service health",
    incidentsTitle: "Historical updates — not current service health",
    action: "Action:",
    contact: "Facing an issue not listed here?",
    support: "Contact support",
    contactSuffix: "and we will investigate immediately.",
    services: {
      web: { name: "Web application", desc: "Main UI and routes" },
      auth: { name: "Authentication & sessions", desc: "Sign-in, password reset" },
      db: { name: "Database", desc: "User data reads and writes" },
      srv: { name: "Server functions", desc: "Server Functions & API routes" },
      ai: { name: "AI Gateway", desc: "Interviews, recommendations, assistant" },
      mail: { name: "Notifications & email", desc: "System messages and alerts" },
    },
    health: {
      operational: "Operational", degraded: "Degraded",
      down: "Down", maintenance: "Scheduled maintenance", unknown: "Unverified",
    },
    sev: { critical: "Critical", major: "Major", minor: "Minor" },
    st: { resolved: "Resolved", monitoring: "Monitoring", investigating: "Investigating" },
    inc: {
      tanstack: { t: "Buttons unresponsive due to TanStack module load failure", d: "'Failed to fetch dynamically imported module' caused UI freezes.", r: "Restarted dev server and enabled telemetry to catch chunk-load errors." },
      hydration: { t: "Hydration mismatch on auth page", d: "SSR/client divergence caused by browser-only APIs during SSR.", r: "Disabled SSR for /auth via ssr:false." },
      pdfcv: { t: "CV analysis failed on PDF files", d: "Reading the file as raw text produced garbled bytes.", r: "Added pdfjs-dist for programmatic text extraction with a warning for scanned PDFs." },
      themes: { t: "Light themes rendered incorrectly", d: "Theme menu was too short and body background overrode light themes.", r: "Increased menu height, bound gradients to theme variables with light overrides." },
      rls: { t: "Hardened RLS and protected AI keys", d: "Public read gaps in fl_invites, ai_agents, integration_keys tables.", r: "Tightened policies, moved SECURITY DEFINER functions to bmk_internal, revoked client access to keys." },
      xp: { t: "XP bypass vulnerability", d: "XP could be granted through unverified calls.", r: "Made award_xp a fortified operation via supabaseAdmin with contextual checks. Currently disabled by admin decision." },
    },
  },
};

const healthCls: Record<Health, { cls: string; dot: string }> = {
  operational: { cls: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10", dot: "bg-emerald-400" },
  degraded:    { cls: "text-amber-400 border-amber-500/30 bg-amber-500/10",       dot: "bg-amber-400" },
  down:        { cls: "text-red-400 border-red-500/30 bg-red-500/10",             dot: "bg-red-400" },
  maintenance: { cls: "text-sky-400 border-sky-500/30 bg-sky-500/10",             dot: "bg-sky-400" },
  unknown:     { cls: "text-slate-300 border-slate-500/30 bg-slate-500/10",          dot: "bg-slate-400" },
};
const sevCls: Record<Incident["severity"], string> = {
  critical: "text-red-300 border-red-500/40 bg-red-500/10",
  major:    "text-amber-300 border-amber-500/40 bg-amber-500/10",
  minor:    "text-sky-300 border-sky-500/40 bg-sky-500/10",
};
const stMeta: Record<Incident["status"], { cls: string; icon: React.ReactNode }> = {
  resolved:      { cls: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10", icon: <CheckCircle2 className="h-4 w-4" /> },
  monitoring:    { cls: "text-sky-300 border-sky-500/40 bg-sky-500/10",             icon: <Activity className="h-4 w-4" /> },
  investigating: { cls: "text-amber-300 border-amber-500/40 bg-amber-500/10",       icon: <AlertTriangle className="h-4 w-4" /> },
};

function StatusPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const allOperational = services.every((s) => s.status === "operational");
  const openIssues = incidents.filter((i) => i.status !== "resolved").length;
  const healthUnverified = services.some((s) => s.status === "unknown");
  const overall = allOperational && openIssues === 0
    ? { label: c.allOk, cls: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", dot: "bg-emerald-400" }
    : healthUnverified
      ? { label: c.allOk, cls: "text-slate-300 bg-slate-500/10 border-slate-500/30", dot: "bg-slate-400" }
      : { label: c.disrupt, cls: "text-amber-400 bg-amber-500/10 border-amber-500/30", dot: "bg-amber-400" };

  return (
    <div dir={dir}>
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <Section>
        <div className={`rounded-2xl border p-5 flex items-center justify-between gap-4 ${overall.cls}`}>
          <div className="flex items-center gap-3">
            <span className={`inline-block h-3 w-3 rounded-full ${overall.dot} animate-pulse`} />
            <h2 className="text-lg font-semibold">{overall.label}</h2>
          </div>
          <span className="text-xs opacity-80">{c.lastUpdate}</span>
        </div>

        <div className="mt-8">
          <h3 className="text-base font-semibold mb-3 text-foreground">{c.servicesTitle}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {services.map((s) => {
              const meta = healthCls[s.status];
              const info = c.services[s.key as keyof typeof c.services];
              return (
                <div key={s.key} className="rounded-xl border border-border bg-card/40 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted/30 p-2 text-muted-foreground">{s.icon}</div>
                    <div>
                      <div className="font-medium text-foreground">{info.name}</div>
                      <div className="text-xs text-muted-foreground">{info.desc}</div>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-2 text-xs px-2.5 py-1 rounded-full border ${meta.cls}`}>
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                    {c.health[s.status]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10">
          <h3 className="text-base font-semibold mb-3 text-foreground">{c.incidentsTitle}</h3>
          <div className="space-y-3">
            {incidents.map((i) => {
              const info = c.inc[i.key as keyof typeof c.inc];
              const st = stMeta[i.status];
              return (
                <div key={i.key} className="rounded-xl border border-border bg-card/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-medium text-foreground">{info.t}</h4>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${sevCls[i.severity]}`}>{c.sev[i.severity]}</span>
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${st.cls}`}>{st.icon}{c.st[i.status]}</span>
                      <span className="text-[11px] text-muted-foreground">{i.date}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{info.d}</p>
                  <p className="text-sm text-foreground/90 mt-1"><span className="text-muted-foreground">{c.action}</span> {info.r}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
          {c.contact} <Link to="/contact" className="text-primary underline underline-offset-4">{c.support}</Link> {c.contactSuffix}
        </div>
      </Section>
    </div>
  );
}
