import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { ShoppingCart, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/procurement")({
  head: () => ({ meta: [{ title: "المشتريات — BMK" }] }),
  component: ProcurementPage,
});

type Row = { id: string; request_no: string; vendor: string; description: string | null; total: number; currency: string; status: string; created_at: string };

function ProcurementPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ request_no: "", vendor: "", description: "", total: "", currency: "SAR", status: "draft" });

  async function load() {
    const { data } = await supabase.from("procurement_requests").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("procurement_requests").insert({
      user_id: u.user.id, request_no: form.request_no, vendor: form.vendor,
      description: form.description || null, total: Number(form.total) || 0,
      currency: form.currency, status: form.status,
    });
    if (error) return toast.error(error.message);
    setForm({ request_no: "", vendor: "", description: "", total: "", currency: "SAR", status: "draft" });
    load();
  }
  async function del(id: string) {
    const { error } = await supabase.from("procurement_requests").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <ShoppingCart className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محرك المشتريات" : "Procurement Engine"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "رقم الطلب" : "Request No"} value={form.request_no} onChange={(e) => setForm({ ...form, request_no: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "المورد" : "Vendor"} value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "الوصف" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "الإجمالي" : "Total"} value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="draft">{ar ? "مسودة" : "Draft"}</option>
          <option value="submitted">{ar ? "مرسل" : "Submitted"}</option>
          <option value="approved">{ar ? "معتمد" : "Approved"}</option>
          <option value="rejected">{ar ? "مرفوض" : "Rejected"}</option>
        </select>
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "رقم" : "No"}</th>
              <th className="p-2 text-start">{ar ? "المورد" : "Vendor"}</th>
              <th className="p-2 text-start">{ar ? "الوصف" : "Description"}</th>
              <th className="p-2 text-end">{ar ? "الإجمالي" : "Total"}</th>
              <th className="p-2 text-start">{ar ? "الحالة" : "Status"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.request_no}</td>
                <td className="p-2">{r.vendor}</td>
                <td className="p-2 text-cream/70">{r.description}</td>
                <td className="p-2 text-end text-gold font-semibold">{Number(r.total).toLocaleString()} {r.currency}</td>
                <td className="p-2"><span className="rounded bg-card/60 px-2 py-0.5 text-xs">{r.status}</span></td>
                <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا طلبات" : "No requests"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
