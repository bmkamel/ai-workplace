import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Wallet, Plus, Trash2 } from "lucide-react";
import { approvePayrollRun } from "@/lib/approvals.functions";

export const Route = createFileRoute("/_authenticated/payroll")({
  head: () => ({ meta: [{ title: "محرك الرواتب — BMK" }] }),
  component: PayrollPage,
});

type Run = { id: string; period: string; status: string; gross_total: number; deductions_total: number; net_total: number };
type Item = { id: string; employee_name: string; job_title: string | null; basic_salary: number; allowances: number; deductions: number; tax: number; net_pay: number };

function PayrollPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [runs, setRuns] = useState<Run[]>([]);
  const [active, setActive] = useState<Run | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [newPeriod, setNewPeriod] = useState("");
  const [emp, setEmp] = useState({ employee_name: "", job_title: "", basic_salary: "", allowances: "0", deductions: "0", tax: "0" });

  async function loadRuns() {
    const { data } = await supabase.from("payroll_runs").select("*").order("created_at", { ascending: false });
    setRuns((data ?? []) as Run[]);
  }
  async function loadItems(runId: string) {
    const { data } = await supabase.from("payroll_items").select("*").eq("run_id", runId).order("created_at");
    setItems((data ?? []) as Item[]);
  }
  useEffect(() => { loadRuns(); }, []);
  useEffect(() => { if (active) loadItems(active.id); else setItems([]); }, [active]);

  async function createRun(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user || !newPeriod) return;
    const { data, error } = await supabase.from("payroll_runs").insert({ user_id: u.user.id, period: newPeriod }).select().single();
    if (error) return toast.error(error.message);
    setNewPeriod("");
    loadRuns();
    setActive(data as Run);
  }

  async function addEmployee(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const basic = Number(emp.basic_salary) || 0;
    const allow = Number(emp.allowances) || 0;
    const ded = Number(emp.deductions) || 0;
    const tax = Number(emp.tax) || 0;
    const net = +(basic + allow - ded - tax).toFixed(2);
    const { error } = await supabase.from("payroll_items").insert({
      run_id: active.id, user_id: u.user.id,
      employee_name: emp.employee_name, job_title: emp.job_title || null,
      basic_salary: basic, allowances: allow, deductions: ded, tax, net_pay: net,
    });
    if (error) return toast.error(error.message);
    setEmp({ employee_name: "", job_title: "", basic_salary: "", allowances: "0", deductions: "0", tax: "0" });
    await loadItems(active.id);
    await recompute(active.id);
  }

  async function removeItem(id: string) {
    await supabase.from("payroll_items").delete().eq("id", id);
    if (active) { await loadItems(active.id); await recompute(active.id); }
  }

  async function recompute(runId: string) {
    const { data } = await supabase.from("payroll_items").select("*").eq("run_id", runId);
    const list = (data ?? []) as Item[];
    const gross = list.reduce((s, i) => s + Number(i.basic_salary) + Number(i.allowances), 0);
    const ded = list.reduce((s, i) => s + Number(i.deductions) + Number(i.tax), 0);
    const net = list.reduce((s, i) => s + Number(i.net_pay), 0);
    await supabase.from("payroll_runs").update({ gross_total: gross, deductions_total: ded, net_total: net }).eq("id", runId);
    loadRuns();
    setActive((a) => a ? { ...a, gross_total: gross, deductions_total: ded, net_total: net } : a);
  }

  async function approve() {
    if (!active) return;
    // Server-only approval: the run creator can never approve their own run.
    try {
      await approvePayrollRun({ data: { runId: active.id } });
      toast.success(ar ? "تم اعتماد الكشف" : "Run approved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : ar ? "تعذر اعتماد الكشف" : "Approval failed");
    }
    loadRuns();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Wallet className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محرك الرواتب" : "Payroll Engine"}</h1>
      </div>

      <form onSubmit={createRun} className="flex gap-2 mb-6">
        <input value={newPeriod} onChange={(e) => setNewPeriod(e.target.value)} placeholder={ar ? "الفترة (2026-01)" : "Period (2026-01)"}
          className="flex-1 rounded-md bg-background border border-border/60 px-3 py-2 text-sm text-cream" />
        <button className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
          <Plus className="h-4 w-4" /> {ar ? "كشف جديد" : "New run"}
        </button>
      </form>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-cream/70 mb-2">{ar ? "كشوف الرواتب" : "Payroll runs"}</h2>
          {runs.map((r) => (
            <button key={r.id} onClick={() => setActive(r)}
              className={`w-full text-start rounded-lg border p-3 transition ${active?.id === r.id ? "border-gold bg-gold/10" : "border-border/40 bg-card/40 hover:border-gold/40"}`}>
              <div className="text-cream font-semibold">{r.period}</div>
              <div className="text-xs text-cream/60 mt-1">{ar ? "الصافي" : "Net"}: <span className="text-gold">{Number(r.net_total).toLocaleString()}</span></div>
              <div className="text-[10px] text-cream/50 mt-0.5 uppercase">{r.status}</div>
            </button>
          ))}
          {runs.length === 0 && <p className="text-sm text-cream/50">{ar ? "لا توجد كشوف" : "No runs yet"}</p>}
        </div>

        <div className="lg:col-span-2">
          {!active && <div className="rounded-xl border border-border/40 p-8 text-center text-cream/60">{ar ? "اختر كشفاً أو أنشئ كشفاً جديداً" : "Select or create a run"}</div>}
          {active && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <Stat label={ar ? "إجمالي" : "Gross"} value={Number(active.gross_total).toLocaleString()} />
                <Stat label={ar ? "خصومات" : "Deductions"} value={Number(active.deductions_total).toLocaleString()} />
                <Stat label={ar ? "صافي" : "Net"} value={Number(active.net_total).toLocaleString()} />
              </div>

              {active.status === "draft" ? (<form onSubmit={addEmployee} className="grid grid-cols-2 md:grid-cols-6 gap-2 rounded-xl border border-border/40 bg-card/40 p-3">
                <input required placeholder={ar ? "الاسم" : "Name"} value={emp.employee_name}
                  onChange={(e) => setEmp({ ...emp, employee_name: e.target.value })} className="col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input placeholder={ar ? "المسمى" : "Title"} value={emp.job_title}
                  onChange={(e) => setEmp({ ...emp, job_title: e.target.value })} className="col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input required type="number" step="0.01" placeholder={ar ? "أساسي" : "Basic"} value={emp.basic_salary}
                  onChange={(e) => setEmp({ ...emp, basic_salary: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input type="number" step="0.01" placeholder={ar ? "بدلات" : "Allow"} value={emp.allowances}
                  onChange={(e) => setEmp({ ...emp, allowances: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input type="number" step="0.01" placeholder={ar ? "خصومات" : "Ded"} value={emp.deductions}
                  onChange={(e) => setEmp({ ...emp, deductions: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input type="number" step="0.01" placeholder={ar ? "ضريبة" : "Tax"} value={emp.tax}
                  onChange={(e) => setEmp({ ...emp, tax: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <button className="col-span-2 md:col-span-3 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{ar ? "إضافة موظف" : "Add employee"}</button>
                <button type="button" onClick={approve} className="col-span-2 md:col-span-3 rounded border border-gold/60 px-3 py-1.5 text-sm font-semibold text-gold hover:bg-gold/10">{ar ? "اعتماد الكشف" : "Approve run"}</button>
              </form>) : (
                <div className="rounded-xl border border-border/40 bg-card/40 p-3 text-sm text-cream/70">{ar ? "كشف معتمد: لا يمكن تعديل بنوده أو إجمالياته." : "Approved run: its items and totals are immutable."}</div>
              )}

              <div className="rounded-xl border border-border/40 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-card/60 text-cream/70">
                    <tr>
                      <th className="text-start p-2">{ar ? "الموظف" : "Employee"}</th>
                      <th className="text-end p-2">{ar ? "أساسي" : "Basic"}</th>
                      <th className="text-end p-2">{ar ? "بدلات" : "Allow"}</th>
                      <th className="text-end p-2">{ar ? "خصومات" : "Ded"}</th>
                      <th className="text-end p-2">{ar ? "ضريبة" : "Tax"}</th>
                      <th className="text-end p-2">{ar ? "صافي" : "Net"}</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((i) => (
                      <tr key={i.id} className="border-t border-border/30 text-cream">
                        <td className="p-2">{i.employee_name} <span className="text-cream/50 text-xs">{i.job_title}</span></td>
                        <td className="p-2 text-end">{Number(i.basic_salary).toLocaleString()}</td>
                        <td className="p-2 text-end">{Number(i.allowances).toLocaleString()}</td>
                        <td className="p-2 text-end">{Number(i.deductions).toLocaleString()}</td>
                        <td className="p-2 text-end">{Number(i.tax).toLocaleString()}</td>
                        <td className="p-2 text-end text-gold font-semibold">{Number(i.net_pay).toLocaleString()}</td>
                        <td className="p-2">{active.status === "draft" && (<button onClick={() => removeItem(i.id)} className="text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /></button>)}</td>
                      </tr>
                    ))}
                    {items.length === 0 && <tr><td colSpan={7} className="p-4 text-center text-cream/50">{ar ? "لا يوجد موظفون" : "No employees"}</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-gold/30 bg-gold/5 p-3">
      <div className="text-[10px] text-cream/60">{label}</div>
      <div className="font-display text-xl text-gold mt-0.5">{value}</div>
    </div>
  );
}
