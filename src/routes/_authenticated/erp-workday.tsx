import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { WdTopBar, WdWorklet, WdSection } from "@/components/workday/WorkdayUi";
import { Receipt, Wallet, Users, BarChart3, ClipboardList, Building2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-workday")({
  head: () => ({ meta: [{ title: "Workday Simulator — BMK" }] }),
  component: WdHub,
});

function WdHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-workday" || path === "/erp-workday/";
  if (!isHub) return (
    <div className="min-h-screen bg-[#f8f8f8]">
      <WdTopBar ar={ar} />
      <Outlet />
    </div>
  );
  return (
    <div className="min-h-screen bg-[#f8f8f8]" style={{ fontFamily: '"Workday Sans", "Helvetica Neue", Arial' }}>
      <WdTopBar ar={ar} />
      <div className="max-w-6xl mx-auto px-5 py-6">
        <div className="mb-6">
          <h1 className="text-[24px] font-semibold text-[#1c1c1c]">{ar ? "مرحباً" : "Welcome"}</h1>
          <p className="text-[13px] text-[#666] mt-1">Simulated Environment — BMK Training</p>
        </div>
        <WdSection title={ar ? "المالية" : "Financials"}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <WdWorklet to="/erp-workday/invoice" title={ar ? "فواتير الموردين" : "Supplier Invoices"} icon={Receipt} sub="10 pending" />
            <WdWorklet to="/erp-sap/customers" title={ar ? "الذمم المدينة" : "Receivables"} icon={Wallet} sub="8 open" color="#4A90E2" />
            <WdWorklet to="/erp" title={ar ? "الأستاذ العام" : "General Ledger"} icon={BarChart3} color="#7ED321" />
            <WdWorklet to="/financial-reports" title={ar ? "التقارير" : "Reports"} icon={ClipboardList} color="#8E44AD" />
          </div>
        </WdSection>
        <WdSection title={ar ? "الموارد البشرية" : "Human Capital"}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <WdWorklet to="/workforce" title={ar ? "الموظفون" : "My Team"} icon={Users} color="#4A90E2" />
            <WdWorklet to="/branches" title={ar ? "الشركة" : "Organization"} icon={Building2} color="#F5A623" />
          </div>
        </WdSection>
      <ErpSimulatorWorkbench system="workday" ar={ar} />
      </div>
    </div>
  );
}
