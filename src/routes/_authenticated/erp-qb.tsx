import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ErpSimulatorWorkbench } from "@/components/erp/ErpSimulatorWorkbench";
import { QboShell, QboCard, QboPill } from "@/components/qbo/QboUi";

export const Route = createFileRoute("/_authenticated/erp-qb")({
  head: () => ({ meta: [{ title: "QuickBooks Online Simulator — BMK" }] }),
  component: QboHub,
});

function QboHub() {
  const { lang } = useLang(); const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isHub = path === "/erp-qb" || path === "/erp-qb/";
  if (!isHub) return <QboShell ar={ar}><Outlet /></QboShell>;
  return (
    <QboShell ar={ar} activeKey="Dashboard">
      <div className="max-w-6xl">
        <h1 className="text-[22px] font-semibold text-[#393a3d] mb-4">{ar ? "لوحة التحكم" : "Dashboard"}</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <QboCard to="/erp-qb/bill" title={ar ? "الفواتير المستحقة" : "Bills to pay"} kpi="$4,320" sub={ar ? "3 متأخرة" : "3 overdue"} />
          <QboCard to="/erp-sap/customers" title={ar ? "الفواتير للعملاء" : "Invoices"} kpi="$12,150" sub={ar ? "5 مفتوحة" : "5 open"} />
          <QboCard to="/erp" title={ar ? "الأستاذ العام" : "General Ledger"} kpi="—" />
          <QboCard to="/financial-reports" title={ar ? "التقارير" : "Reports"} kpi="—" />
        </div>
        <div className="bg-white border border-[#e6e6e6] rounded-lg p-4">
          <div className="text-[14px] font-semibold text-[#393a3d] mb-3">{ar ? "أحدث المعاملات" : "Recent transactions"}</div>
          <div className="space-y-2 text-[13px]">
            {[
              { d: "2026-07-12", desc: ar ? "فاتورة Siemens AG" : "Bill — Siemens AG", amt: "$1,250", s: "overdue" as const },
              { d: "2026-07-10", desc: ar ? "دفعة من Emaar" : "Payment — Emaar", amt: "$8,400", s: "paid" as const },
              { d: "2026-07-08", desc: ar ? "فاتورة Dell" : "Bill — Dell", amt: "$980", s: "open" as const },
            ].map((r) => (
              <div key={r.d + r.desc} className="flex items-center justify-between py-2 border-b border-[#f4f5f8] last:border-0">
                <div className="flex items-center gap-3"><span className="text-[#8d8d8d]">{r.d}</span><span>{r.desc}</span></div>
                <div className="flex items-center gap-3"><span className="font-semibold">{r.amt}</span><QboPill tone={r.s}>{r.s}</QboPill></div>
              </div>
            ))}
          </div>
        </div>
      <ErpSimulatorWorkbench system="quickbooks" ar={ar} />
      </div>
    </QboShell>
  );
}
