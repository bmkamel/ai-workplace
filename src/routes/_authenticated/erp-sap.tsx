import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { FileText, ShoppingCart, PackageCheck, Receipt, Users, Building2, Database } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/erp-sap")({
  head: () => ({ meta: [{ title: "SAP-Style ERP — BMK" }] }),
  component: ErpSapLayout,
});

const MODULES = [
  { code: "XK01", path: "/erp-sap/vendors", icon: Building2, en: "Vendor Master", ar: "بيانات الموردين" },
  { code: "XD01", path: "/erp-sap/customers", icon: Users, en: "Customer Master", ar: "بيانات العملاء" },
  { code: "ME21N", path: "/erp-sap/me21n", icon: ShoppingCart, en: "Create Purchase Order", ar: "إنشاء أمر شراء" },
  { code: "MIGO", path: "/erp-sap/migo", icon: PackageCheck, en: "Goods Receipt", ar: "استلام البضاعة" },
  { code: "FB60", path: "/erp-sap/fb60", icon: Receipt, en: "Enter Vendor Invoice", ar: "فاتورة مورد" },
  { code: "FB70", path: "/erp-sap/fb70", icon: FileText, en: "Enter Customer Invoice", ar: "فاتورة عميل" },
] as const;

function ErpSapLayout() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const loc = useLocation();
  const isHub = loc.pathname === "/erp-sap" || loc.pathname === "/erp-sap/";
  return (
    <div className="min-h-screen bg-navy-deep">
      <div className="border-b border-gold/20 bg-navy-deep/90 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-2">
          <Link to="/erp-sap" className="font-display text-gold text-lg mr-4 flex items-center gap-2">
            <Database className="h-5 w-5" /> SAP ERP {ar ? "(تجريبي)" : "(Sandbox)"}
          </Link>
          {MODULES.map((m) => (
            <Link
              key={m.code}
              to={m.path}
              className="px-3 py-1.5 text-xs font-mono rounded border border-gold/30 text-cream/80 hover:bg-gold/10 hover:text-gold"
            >
              {m.code}
            </Link>
          ))}
        </div>
      </div>
      {isHub ? <HubGrid ar={ar} /> : <Outlet />}
    </div>
  );
}

function HubGrid({ ar }: { ar: boolean }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-cream">{ar ? "محاكي SAP S/4HANA" : "SAP S/4HANA Simulator"}</h1>
        <p className="text-cream/70 mt-2 max-w-2xl">{ar ? "شاشات إدخال البيانات الحقيقية مع توليد القيود تلقائياً في الخلفية (FI/MM/SD)." : "Real operational data-entry screens. Journal entries are generated automatically (FI/MM/SD)."}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MODULES.map((m) => (
          <Link key={m.code} to={m.path} className="group rounded-xl border border-gold/30 bg-card/40 p-6 hover:border-gold transition">
            <div className="flex items-center justify-between mb-3">
              <m.icon className="h-7 w-7 text-gold" />
              <span className="font-mono text-xs text-gold/80 bg-gold/10 px-2 py-1 rounded">{m.code}</span>
            </div>
            <h3 className="font-display text-cream text-lg">{ar ? m.ar : m.en}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
