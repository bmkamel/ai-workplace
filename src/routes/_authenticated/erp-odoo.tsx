import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { OdooTopBar, OdooAppTile, OdooKanbanColumn, OdooKanbanCard } from "@/components/odoo/OdooUi";
import { Calculator, Receipt, ShoppingBag, Users, Package, BarChart3, CreditCard, Truck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-odoo")({
  head: () => ({ meta: [{ title: "Odoo Simulator — BMK" }] }),
  component: OdooHub,
});

function OdooHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-odoo" || path === "/erp-odoo/";
  if (!isHub) return (
    <div className="min-h-screen bg-white">
      <OdooTopBar ar={ar} breadcrumb="Accounting" />
      <Outlet />
    </div>
  );
  return (
    <div className="min-h-screen bg-white">
      <OdooTopBar ar={ar} />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-[22px] font-normal text-[#4c4c4c]">{ar ? "التطبيقات" : "Apps"}</h1>
          <p className="text-[12px] text-[#8f8f8f]">{ar ? "Simulated Environment — BMK Training" : "Simulated Environment — BMK Training"}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
          <OdooAppTile to="/erp-odoo/bill" en="Accounting" ar="محاسبة" icon={Calculator} arLang={ar} color="#875A7B" />
          <OdooAppTile to="/erp-odoo/bill" en="Invoicing" ar="فوترة" icon={Receipt} arLang={ar} color="#00A09D" />
          <OdooAppTile to="/erp-sap/customers" en="Sales" ar="مبيعات" icon={ShoppingBag} arLang={ar} color="#F06050" />
          <OdooAppTile to="/erp-sap/customers" en="CRM" ar="علاقات" icon={Users} arLang={ar} color="#F4A460" />
          <OdooAppTile to="/erp" en="Inventory" ar="مخزون" icon={Package} arLang={ar} color="#4CAF50" />
          <OdooAppTile to="/financial-reports" en="Reports" ar="تقارير" icon={BarChart3} arLang={ar} color="#8E44AD" />
          <OdooAppTile to="/erp-odoo/bill" en="Purchase" ar="مشتريات" icon={Truck} arLang={ar} color="#3498DB" />
          <OdooAppTile to="/erp" en="Payments" ar="دفعات" icon={CreditCard} arLang={ar} color="#E67E22" />
        </div>
        <h2 className="text-[14px] font-semibold text-[#4c4c4c] mb-3">{ar ? "فواتير الموردين — Kanban" : "Vendor Bills — Kanban"}</h2>
        <div className="flex gap-3 overflow-x-auto pb-4">
          <OdooKanbanColumn title={ar ? "مسودة" : "Draft"} count={2}>
            <OdooKanbanCard title="Siemens AG" sub="INV-0012" amount="$1,250" />
            <OdooKanbanCard title="Dell Technologies" sub="INV-0013" amount="$980" />
          </OdooKanbanColumn>
          <OdooKanbanColumn title={ar ? "بانتظار الدفع" : "Posted"} count={3}>
            <OdooKanbanCard title="Almarai" sub="INV-0009" amount="$3,400" />
            <OdooKanbanCard title="SABIC" sub="INV-0010" amount="$5,120" />
            <OdooKanbanCard title="Schneider" sub="INV-0011" amount="$2,750" />
          </OdooKanbanColumn>
          <OdooKanbanColumn title={ar ? "مدفوع" : "Paid"} count={4}>
            <OdooKanbanCard title="Al-Futtaim" sub="INV-0005" amount="$4,200" />
            <OdooKanbanCard title="Orascom" sub="INV-0006" amount="$8,900" />
          </OdooKanbanColumn>
        </div>
      <ErpSimulatorWorkbench system="odoo" ar={ar} />
      </div>
    </div>
  );
}
