import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Workflow, Plus, Check, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workflows")({
  head: () => ({ meta: [{ title: "محرك الموافقات — BMK" }] }),
  component: WorkflowsPage,
});

type Req = {
  id: string; title: string; request_type: string; amount: number | null;
  status: string; current_step: number; total_steps: number; created_at: string;
};

const ROLES = ["Manager", "Finance", "CEO"];

function WorkflowsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Req[]>([]);
  const [form, setForm] = useState({ title: "", request_type: "expense", amount: "", total_steps: "2" });

  async function load() {
    const { data } = await supabase.from("workflow_requests").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Req[]);
  }
  useEffect(() => { load(); }, []);

  async function createReq(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("workflow_requests").insert({
      user_id: u.user.id, title: form.title, request_type: form.request_type,
      amount: form.amount ? Number(form.amount) : null,
      total_steps: Number(form.total_steps) || 2,
    });
    if (error) return toast.error(error.message);
    setForm({ title: "", request_type: "expense", amount: "", total_steps: "2" });
    load();
  }

  async function decide(r: Req, decision: "approved" | "rejected") {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const role = ROLES[r.current_step - 1] ?? "Approver";
    await supabase.from("workflow_approvals").insert({
      request_id: r.id, user_id: u.user.id, step: r.current_step,
      approver_role: role, decision,
    });
    if (decision === "rejected") {
      await supabase.from("workflow_requests").update({ status: "rejected" }).eq("id", r.id);
    } else if (r.current_step >= r.total_steps) {
      await supabase.from("workflow_requests").update({ status: "approved", current_step: r.total_steps }).eq("id", r.id);
    } else {
      await supabase.from("workflow_requests").update({ current_step: r.current_step + 1 }).eq("id", r.id);
    }
    toast.success(ar ? "تم تسجيل القرار" : "Decision recorded");
    load();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Workflow className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محرك الموافقات وسير العمل" : "Workflow & Approvals"}</h1>
      </div>

      <form onSubmit={createReq} className="grid sm:grid-cols-5 gap-2 mb-8 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "العنوان" : "Title"} value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} className="col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.request_type} onChange={(e) => setForm({ ...form, request_type: e.target.value })}
          className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="expense">{ar ? "مصروف" : "Expense"}</option>
          <option value="purchase">{ar ? "شراء" : "Purchase"}</option>
          <option value="leave">{ar ? "إجازة" : "Leave"}</option>
          <option value="payment">{ar ? "دفع" : "Payment"}</option>
        </select>
        <input type="number" step="0.01" placeholder={ar ? "المبلغ" : "Amount"} value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
          <Plus className="h-4 w-4" /> {ar ? "طلب جديد" : "New request"}
        </button>
      </form>

      <div className="space-y-3">
        {rows.map((r) => {
          const progress = (r.current_step - 1) / r.total_steps * 100;
          const role = ROLES[(r.current_step - 1) % ROLES.length] ?? "Approver";
          return (
            <div key={r.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-cream font-semibold">{r.title}</div>
                  <div className="text-xs text-cream/60 mt-0.5">{r.request_type} {r.amount && `• ${Number(r.amount).toLocaleString()}`}</div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${r.status === "approved" ? "bg-emerald-500/20 text-emerald-300" : r.status === "rejected" ? "bg-red-500/20 text-red-300" : "bg-gold/20 text-gold"}`}>{r.status}</span>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-background overflow-hidden">
                <div className="h-full bg-gold" style={{ width: `${r.status === "approved" ? 100 : progress}%` }} />
              </div>
              <div className="mt-2 text-xs text-cream/60">{ar ? "الخطوة" : "Step"} {Math.min(r.current_step, r.total_steps)}/{r.total_steps} — {role}</div>
              {r.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => decide(r, "approved")} className="inline-flex items-center gap-1 rounded bg-emerald-600/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"><Check className="h-3 w-3" /> {ar ? "موافقة" : "Approve"} ({role})</button>
                  <button onClick={() => decide(r, "rejected")} className="inline-flex items-center gap-1 rounded bg-red-600/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"><X className="h-3 w-3" /> {ar ? "رفض" : "Reject"}</button>
                </div>
              )}
            </div>
          );
        })}
        {rows.length === 0 && <div className="rounded-xl border border-border/40 p-8 text-center text-cream/50">{ar ? "لا توجد طلبات" : "No requests yet"}</div>}
      </div>
    </div>
  );
}
