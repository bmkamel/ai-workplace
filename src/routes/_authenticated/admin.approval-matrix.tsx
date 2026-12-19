import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { CheckSquare, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/approval-matrix")({
  head: () => ({ meta: [{ title: "مصفوفة الموافقات — BMK" }] }),
  component: ApprovalMatrixPage,
});

type Row = { id: string; module: string; min_amount: number; max_amount: number | null; approval_level: number; approver_role: string; is_active: boolean };

function ApprovalMatrixPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ module: "procurement", min_amount: "0", max_amount: "", approval_level: "1", approver_role: "admin" });

  async function load() {
    const { data } = await supabase.from("approval_matrix").select("*").order("module").order("approval_level");
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("approval_matrix").insert({
      module: form.module, min_amount: Number(form.min_amount),
      max_amount: form.max_amount ? Number(form.max_amount) : null,
      approval_level: Number(form.approval_level), approver_role: form.approver_role as any,
    });
    if (error) return toast.error(error.message);
    load();
  }
  async function del(id: string) { await supabase.from("approval_matrix").delete().eq("id", id); load(); }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <CheckSquare className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مصفوفة الموافقات" : "Approval Matrix"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
        <select value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="procurement">{ar ? "المشتريات" : "Procurement"}</option>
          <option value="payroll">{ar ? "الرواتب" : "Payroll"}</option>
          <option value="sales_discount">{ar ? "خصم المبيعات" : "Sales Discount"}</option>
          <option value="expense">{ar ? "المصروفات" : "Expense"}</option>
        </select>
        <input type="number" placeholder={ar ? "الحد الأدنى" : "Min"} value={form.min_amount} onChange={(e) => setForm({ ...form, min_amount: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "الحد الأقصى (∞)" : "Max (∞)"} value={form.max_amount} onChange={(e) => setForm({ ...form, max_amount: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "المستوى" : "Level"} value={form.approval_level} onChange={(e) => setForm({ ...form, approval_level: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.approver_role} onChange={(e) => setForm({ ...form, approver_role: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="admin">admin</option>
          <option value="accountant">accountant</option>
          <option value="organization">organization</option>
        </select>
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr><th className="p-2 text-start">{ar ? "الوحدة" : "Module"}</th><th className="p-2 text-end">{ar ? "الحد الأدنى" : "Min"}</th><th className="p-2 text-end">{ar ? "الحد الأقصى" : "Max"}</th><th className="p-2 text-center">{ar ? "المستوى" : "Level"}</th><th className="p-2 text-center">{ar ? "المُعتمِد" : "Approver"}</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.module}</td>
                <td className="p-2 text-end">{Number(r.min_amount).toLocaleString()}</td>
                <td className="p-2 text-end">{r.max_amount ? Number(r.max_amount).toLocaleString() : "∞"}</td>
                <td className="p-2 text-center">{r.approval_level}</td>
                <td className="p-2 text-center">{r.approver_role}</td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا سجلات" : "No rules"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
