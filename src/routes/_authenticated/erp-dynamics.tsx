import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { D365TopBar, D365CommandBar, D365Page, D365Tile } from "@/components/d365/D365Ui";

export const Route = createFileRoute("/_authenticated/erp-dynamics")({
  head: () => ({ meta: [{ title: "Dynamics 365 Finance Simulator — BMK" }] }),
  component: D365Hub,
});

function D365Hub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-dynamics" || path === "/erp-dynamics/";
  if (!isHub) return (
    <div className="min-h-screen bg-white">
      <D365TopBar ar={ar} area={ar ? "المالية والعمليات" : "Finance and Operations"} />
      <D365CommandBar />
      <Outlet />
    </div>
  );
  return (
    <div className="min-h-screen bg-white">
      <D365TopBar ar={ar} area={ar ? "المالية والعمليات" : "Finance and Operations"} />
      <D365CommandBar />
      <D365Page title={ar ? "مساحة عمل مدير المالية" : "Financial Controller Workspace"} subtitle={ar ? "Simulated Environment — BMK Training" : "Simulated Environment — BMK Training"}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <D365Tile to="/erp-dynamics/invoice" title={ar ? "فواتير الموردين" : "Vendor invoices"} kpi="10" sub={ar ? "بانتظار الترحيل" : "Pending posting"} />
          <D365Tile to="/erp-sap/customers" title={ar ? "فواتير العملاء" : "Customer invoices"} kpi="8" sub={ar ? "مفتوحة" : "Open"} />
          <D365Tile to="/erp" title={ar ? "دفتر الأستاذ" : "General ledger"} kpi="—" />
          <D365Tile to="/financial-reports" title={ar ? "التقارير المالية" : "Financial reports"} kpi="—" />
        </div>
      <ErpSimulatorWorkbench system="dynamics" ar={ar} />
      </D365Page>
    </div>
  );
}
