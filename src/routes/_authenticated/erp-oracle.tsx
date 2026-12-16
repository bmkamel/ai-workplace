import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { OracleTopBar, OracleInfolet, OracleBadge } from "@/components/oracle/OracleUi";

export const Route = createFileRoute("/_authenticated/erp-oracle")({
  head: () => ({ meta: [{ title: "Oracle Fusion Simulator — BMK" }] }),
  component: OracleHub,
});

function OracleHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-oracle" || path === "/erp-oracle/";
  if (!isHub) return (
    <div className="min-h-screen bg-white">
      <OracleTopBar title={ar ? "المالية" : "Financials"} ar={ar} />
      <Outlet />
    </div>
  );
  return (
    <div className="min-h-screen bg-[#f5f4f2]">
      <OracleTopBar title={ar ? "المالية" : "Financials"} ar={ar} />
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-[24px] font-normal text-[#312d2a]" style={{ fontFamily: '"Oracle Sans", "Helvetica Neue"' }}>{ar ? "الصفحة الرئيسية للمالية" : "Financials — Home"}</h1>
            <p className="text-[13px] text-[#666] mt-1">{ar ? "Infolets حية من محرك المحاسبة." : "Live infolets from the accounting engine."}</p>
          </div>
          <OracleBadge />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <OracleInfolet to="/erp-oracle/ap-invoice" title={ar ? "فواتير الموردين" : "Payables"} kpi="10" sub={ar ? "قيد المعالجة" : "In process"} />
          <OracleInfolet to="/erp-sap/customers" title={ar ? "العملاء" : "Receivables"} kpi="8" sub={ar ? "مستحقة" : "Open"} accent="#0572CE" />
          <OracleInfolet to="/erp" title={ar ? "شجرة الحسابات" : "General Ledger"} kpi="—" sub={ar ? "الأستاذ العام" : "COA"} accent="#3A7A00" />
          <OracleInfolet to="/financial-reports" title={ar ? "التقارير" : "Reports"} kpi="—" sub={ar ? "تقارير مالية" : "Financial reports"} accent="#8A4BA0" />
        </div>
      <ErpSimulatorWorkbench system="oracle" ar={ar} />
      </div>
    </div>
  );
}
