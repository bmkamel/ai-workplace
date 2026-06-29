import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, AlertTriangle, Activity, ShieldCheck, Cpu, Database, Bot, Mail } from "lucide-react";
import { PageHeader, Section } from "@/components/site/Section";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "حالة النظام — BMK" },
      {
        name: "description",
        content:
          "صفحة حالة منصة BMK: حالة الخدمات اللحظية، الأعطال المعروفة، والتحديثات الأخيرة.",
      },
      { property: "og:title", content: "حالة النظام — BMK" },
      {
        property: "og:description",
        content: "تابع توفر الخدمات والأعطال المعروفة وآخر التحديثات.",
      },
      { property: "og:url", content: "/status" },
    ],
    links: [{ rel: "canonical", href: "/status" }],
  }),
  component: StatusPage,
});

type Health = "operational" | "degraded" | "down" | "maintenance";

const services: { name: string; desc: string; icon: React.ReactNode; status: Health }[] = [
  { name: "تطبيق الويب", desc: "الواجهة الرئيسية والمسارات", icon: <Activity className="h-5 w-5" />, status: "operational" },
  { name: "المصادقة وإدارة الجلسات", desc: "تسجيل الدخول، إعادة تعيين كلمة السر", icon: <ShieldCheck className="h-5 w-5" />, status: "operational" },
  { name: "قاعدة البيانات", desc: "قراءة وكتابة بيانات المستخدمين", icon: <Database className="h-5 w-5" />, status: "operational" },
  { name: "وظائف الخادم", desc: "Server Functions و API Routes", icon: <Cpu className="h-5 w-5" />, status: "operational" },
  { name: "بوابة الذكاء الاصطناعي", desc: "المقابلات، التوصيات، المساعد", icon: <Bot className="h-5 w-5" />, status: "operational" },
  { name: "الإشعارات والبريد", desc: "رسائل النظام والتنبيهات", icon: <Mail className="h-5 w-5" />, status: "operational" },
];

type Incident = {
  title: string;
  description: string;
  resolution: string;
  date: string;
  severity: "critical" | "major" | "minor";
  status: "resolved" | "monitoring" | "investigating";
};

const incidents: Incident[] = [
  {
    title: "تعليق الأزرار بسبب فشل تحميل وحدات TanStack",
    description: "Failed to fetch dynamically imported module يؤدي لعدم استجابة الواجهة.",
    resolution: "إعادة تشغيل خادم التطوير وتفعيل Telemetry لرصد أخطاء التحميل مستقبلاً.",
    date: "2026-06-29", severity: "major", status: "resolved",
  },
  {
    title: "Hydration Mismatch في صفحة المصادقة",
    description: "تباين بين رندر الخادم والعميل بسبب استخدام واجهات المتصفح أثناء SSR.",
    resolution: "تعطيل SSR لمسار /auth عبر ssr:false.",
    date: "2026-06-29", severity: "minor", status: "resolved",
  },
  {
    title: "تحليل السيرة الذاتية لا يعمل على ملفات PDF",
    description: "قراءة الملف كنص خام أنتجت بايتات معطوبة.",
    resolution: "إضافة pdfjs-dist لاستخراج النص برمجياً مع تنبيه لملفات الـ Scanned PDF.",
    date: "2026-06-28", severity: "major", status: "resolved",
  },
  {
    title: "الثيمات الفاتحة لا تظهر بشكل صحيح",
    description: "قائمة الثيمات قصيرة وخلفية الـ body تطغى على الثيمات الفاتحة.",
    resolution: "رفع ارتفاع القائمة وربط التدرّجات بمتغيرات الثيم مع override للفاتحة.",
    date: "2026-06-28", severity: "minor", status: "resolved",
  },
  {
    title: "تشديد سياسات RLS وحماية مفاتيح الذكاء الاصطناعي",
    description: "ثغرات قراءة عامة في جداول fl_invites, ai_agents, integration_keys.",
    resolution: "تشديد السياسات ونقل دوال SECURITY DEFINER إلى مخطط bmk_internal وإلغاء وصول العميل للمفاتيح.",
    date: "2026-06-27", severity: "critical", status: "resolved",
  },
  {
    title: "تجاوز نظام النقاط (XP Bypass)",
    description: "إمكانية منح النقاط عبر استدعاءات بدون تحقق من الخادم.",
    resolution: "تحويل award_xp إلى عملية محصّنة عبر supabaseAdmin مع تحقق سياقي. النظام معطّل حالياً بقرار إداري.",
    date: "2026-06-26", severity: "major", status: "resolved",
  },
];

