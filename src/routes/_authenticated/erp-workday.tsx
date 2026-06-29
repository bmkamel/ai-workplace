import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { FileText, Database, Receipt } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-workday")({
  head: () => ({ meta: [{ title: "Workday Financials — BMK" }] }),
  component: WdHub,
});

function WdHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!(path === "/erp-workday" || path === "/erp-workday/")) return <Outlet />;
  const tiles = [
    { to: "/erp-workday/invoice", icon: Receipt, en: "Supplier Invoice", ar: "فاتورة مورد" },
    { to: "/erp", icon: Database, en: "Chart of Accounts", ar: "شجرة الحسابات" },
    { to: "/financial-reports", icon: FileText, en: "Financial Reports", ar: "التقارير المالية" },
  ] as const;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">WORKDAY FINANCIAL MANAGEMENT — SIMULATION</span>
        <h1 className="font-display text-2xl text-cream">{ar ? "محاكي Workday" : "Workday Simulator"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "تجربة Workday Financials — كل فاتورة ترحّل قيداً تلقائياً." : "Workday Financials experience — every invoice auto-posts a journal entry."}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="rounded-xl border border-orange-500/30 bg-card/40 p-4 hover:border-orange-400 transition">
            <t.icon className="h-5 w-5 text-orange-400 mb-2" />
            <h3 className="font-display text-cream">{ar ? t.ar : t.en}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
