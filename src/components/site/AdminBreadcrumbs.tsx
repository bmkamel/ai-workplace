import { Link, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem,
  BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ChevronLeft, ChevronRight } from "lucide-react";

const LABELS: Record<string, { ar: string; en: string }> = {
  users:              { ar: "إدارة المستخدمين",          en: "User management" },
  companies:          { ar: "الشركات الافتراضية",        en: "Virtual companies" },
  modules:            { ar: "الوحدات التعليمية",         en: "Learning modules" },
  vacancies:          { ar: "الوظائف",                   en: "Vacancies" },
  permissions:        { ar: "الصلاحيات",                 en: "Permissions" },
  growth:             { ar: "النمو والتحليلات",          en: "Growth & analytics" },
  content:            { ar: "إدارة المحتوى",             en: "Content management" },
  "ai-agents":        { ar: "وكلاء الذكاء الاصطناعي",    en: "AI agents" },
  "page-visibility":  { ar: "إظهار/إخفاء الصفحات",      en: "Page visibility" },
  branding:           { ar: "الهوية والعلامة",           en: "Branding" },
  "ai-content":       { ar: "محتوى الذكاء الاصطناعي",    en: "AI content" },
  "ai-gateway-logs":  { ar: "سجلات البوابة الذكية",      en: "AI gateway logs" },
  "ai-providers":     { ar: "مزودو الذكاء الاصطناعي",    en: "AI providers" },
  "ai-skills":        { ar: "مهارات الذكاء الاصطناعي",   en: "AI skills" },
  "approval-matrix":  { ar: "مصفوفة الموافقات",          en: "Approval matrix" },
  "audit-logs":       { ar: "سجلات التدقيق",             en: "Audit logs" },
  competencies:       { ar: "الكفاءات",                  en: "Competencies" },
  "contact-submissions": { ar: "رسائل التواصل",          en: "Contact submissions" },
  "content-control":  { ar: "التحكم بالمحتوى",           en: "Content control" },
  departments:        { ar: "الأقسام",                   en: "Departments" },
  "dev-studio":       { ar: "استديو المطورين",           en: "Dev studio" },
  "industry-coa":     { ar: "دليل حسابات القطاعات",      en: "Industry COA" },
  integrations:       { ar: "التكاملات",                 en: "Integrations" },
  "job-grades":       { ar: "درجات الوظائف",             en: "Job grades" },
  paypal:             { ar: "PayPal",                    en: "PayPal" },
  scenarios:          { ar: "السيناريوهات",              en: "Scenarios" },
  "seed-sectors":     { ar: "القطاعات الأساسية",         en: "Seed sectors" },
  seo:                { ar: "تحسين محركات البحث",        en: "SEO" },
  "standard-videos":  { ar: "الفيديوهات المعيارية",      en: "Standard videos" },
  standards:          { ar: "المعايير",                  en: "Standards" },
};

export function AdminBreadcrumbs() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const segments = pathname.replace(/\/$/, "").split("/").filter(Boolean);
  const adminIdx = segments.indexOf("admin");
  if (adminIdx === -1) return null;

  const sub = segments[adminIdx + 1];
  const Sep = ar ? ChevronLeft : ChevronRight;

  return (
    <Breadcrumb className="mb-4" dir={ar ? "rtl" : "ltr"}>
      <BreadcrumbList>
        <BreadcrumbItem>
          {sub ? (
            <BreadcrumbLink asChild>
              <Link to="/admin" className="text-gold/80 hover:text-gold">
                {ar ? "لوحة الإدارة" : "Admin"}
              </Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage className="text-cream/80">
              {ar ? "لوحة الإدارة" : "Admin"}
            </BreadcrumbPage>
          )}
        </BreadcrumbItem>
        {sub && (
          <>
            <BreadcrumbSeparator><Sep className="h-3.5 w-3.5" /></BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-cream">
                {ar ? (LABELS[sub]?.ar ?? sub) : (LABELS[sub]?.en ?? sub)}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