const healthMeta: Record<Health, { label: string; cls: string; dot: string }> = {
  operational: { label: "تعمل بشكل طبيعي", cls: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10", dot: "bg-emerald-400" },
  degraded:    { label: "أداء منخفض",        cls: "text-amber-400 border-amber-500/30 bg-amber-500/10",      dot: "bg-amber-400" },
  down:        { label: "متوقفة",             cls: "text-red-400 border-red-500/30 bg-red-500/10",            dot: "bg-red-400" },
  maintenance: { label: "صيانة مجدولة",       cls: "text-sky-400 border-sky-500/30 bg-sky-500/10",            dot: "bg-sky-400" },
};

const severityMeta: Record<Incident["severity"], { label: string; cls: string }> = {
  critical: { label: "حرج",   cls: "text-red-300 border-red-500/40 bg-red-500/10" },
  major:    { label: "كبير",  cls: "text-amber-300 border-amber-500/40 bg-amber-500/10" },
  minor:    { label: "بسيط",  cls: "text-sky-300 border-sky-500/40 bg-sky-500/10" },
};

const statusMeta: Record<Incident["status"], { label: string; cls: string; icon: React.ReactNode }> = {
  resolved:      { label: "تم الحل",     cls: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10", icon: <CheckCircle2 className="h-4 w-4" /> },
  monitoring:    { label: "تحت المراقبة", cls: "text-sky-300 border-sky-500/40 bg-sky-500/10",            icon: <Activity className="h-4 w-4" /> },
  investigating: { label: "قيد الفحص",   cls: "text-amber-300 border-amber-500/40 bg-amber-500/10",      icon: <AlertTriangle className="h-4 w-4" /> },
};

function StatusPage() {
  const allOperational = services.every((s) => s.status === "operational");
  const openIssues = incidents.filter((i) => i.status !== "resolved").length;
  const overall = allOperational && openIssues === 0
    ? { label: "جميع الأنظمة تعمل بشكل طبيعي", cls: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", dot: "bg-emerald-400" }
    : { label: "توجد اضطرابات في بعض الخدمات", cls: "text-amber-400 bg-amber-500/10 border-amber-500/30", dot: "bg-amber-400" };

  return (
    <>
      <PageHeader
        title="حالة النظام"
        subtitle="تابع توفّر خدمات منصة BMK والأعطال المعروفة والتحديثات الأخيرة."
      />
      <Section>
        {/* Overall banner */}
        <div className={`rounded-2xl border p-5 flex items-center justify-between gap-4 ${overall.cls}`}>
          <div className="flex items-center gap-3">
            <span className={`inline-block h-3 w-3 rounded-full ${overall.dot} animate-pulse`} />
            <h2 className="text-lg font-semibold">{overall.label}</h2>
          </div>
          <span className="text-xs opacity-80">آخر تحديث: 29 يونيو 2026</span>
        </div>

        {/* Services */}
        <div className="mt-8">
          <h3 className="text-base font-semibold mb-3 text-foreground">حالة الخدمات</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {services.map((s) => {
              const m = healthMeta[s.status];
              return (
                <div key={s.name} className="rounded-xl border border-border bg-card/40 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted/30 p-2 text-muted-foreground">{s.icon}</div>
                    <div>
                      <div className="font-medium text-foreground">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.desc}</div>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-2 text-xs px-2.5 py-1 rounded-full border ${m.cls}`}>
                    <span className={`h-2 w-2 rounded-full ${m.dot}`} />
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Incidents */}
        <div className="mt-10">
          <h3 className="text-base font-semibold mb-3 text-foreground">الأعطال المعروفة والمعالجات الأخيرة</h3>
          <div className="space-y-3">
            {incidents.map((i, idx) => {
              const sev = severityMeta[i.severity];
              const st = statusMeta[i.status];
              return (
                <div key={idx} className="rounded-xl border border-border bg-card/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-medium text-foreground">{i.title}</h4>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${sev.cls}`}>{sev.label}</span>
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${st.cls}`}>{st.icon}{st.label}</span>
                      <span className="text-[11px] text-muted-foreground">{i.date}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{i.description}</p>
                  <p className="text-sm text-foreground/90 mt-1"><span className="text-muted-foreground">الإجراء:</span> {i.resolution}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 rounded-xl border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
          هل تواجه مشكلة غير مذكورة هنا؟ <Link to="/contact" className="text-primary underline underline-offset-4">تواصل مع الدعم</Link> وسنقوم بفحصها فوراً.
        </div>
      </Section>
    </>
  );
}
