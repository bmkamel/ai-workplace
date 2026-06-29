import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { FileText, Database, Receipt } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-sage")({
  head: () => ({ meta: [{ title: "Sage X3 Simulator — BMK" }] }),
  component: SgHub,
});

function SgHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!(path === "/erp-sage" || path === "/erp-sage/")) return <Outlet />;
  const tiles = [
    { to: "/erp-sage/invoice", icon: Receipt, en: "Purchase Invoice (PIH)", ar: "فاتورة مشتريات" },
    { to: "/erp", icon: Database, en: "Chart of Accounts", ar: "شجرة الحسابات" },
    { to: "/financial-reports", icon: FileText, en: "Financial Reports", ar: "التقارير المالية" },
  ] as const;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">SAGE X3 ENTERPRISE — SIMULATION</span>
        <h1 className="font-display text-2xl text-cream">{ar ? "محاكي Sage X3" : "Sage X3 Simulator"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "تجربة Sage X3 — كل فاتورة مشتريات (PIH) ترحّل قيداً تلقائياً." : "Sage X3 experience — every purchase invoice (PIH) auto-posts a journal entry."}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="rounded-xl border border-green-700/40 bg-card/40 p-4 hover:border-green-500 transition">
            <t.icon className="h-5 w-5 text-green-400 mb-2" />
            <h3 className="font-display text-cream">{ar ? t.ar : t.en}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
