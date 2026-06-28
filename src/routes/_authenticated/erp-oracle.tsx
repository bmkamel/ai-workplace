import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { Database, FileText, Receipt, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-oracle")({
  head: () => ({ meta: [{ title: "Oracle Fusion Simulator — BMK" }] }),
  component: OracleHub,
});

function OracleHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-oracle" || path === "/erp-oracle/";
  if (!isHub) return <Outlet />;
  const tiles = [
    { to: "/erp-oracle/ap-invoice", icon: Receipt, en: "AP Invoice", ar: "فاتورة موردين", code: "AP" },
    { to: "/erp-sap/customers", icon: Users, en: "Suppliers (re-use)", ar: "الموردون (استخدام مشترك)", code: "—" },
    { to: "/erp", icon: Database, en: "Chart of Accounts", ar: "شجرة الحسابات", code: "GL" },
    { to: "/financial-reports", icon: FileText, en: "Financial Reports", ar: "التقارير المالية", code: "RPT" },
  ] as const;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">ORACLE FUSION CLOUD ERP — SIMULATION</span>
        <h1 className="font-display text-2xl text-cream">{ar ? "محاكي Oracle Fusion" : "Oracle Fusion Simulator"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "شاشات بأسلوب Oracle Fusion. كل معاملة تُولّد قيداً تلقائياً في الأستاذ العام." : "Oracle Fusion-style screens. Each transaction auto-generates a GL entry."}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="rounded-xl border border-gold/30 bg-card/40 p-4 hover:border-gold transition">
            <div className="flex items-start justify-between mb-2">
              <t.icon className="h-5 w-5 text-gold" />
              <span className="text-[10px] font-mono text-cream/40">{t.code}</span>
            </div>
            <h3 className="font-display text-cream">{ar ? t.ar : t.en}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
