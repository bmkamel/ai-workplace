import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { SageTopBar, SageCard, SagePage } from "@/components/sage/SageUi";

export const Route = createFileRoute("/_authenticated/erp-sage")({
  head: () => ({ meta: [{ title: "Sage Simulator — BMK" }] }),
  component: SageHub,
});

function SageHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-sage" || path === "/erp-sage/";
  if (!isHub) return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <SageTopBar ar={ar} />
      <Outlet />
    </div>
  );
  return (
    <>
      <SageTopBar ar={ar} />
      <SagePage title={ar ? "الملخص المالي" : "Getting paid"}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <SageCard to="/erp-sap/customers" title={ar ? "الأموال الداخلة" : "Money in"} value="$32,140" sub={ar ? "آخر 30 يوم" : "Last 30 days"} />
          <SageCard to="/erp-sage/invoice" title={ar ? "الأموال الخارجة" : "Money out"} value="$18,720" sub={ar ? "آخر 30 يوم" : "Last 30 days"} />
          <SageCard to="/erp" title={ar ? "الرصيد البنكي" : "Bank balance"} value="$142,880" />
          <SageCard to="/financial-reports" title={ar ? "التقارير" : "Reports"} value="—" />
        </div>
        <div className="bg-white border border-[#e0e4e9] rounded-lg p-5">
          <div className="text-[14px] font-semibold text-[#0e1e40] mb-3">{ar ? "المهام" : "To-do"}</div>
          <ul className="text-[13px] text-[#0e1e40] space-y-2">
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 bg-[#00D639] rounded-full" /> {ar ? "10 فواتير موردين بحاجة للترحيل" : "10 supplier invoices to post"}</li>
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 bg-[#00D639] rounded-full" /> {ar ? "3 حركات بنكية بحاجة لمطابقة" : "3 bank transactions to match"}</li>
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 bg-[#00D639] rounded-full" /> {ar ? "5 فواتير عملاء متأخرة" : "5 overdue customer invoices"}</li>
          </ul>
          <div className="mt-5 text-[10px] text-[#6b7280]">Simulated Environment — BMK Training</div>
        </div>
      </SagePage>
      <ErpSimulatorWorkbench system="sage" ar={ar} />
    </>
  );
}
