import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Users2, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/crm")({
  head: () => ({ meta: [{ title: "CRM — BMK" }] }),
  component: CRMPage,
});

type Row = { id: string; name: string; email: string | null; phone: string | null; segment: string | null; status: string; lifetime_value: number; notes: string | null };

function CRMPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", segment: "", status: "lead", lifetime_value: "0" });

  async function load() {
    const { data } = await supabase.from("crm_customers").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("crm_customers").insert({
      user_id: u.user.id, name: form.name, email: form.email || null,
      phone: form.phone || null, segment: form.segment || null,
      status: form.status, lifetime_value: Number(form.lifetime_value) || 0,
    });
    if (error) return toast.error(error.message);
    setForm({ name: "", email: "", phone: "", segment: "", status: "lead", lifetime_value: "0" });
    load();
  }
  async function setStatus(id: string, status: string) {
    await supabase.from("crm_customers").update({ status }).eq("id", id);
    load();
  }
  async function del(id: string) { await supabase.from("crm_customers").delete().eq("id", id); load(); }

  const statusColor: Record<string, string> = { lead: "text-cream/70", active: "text-emerald-400", lost: "text-red-400" };

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Users2 className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إدارة علاقات العملاء" : "CRM"}</h1>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "الاسم" : "Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "الهاتف" : "Phone"} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "القطاع" : "Segment"} value={form.segment} onChange={(e) => setForm({ ...form, segment: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder="LTV" value={form.lifetime_value} onChange={(e) => setForm({ ...form, lifetime_value: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة عميل" : "Add Customer"}</button>
      </form>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-cream font-semibold">{r.name}</div>
                <div className="text-xs text-cream/60">{r.email} {r.phone && `• ${r.phone}`}</div>
                {r.segment && <div className="text-xs text-cream/50 mt-1">{r.segment}</div>}
              </div>
              <button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className={`rounded bg-background border border-border/60 px-2 py-1 text-xs ${statusColor[r.status] ?? ""}`}>
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="lost">Lost</option>
              </select>
              <div className="text-gold font-display">{Number(r.lifetime_value).toLocaleString()}</div>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا عملاء" : "No customers"}</p>}
      </div>
    </div>
  );
}
