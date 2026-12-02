import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Briefcase, Shield, Wrench, Route, GraduationCap,
  Library, Search as SearchIcon, FileText, CreditCard, Info, Building2,
  Calculator, BarChart3, Receipt, Wallet, Boxes, ShoppingCart,
  Bot, BookOpen, Landmark, Package, FileSpreadsheet, PieChart,
} from "lucide-react";
import {
  CommandDialog, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem, CommandSeparator,
} from "@/components/ui/command";
import { useLang } from "@/i18n/LanguageProvider";

const PAGES = [
  { to: "/dashboard", icon: LayoutDashboard, ar: "لوحة التحكم", en: "Dashboard", keywords: "home main" },
  { to: "/workspace", icon: Building2, ar: "بيئة العمل", en: "Workspace", keywords: "office desktop" },
  { to: "/admin", icon: Shield, ar: "لوحة الإدارة", en: "Admin", keywords: "manage users" },
  { to: "/tools", icon: Wrench, ar: "أدوات مجانية", en: "Free Tools", keywords: "calculator depreciation vat" },
  { to: "/career-paths", icon: Route, ar: "المسارات المهنية", en: "Career Paths", keywords: "accounting finance" },
  { to: "/academies", icon: GraduationCap, ar: "الأكاديميات", en: "Academies", keywords: "learn courses" },
  { to: "/library", icon: Library, ar: "المكتبة", en: "Library", keywords: "standards ifrs ipsas" },
  { to: "/jobs", icon: Briefcase, ar: "الوظائف الافتراضية", en: "Virtual Jobs", keywords: "vacancies apply" },
  { to: "/cv-builder", icon: FileText, ar: "صانع السيرة الذاتية", en: "CV Builder", keywords: "resume" },
  { to: "/pricing", icon: CreditCard, ar: "الأسعار", en: "Pricing", keywords: "plans subscription" },
  { to: "/about", icon: Info, ar: "عن المنصة", en: "About", keywords: "contact" },
  { to: "/simulation", icon: SearchIcon, ar: "المحاكاة", en: "Simulation", keywords: "practice erp" },
] as const;

const ERP_MODULES = [
  { to: "/erp", icon: Calculator, ar: "النظام المحاسبي", en: "ERP / GL", keywords: "journal ledger accounting" },
  { to: "/financial-reports", icon: FileSpreadsheet, ar: "التقارير المالية", en: "Financial Reports", keywords: "balance sheet income" },
  { to: "/tax", icon: Receipt, ar: "الضرائب", en: "Tax & VAT", keywords: "vat returns" },
  { to: "/payroll", icon: Wallet, ar: "الرواتب", en: "Payroll", keywords: "salary wages" },
  { to: "/treasury", icon: Landmark, ar: "الخزينة", en: "Treasury", keywords: "cash bank" },
  { to: "/procurement", icon: ShoppingCart, ar: "المشتريات", en: "Procurement", keywords: "purchase orders" },
  { to: "/inventory", icon: Boxes, ar: "المخزون", en: "Inventory", keywords: "stock warehouse" },
  { to: "/fixed-assets", icon: Package, ar: "الأصول الثابتة", en: "Fixed Assets", keywords: "depreciation register" },
  { to: "/analytics", icon: BarChart3, ar: "التحليلات", en: "Analytics", keywords: "kpi executive" },
  { to: "/financial-ratios", icon: PieChart, ar: "النسب المالية", en: "Financial Ratios", keywords: "liquidity profitability" },
  { to: "/assistant", icon: Bot, ar: "المساعد الذكي", en: "AI Assistant", keywords: "help chat ai" },
  { to: "/knowledge-base", icon: BookOpen, ar: "قاعدة المعرفة", en: "Knowledge Base", keywords: "guides standards" },
] as const;

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { lang } = useLang();
  const ar = lang === "ar";

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(to: string) {
    setOpen(false);
    navigate({ to });
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder={ar ? "ابحث عن صفحة…" : "Search pages…"} />
      <CommandList>
        <CommandEmpty>{ar ? "لا توجد نتائج" : "No results found."}</CommandEmpty>
        <CommandGroup heading={ar ? "الصفحات" : "Pages"}>
          {PAGES.map((p) => (
            <CommandItem
              key={p.to}
              value={`${p.en} ${p.ar} ${p.keywords}`}
              onSelect={() => go(p.to)}
            >
              <p.icon className="h-4 w-4 shrink-0" />
              <span>{ar ? p.ar : p.en}</span>
              <span className="ml-auto text-xs text-muted-foreground opacity-50">{p.to}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading={ar ? "الوحدات المالية" : "ERP Modules"}>
          {ERP_MODULES.map((p) => (
            <CommandItem
              key={p.to}
              value={`${p.en} ${p.ar} ${p.keywords}`}
              onSelect={() => go(p.to)}
            >
              <p.icon className="h-4 w-4 shrink-0" />
              <span>{ar ? p.ar : p.en}</span>
              <span className="ml-auto text-xs text-muted-foreground opacity-50">{p.to}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
