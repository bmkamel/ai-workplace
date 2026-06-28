import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Lock, Plus, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/commitments")({
  head: () => ({ meta: [{ title: "محاسبة الالتزامات — BMK" }] }),
  component: CommitmentsPage,
});

type Cm = { id: string; reference: string; commitment_type: string; description: string | null; amount: number; used_amount: number; status: string; committed_at: string };

function CommitmentsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Cm[]>([]);
  const [form, setForm] = useState({ reference: "", commitment_type: "PO", description: "", amount: "" });

  async function load() {
    const { data } = await supabase.from("commitments").select("*").order("committed_at", { ascending: false });
    setRows((data ?? []) as Cm[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("commitments").insert({
      user_id: u.user.id, reference: form.reference, commitment_type: form.commitment_type,
      description: form.description || null, amount: Number(form.amount),
    });
    if (error) return toast.error(error.message);
    setForm({ reference: "", commitment_type: "PO", description: "", amount: "" });
    load();
  }
  async function release(id: string) {
    await supabase.from("commitments").update({ status: "released", released_at: new Date().toISOString().slice(0, 10) }).eq("id", id);
    load();
  }

  const totalOpen = rows.filter((r) => r.status === "open").reduce((s, r) => s + Number(r.amount) - Number(r.used_amount), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Lock className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محاسبة الالتزامات (Encumbrance)" : "Commitment Accounting"}</h1>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mb-4 text-sm">
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "إجمالي الالتزامات المفتوحة" : "Open Commitments"}</div><div className="text-gold font-bold text-xl">{totalOpen.toLocaleString()}</div></div>
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "العدد" : "Count"}</div><div className="text-cream font-bold text-xl">{rows.filter((r) => r.status === "open").length}</div></div>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-5 gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
        <input required placeholder={ar ? "المرجع (PO#)" : "Reference"} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.commitment_type} onChange={(e) => setForm({ ...form, commitment_type: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          <option value="PO">Purchase Order</option>
          <option value="Contract">Contract</option>
          <option value="Service">Service</option>
        </select>
        <input placeholder={ar ? "الوصف" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required type="number" step="0.01" placeholder={ar ? "المبلغ" : "Amount"} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-5 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "حجز الالتزام" : "Reserve Commitment"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70"><tr><th className="p-2 text-start">{ar ? "المرجع" : "Reference"}</th><th className="p-2">{ar ? "النوع" : "Type"}</th><th className="p-2 text-end">{ar ? "المبلغ" : "Amount"}</th><th className="p-2 text-end">{ar ? "المستخدم" : "Used"}</th><th className="p-2 text-center">{ar ? "الحالة" : "Status"}</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{r.reference}</td>
                <td className="p-2 text-center">{r.commitment_type}</td>
                <td className="p-2 text-end">{Number(r.amount).toLocaleString()}</td>
                <td className="p-2 text-end">{Number(r.used_amount).toLocaleString()}</td>
                <td className="p-2 text-center"><span className={`px-2 py-0.5 rounded text-xs ${r.status === "open" ? "bg-emerald-500/20 text-emerald-300" : "bg-cream/10 text-cream/60"}`}>{r.status}</span></td>
                <td className="p-2 text-end">{r.status === "open" && <button onClick={() => release(r.id)} className="text-red-400" title={ar ? "تحرير" : "Release"}><X className="h-4 w-4" /></button>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا التزامات" : "No commitments"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
