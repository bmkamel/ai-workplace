import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import {
  Users2, Building2, BookOpen, GraduationCap, ShieldAlert,
  BarChart3, Settings, FileSpreadsheet, Boxes, Eye, Palette,
} from "lucide-react";
import { AdminBreadcrumbs } from "@/components/site/AdminBreadcrumbs";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "لوحة الإدارة — BMK" }] }),
  component: AdminIndexPage,
});

const sections = [
  { to: "/admin/users", icon: Users2, ar: "إدارة المستخدمين", en: "User management" },
  { to: "/admin/companies", icon: Building2, ar: "الشركات الافتراضية", en: "Virtual companies" },
  { to: "/admin/modules", icon: BookOpen, ar: "الوحدات التعليمية", en: "Learning modules" },
  { to: "/admin/vacancies", icon: GraduationCap, ar: "الوظائف", en: "Vacancies" },
  { to: "/admin/permissions", icon: ShieldAlert, ar: "الصلاحيات", en: "Permissions" },
  { to: "/admin/growth", icon: BarChart3, ar: "النمو والتحليلات", en: "Growth & analytics" },
  { to: "/admin/content", icon: FileSpreadsheet, ar: "إدارة المحتوى", en: "Content management" },
  { to: "/admin/ai-agents", icon: Boxes, ar: "وكلاء الذكاء الاصطناعي", en: "AI agents" },
  { to: "/admin/page-visibility", icon: Eye, ar: "إظهار/إخفاء الصفحات", en: "Page visibility" },
  { to: "/admin/branding", icon: Palette, ar: "الهوية والعلامة", en: "Branding" },
] as const;

function AdminIndexPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-12" dir={ar ? "rtl" : "ltr"}>
      <AdminBreadcrumbs />
      <h1 className="font-display text-3xl text-cream mb-2">
        {ar ? "لوحة الإدارة" : "Admin dashboard"}
      </h1>
      <p className="text-cream/60 text-sm mb-8">
        {ar ? "اختر قسمًا للبدء" : "Choose a section to get started"}
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className="flex items-center gap-3 rounded-xl border border-gold/20 bg-card/40 p-4 hover:bg-card/70 hover:border-gold/40 transition group"
          >
            <s.icon className="h-6 w-6 text-gold shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-cream font-medium">{ar ? s.ar : s.en}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
