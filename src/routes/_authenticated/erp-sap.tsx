import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { ShoppingCart, PackageCheck, Receipt, FileText, Users, Building2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { SapShellBar, SapTile, SapBtn } from "@/components/sap/SapUi";
import { seedSapDemoData } from "@/lib/erp-sap.functions";

export const Route = createFileRoute("/_authenticated/erp-sap")({
  head: () => ({ meta: [{ title: "SAP S/4HANA Fiori — BMK" }] }),
  component: ErpSapLayout,
});

type Tile = { code: string; path: string; icon: React.ComponentType<{ className?: string }>; en: string; ar: string; kpi?: string; accent?: string };

const GROUPS: Array<{ en: string; ar: string; tiles: Tile[] }> = [
  {
    en: "Master Data", ar: "البيانات الرئيسية",
    tiles: [
      { code: "XK01", path: "/erp-sap/vendors", icon: Building2, en: "Vendor Master", ar: "بيانات الموردين", accent: "#0a6ed1" },
      { code: "XD01", path: "/erp-sap/customers", icon: Users, en: "Customer Master", ar: "بيانات العملاء", accent: "#0a6ed1" },
    ],
  },
  {
    en: "Procurement (MM)", ar: "المشتريات (MM)",
    tiles: [
      { code: "ME21N", path: "/erp-sap/me21n", icon: ShoppingCart, en: "Create Purchase Order", ar: "إنشاء أمر شراء", accent: "#0a6ed1" },
      { code: "MIGO", path: "/erp-sap/migo", icon: PackageCheck, en: "Goods Receipt", ar: "استلام البضاعة", accent: "#0a6ed1" },
    ],
  },
  {
    en: "Finance (FI)", ar: "الحسابات المالية (FI)",
    tiles: [
      { code: "FB60", path: "/erp-sap/fb60", icon: Receipt, en: "Enter Vendor Invoice", ar: "فاتورة مورد", accent: "#e9730c" },
      { code: "FB70", path: "/erp-sap/fb70", icon: FileText, en: "Enter Customer Invoice", ar: "فاتورة عميل", accent: "#e9730c" },
    ],
  },
];

function ErpSapLayout() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const loc = useLocation();
  const isHub = loc.pathname === "/erp-sap" || loc.pathname === "/erp-sap/";
  return (
    <div className="sap-theme min-h-screen" style={{ background: "#f7f7f7", color: "#32363a", fontFamily: '"72", Arial, sans-serif' }}>
      <SapShellBar title={ar ? "SAP S/4HANA — بيئة التدريب" : "SAP S/4HANA — Training Client 100"} ar={ar} />
      {isHub ? <Launchpad ar={ar} /> : <Outlet />}
    </div>
  );
}

function Launchpad({ ar }: { ar: boolean }) {
  const [busy, setBusy] = useState(false);
  const seed = useServerFn(seedSapDemoData);
  async function loadDemo() {
    setBusy(true);
    try {
      const r = await seed({});
      toast.success(ar
        ? `تم تحميل ${r.vendors} مورد و ${r.customers} عميل تجريبي`
        : `Loaded ${r.vendors} vendors & ${r.customers} customers`);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="text-[11px] text-[#6a6d70] uppercase tracking-wide">{ar ? "الصفحة الرئيسية" : "Home"}</div>
          <h1 className="text-[24px] font-light text-[#32363a] mt-1">{ar ? "لوحة تشغيل Fiori" : "Fiori Launchpad"}</h1>
        </div>
        <SapBtn variant="emphasized" disabled={busy} onClick={loadDemo}>
          <Sparkles className="h-4 w-4" />
          {busy ? (ar ? "…جارٍ التحميل" : "Loading…") : (ar ? "تحميل بيانات تجريبية" : "Load Demo Data")}
        </SapBtn>
      </div>
      <div className="space-y-8">
        {GROUPS.map((g) => (
          <section key={g.en}>
            <h2 className="text-[13px] font-semibold text-[#6a6d70] uppercase tracking-wide mb-3 border-b border-[#e5e5e5] pb-2">
              {ar ? g.ar : g.en}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {g.tiles.map((t) => (
                <SapTile
                  key={t.code}
                  to={t.path}
                  code={t.code}
                  title={ar ? t.ar : t.en}
                  icon={t.icon}
                  accent={t.accent}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <footer className="mt-10 pt-4 border-t border-[#e5e5e5] text-[11px] text-[#6a6d70] flex justify-between">
        <span>SAP S/4HANA 2023 · Client 100 · {ar ? "بيئة تدريبية" : "Training"}</span>
        <span>© BMK Academy</span>
      </footer>
    </div>
  );
}
