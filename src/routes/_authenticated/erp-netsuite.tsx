import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { NsTopBar, NsPortlet } from "@/components/netsuite/NsUi";

export const Route = createFileRoute("/_authenticated/erp-netsuite")({
  head: () => ({ meta: [{ title: "NetSuite Simulator — BMK" }] }),
  component: NsHub,
});

function NsHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-netsuite" || path === "/erp-netsuite/";
  if (!isHub) return (
    <div className="min-h-screen bg-[#eaf0f6]">
      <NsTopBar ar={ar} />
      <Outlet />
    </div>
  );
  return (
    <div className="min-h-screen bg-[#eaf0f6]" style={{ fontFamily: '"Verdana", Arial' }}>
      <NsTopBar ar={ar} />
      <div className="max-w-6xl mx-auto p-4 grid lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 space-y-3">
          <NsPortlet title={ar ? "التذكيرات" : "Reminders"}>
            <ul className="space-y-1 text-[#0e5aa8]">
              <li><Link to="/erp-netsuite/bill">▶ {ar ? "10 فواتير موردين بانتظار الترحيل" : "10 vendor bills awaiting posting"}</Link></li>
              <li><Link to="/erp-sap/customers">▶ {ar ? "8 فواتير عملاء مفتوحة" : "8 open customer invoices"}</Link></li>
              <li><Link to="/erp">▶ {ar ? "3 قيود يومية غير معتمدة" : "3 unapproved journal entries"}</Link></li>
            </ul>
          </NsPortlet>
          <NsPortlet title={ar ? "المبيعات — آخر 30 يوم" : "Sales — Last 30 days"}>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div><div className="text-[20px] font-bold text-[#123B6E]">$48,320</div><div className="text-[11px] text-[#666]">Revenue</div></div>
              <div><div className="text-[20px] font-bold text-[#123B6E]">28</div><div className="text-[11px] text-[#666]">Invoices</div></div>
              <div><div className="text-[20px] font-bold text-[#3A7A00]">+12%</div><div className="text-[11px] text-[#666]">vs prior</div></div>
            </div>
          </NsPortlet>
        </div>
        <div className="space-y-3">
          <NsPortlet title={ar ? "روابط سريعة" : "Quick Links"}>
            <ul className="space-y-1 text-[#0e5aa8]">
              <li><Link to="/erp-netsuite/bill">• {ar ? "إدخال فاتورة" : "Enter Bill"}</Link></li>
              <li><Link to="/erp">• {ar ? "إنشاء قيد يومية" : "Make Journal Entry"}</Link></li>
              <li><Link to="/financial-reports">• {ar ? "تقارير مالية" : "Financial Reports"}</Link></li>
              <li><Link to="/erp-sap/vendors">• {ar ? "قائمة الموردين" : "Vendor List"}</Link></li>
            </ul>
          </NsPortlet>
          <NsPortlet title="KPI Scorecard">
            <table className="w-full text-[12px]"><tbody>
              <tr className="border-b border-[#e0e0e0]"><td className="py-1">Cash on Hand</td><td className="text-end font-bold">$142,880</td></tr>
              <tr className="border-b border-[#e0e0e0]"><td className="py-1">AR Aging &gt;30</td><td className="text-end font-bold text-[#c72015]">$18,400</td></tr>
              <tr><td className="py-1">AP Aging &gt;30</td><td className="text-end font-bold">$9,120</td></tr>
            </tbody></table>
          </NsPortlet>
          <div className="text-[10px] text-[#666] px-1">Simulated Environment — BMK Training</div>
        </div>
      <ErpSimulatorWorkbench system="netsuite" ar={ar} />
      </div>
    </div>
  );
}
