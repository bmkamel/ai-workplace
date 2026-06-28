import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { BarChart3, Award, FileCheck, Briefcase, Banknote, Receipt, Workflow } from "lucide-react";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "لوحة التحليلات التنفيذية — BMK" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [s, setS] = useState({
    points: 0, certs: 0, offers: 0, tasksDone: 0, tasksOpen: 0,
    cashIn: 0, cashOut: 0, taxDue: 0, payrollNet: 0, pendingApprovals: 0,
  });

  useEffect(() => { (async () => {
    const [pts, certs, offers, tasks, txs, taxes, payroll, wf] = await Promise.all([
      supabase.from("points_ledger").select("delta"),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
      supabase.from("virtual_offers").select("id", { count: "exact", head: true }),
      supabase.from("work_tasks").select("status"),
      supabase.from("treasury_transactions").select("direction,amount"),
      supabase.from("tax_returns").select("tax_due,status"),
      supabase.from("payroll_runs").select("net_total"),
      supabase.from("workflow_requests").select("status"),
    ]);
    const tList = (tasks.data ?? []) as Array<{ status: string }>;
    const txList = (txs.data ?? []) as Array<{ direction: string; amount: number }>;
    const taxList = (taxes.data ?? []) as Array<{ tax_due: number; status: string }>;
    const payList = (payroll.data ?? []) as Array<{ net_total: number }>;
    const wfList = (wf.data ?? []) as Array<{ status: string }>;
    setS({
      points: (pts.data ?? []).reduce((a: number, b: { delta: number }) => a + b.delta, 0),
      certs: certs.count ?? 0,
      offers: offers.count ?? 0,
      tasksDone: tList.filter((t) => t.status === "completed").length,
      tasksOpen: tList.filter((t) => t.status !== "completed").length,
      cashIn: txList.filter((t) => t.direction === "in").reduce((a, b) => a + Number(b.amount), 0),
      cashOut: txList.filter((t) => t.direction === "out").reduce((a, b) => a + Number(b.amount), 0),
      taxDue: taxList.filter((t) => t.status !== "paid").reduce((a, b) => a + Number(b.tax_due), 0),
      payrollNet: payList.reduce((a, b) => a + Number(b.net_total), 0),
      pendingApprovals: wfList.filter((w) => w.status === "pending").length,
    });
  })(); }, []);

  const netCash = s.cashIn - s.cashOut;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <BarChart3 className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "لوحة التحليلات التنفيذية" : "Executive Analytics"}</h1>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPI icon={Award} label={ar ? "النقاط" : "Points"} value={s.points} accent />
        <KPI icon={FileCheck} label={ar ? "الشهادات" : "Certificates"} value={s.certs} />
        <KPI icon={Briefcase} label={ar ? "العروض" : "Offers"} value={s.offers} />
        <KPI icon={Workflow} label={ar ? "موافقات معلقة" : "Pending approvals"} value={s.pendingApprovals} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title={ar ? "المهام" : "Tasks"}>
          <Bar label={ar ? "منجزة" : "Completed"} value={s.tasksDone} max={s.tasksDone + s.tasksOpen} color="bg-emerald-500" />
          <Bar label={ar ? "مفتوحة" : "Open"} value={s.tasksOpen} max={s.tasksDone + s.tasksOpen} color="bg-gold" />
        </Panel>

        <Panel title={ar ? "التدفقات النقدية" : "Cash flows"}>
          <div className="grid grid-cols-3 gap-3">
            <Mini icon={Banknote} label={ar ? "وارد" : "Inflow"} value={s.cashIn.toLocaleString()} tone="text-emerald-400" />
            <Mini icon={Banknote} label={ar ? "صادر" : "Outflow"} value={s.cashOut.toLocaleString()} tone="text-red-400" />
            <Mini icon={Banknote} label={ar ? "صافي" : "Net"} value={netCash.toLocaleString()} tone={netCash >= 0 ? "text-gold" : "text-red-400"} />
          </div>
        </Panel>

        <Panel title={ar ? "الضرائب" : "Taxes"}>
          <Mini icon={Receipt} label={ar ? "مستحق غير مدفوع" : "Unpaid due"} value={s.taxDue.toLocaleString()} tone="text-gold" />
        </Panel>

        <Panel title={ar ? "الرواتب" : "Payroll"}>
          <Mini icon={Banknote} label={ar ? "إجمالي صافي الرواتب" : "Total net payroll"} value={s.payrollNet.toLocaleString()} tone="text-gold" />
        </Panel>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, accent }: { icon: any; label: string; value: number | string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-gold/50 bg-gold/10" : "border-border/40 bg-card/40"}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-cream/60">{label}</span>
        <Icon className="h-4 w-4 text-gold" />
      </div>
      <div className="font-display text-3xl text-cream mt-2">{value}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/40 bg-card/40 p-5">
      <h3 className="text-sm font-semibold text-cream/80 mb-4">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-cream/70 mb-1">
        <span>{label}</span><span>{value}</span>
      </div>
      <div className="h-2 rounded-full bg-background overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Mini({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: string }) {
  return (
    <div className="rounded-lg border border-border/30 bg-background/40 p-3">
      <div className="flex items-center gap-1.5 text-cream/60 text-xs"><Icon className="h-3 w-3" /> {label}</div>
      <div className={`font-display text-xl mt-1 ${tone}`}>{value}</div>
    </div>
  );
}
