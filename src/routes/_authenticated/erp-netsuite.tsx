import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { FileText, Database, Receipt } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-netsuite")({
  head: () => ({ meta: [{ title: "NetSuite Simulator — BMK" }] }),
  component: NsHub,
});

function NsHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!(path === "/erp-netsuite" || path === "/erp-netsuite/")) return <Outlet />;
  const tiles = [
    { to: "/erp-netsuite/bill", icon: Receipt, en: "Vendor Bill / Invoice", ar: "فاتورة مورد / عميل" },
    { to: "/erp", icon: Database, en: "Chart of Accounts", ar: "شجرة الحسابات" },
    { to: "/financial-reports", icon: FileText, en: "Financial Reports", ar: "التقارير المالية" },
  ] as const;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">ORACLE NETSUITE ERP — SIMULATION</span>
        <h1 className="font-display text-2xl text-cream">{ar ? "محاكي NetSuite" : "NetSuite Simulator"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "تجربة NetSuite — كل معاملة ترحّل قيداً تلقائياً." : "NetSuite experience — every transaction auto-posts a journal entry."}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="rounded-xl border border-emerald-700/40 bg-card/40 p-4 hover:border-emerald-500 transition">
            <t.icon className="h-5 w-5 text-emerald-400 mb-2" />
            <h3 className="font-display text-cream">{ar ? t.ar : t.en}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
