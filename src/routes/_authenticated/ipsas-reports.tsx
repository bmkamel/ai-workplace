import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Landmark, Plus, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/ipsas-reports")({
  head: () => ({ meta: [{ title: "تقارير IPSAS الحكومية — BMK" }] }),
  component: IPSASReportsPage,
});

type Report = { id: string; entity_name: string; period: string; report_type: string; basis: string; status: string; data: Record<string, unknown>; created_at: string };

const REPORT_TYPES = [
  { v: "financial_position", en: "Statement of Financial Position", ar: "بيان المركز المالي" },
  { v: "financial_performance", en: "Statement of Financial Performance", ar: "بيان الأداء المالي" },
  { v: "budget_actual", en: "Comparison Budget vs Actual", ar: "مقارنة الموازنة بالفعلي" },
  { v: "cash_flow", en: "Cash Flow Statement", ar: "بيان التدفقات النقدية" },
  { v: "changes_net_assets", en: "Statement of Changes in Net Assets", ar: "بيان التغيرات في صافي الأصول" },
];

function IPSASReportsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Report[]>([]);
  const [form, setForm] = useState({ entity_name: "", period: String(new Date().getFullYear()), report_type: "financial_position", basis: "accrual" });

  async function load() {
    const { data } = await supabase.from("ipsas_reports").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Report[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("ipsas_reports").insert({
      user_id: u.user.id, entity_name: form.entity_name, period: form.period,
      report_type: form.report_type, basis: form.basis,
      data: { generated_at: new Date().toISOString(), standard: "IPSAS" },
    });
    if (error) return toast.error(error.message);
    setForm({ ...form, entity_name: "" });
    load();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Landmark className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "تقارير IPSAS الحكومية" : "IPSAS Government Reports"}</h1>
      </div>

      <div className="mb-4 rounded-lg border border-border/40 p-3 bg-card/40 text-sm text-cream/80">
        {ar
          ? "تقارير معايير المحاسبة الدولية للقطاع العام (IPSAS) للوحدات الحكومية والقطاع العام، بالأساسين الاستحقاقي والنقدي."
          : "International Public Sector Accounting Standards (IPSAS) reports for government entities, on accrual or cash basis."}
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-5 gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
        <input required placeholder={ar ? "اسم الجهة" : "Entity Name"} value={form.entity_name} onChange={(e) => setForm({ ...form, entity_name: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الفترة" : "Period"} value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.report_type} onChange={(e) => setForm({ ...form, report_type: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          {REPORT_TYPES.map((r) => <option key={r.v} value={r.v}>{ar ? r.ar : r.en}</option>)}
        </select>
        <select value={form.basis} onChange={(e) => setForm({ ...form, basis: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="accrual">{ar ? "الاستحقاق" : "Accrual"}</option>
          <option value="cash">{ar ? "النقدي" : "Cash"}</option>
        </select>
        <button className="sm:col-span-5 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إنشاء تقرير" : "Generate Report"}</button>
      </form>

      <div className="space-y-2">
        {rows.map((r) => {
          const t = REPORT_TYPES.find((x) => x.v === r.report_type);
          return (
            <div key={r.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-cream font-semibold flex items-center gap-2"><FileText className="h-4 w-4 text-gold" /> {ar ? t?.ar : t?.en}</div>
                  <div className="text-cream/60 text-xs mt-1">{r.entity_name} — {ar ? "الفترة:" : "Period:"} {r.period} — {ar ? "الأساس:" : "Basis:"} {r.basis === "accrual" ? (ar ? "استحقاق" : "Accrual") : (ar ? "نقدي" : "Cash")}</div>
                </div>
                <span className="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300">IPSAS</span>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <div className="text-center text-cream/50 py-8">{ar ? "لا تقارير" : "No reports"}</div>}
      </div>
    </div>
  );
}
