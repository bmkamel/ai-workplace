import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Scale, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/equity-statement")({
  head: () => ({ meta: [{ title: "بيان التغيرات في حقوق الملكية — BMK" }] }),
  component: EquityStatementPage,
});

type EM = { id: string; period: string; movement_date: string; movement_type: string; description: string | null; share_capital: number; retained_earnings: number; reserves: number; other_comprehensive: number };

const TYPES = [
  { v: "opening", en: "Opening Balance", ar: "الرصيد الافتتاحي" },
  { v: "issuance", en: "Share Issuance", ar: "إصدار أسهم" },
  { v: "net_income", en: "Net Income", ar: "صافي الربح" },
  { v: "dividends", en: "Dividends", ar: "توزيعات أرباح" },
  { v: "reserves_transfer", en: "Transfer to Reserves", ar: "تحويل إلى احتياطيات" },
  { v: "oci", en: "Other Comprehensive Income", ar: "الدخل الشامل الآخر" },
  { v: "closing", en: "Closing Balance", ar: "الرصيد الختامي" },
];

function EquityStatementPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<EM[]>([]);
  const [period, setPeriod] = useState(String(new Date().getFullYear()));
  const [form, setForm] = useState({ movement_type: "issuance", description: "", share_capital: "", retained_earnings: "", reserves: "", other_comprehensive: "" });

  async function load() {
    const { data } = await supabase.from("equity_movements").select("*").eq("period", period).order("movement_date");
    setRows((data ?? []) as EM[]);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [period]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("equity_movements").insert({
      user_id: u.user.id, period, movement_type: form.movement_type, description: form.description || null,
      share_capital: Number(form.share_capital) || 0,
      retained_earnings: Number(form.retained_earnings) || 0,
      reserves: Number(form.reserves) || 0,
      other_comprehensive: Number(form.other_comprehensive) || 0,
    });
    if (error) return toast.error(error.message);
    setForm({ movement_type: "issuance", description: "", share_capital: "", retained_earnings: "", reserves: "", other_comprehensive: "" });
    load();
  }

  const totals = rows.reduce((a, r) => ({
    sc: a.sc + Number(r.share_capital), re: a.re + Number(r.retained_earnings),
    rs: a.rs + Number(r.reserves), oci: a.oci + Number(r.other_comprehensive),
  }), { sc: 0, re: 0, rs: 0, oci: 0 });
  const total = totals.sc + totals.re + totals.rs + totals.oci;

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Scale className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "بيان التغيرات في حقوق الملكية" : "Statement of Changes in Equity"}</h1>
      </div>

      <div className="mb-4 flex gap-2 items-center">
        <label className="text-cream/70 text-sm">{ar ? "الفترة" : "Period"}:</label>
        <input value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
        <select value={form.movement_type} onChange={(e) => setForm({ ...form, movement_type: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          {TYPES.map((t) => <option key={t.v} value={t.v}>{ar ? t.ar : t.en}</option>)}
        </select>
        <input placeholder={ar ? "الوصف" : "Description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-4 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "رأس المال" : "Share Capital"} value={form.share_capital} onChange={(e) => setForm({ ...form, share_capital: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "أرباح محتجزة" : "Retained Earnings"} value={form.retained_earnings} onChange={(e) => setForm({ ...form, retained_earnings: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder={ar ? "احتياطيات" : "Reserves"} value={form.reserves} onChange={(e) => setForm({ ...form, reserves: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" placeholder="OCI" value={form.other_comprehensive} onChange={(e) => setForm({ ...form, other_comprehensive: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الحركة" : "Movement"}</th>
              <th className="p-2 text-end">{ar ? "رأس المال" : "Share Capital"}</th>
              <th className="p-2 text-end">{ar ? "أرباح محتجزة" : "Retained Earnings"}</th>
              <th className="p-2 text-end">{ar ? "احتياطيات" : "Reserves"}</th>
              <th className="p-2 text-end">OCI</th>
              <th className="p-2 text-end">{ar ? "الإجمالي" : "Total"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const tot = Number(r.share_capital) + Number(r.retained_earnings) + Number(r.reserves) + Number(r.other_comprehensive);
              const t = TYPES.find((x) => x.v === r.movement_type);
              return (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2">{ar ? t?.ar : t?.en} {r.description && <span className="text-cream/50 text-xs">({r.description})</span>}</td>
                  <td className="p-2 text-end">{Number(r.share_capital).toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.retained_earnings).toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.reserves).toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.other_comprehensive).toLocaleString()}</td>
                  <td className="p-2 text-end font-semibold">{tot.toLocaleString()}</td>
                </tr>
              );
            })}
            <tr className="border-t-2 border-gold/40 bg-card/60 text-gold font-bold">
              <td className="p-2">{ar ? "الإجمالي" : "Total"}</td>
              <td className="p-2 text-end">{totals.sc.toLocaleString()}</td>
              <td className="p-2 text-end">{totals.re.toLocaleString()}</td>
              <td className="p-2 text-end">{totals.rs.toLocaleString()}</td>
              <td className="p-2 text-end">{totals.oci.toLocaleString()}</td>
              <td className="p-2 text-end">{total.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
