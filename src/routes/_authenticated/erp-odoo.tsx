import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { Receipt, FileText, Database } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-odoo")({
  head: () => ({ meta: [{ title: "Odoo Simulator — BMK" }] }),
  component: OdooHub,
});

function OdooHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!(path === "/erp-odoo" || path === "/erp-odoo/")) return <Outlet />;
  const tiles = [
    { to: "/erp-odoo/bill", icon: Receipt, en: "Vendor Bill / Customer Invoice", ar: "فاتورة مورد / عميل" },
    { to: "/erp", icon: Database, en: "Chart of Accounts", ar: "شجرة الحسابات" },
    { to: "/financial-reports", icon: FileText, en: "Financial Reports", ar: "التقارير المالية" },
  ] as const;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">ODOO ENTERPRISE — SIMULATION</span>
        <h1 className="font-display text-2xl text-cream">{ar ? "محاكي Odoo" : "Odoo Simulator"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "تجربة Odoo Accounting — account.move ينشئ القيد تلقائياً." : "Odoo Accounting experience — account.move auto-creates the journal entry."}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="rounded-xl border border-violet-500/30 bg-card/40 p-4 hover:border-violet-400 transition">
            <t.icon className="h-5 w-5 text-violet-400 mb-2" />
            <h3 className="font-display text-cream">{ar ? t.ar : t.en}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
