import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postGoodsReceipt } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/erp-sap/migo")({
  component: MigoPage,
});

type PO = { id: string; po_number: string; total_amount: number; vendor_id: string; status: string };

function MigoPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [pos, setPos] = useState<PO[]>([]);
  const [po_id, setPo] = useState(""); const [amount, setAmount] = useState("0");
  const [receipt_date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<Array<{ gr_number: string; total_amount: number; receipt_date: string }>>([]);
  const post = useServerFn(postGoodsReceipt);

  useEffect(() => { (async () => {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.from("erp_purchase_orders").select("id,po_number,total_amount,vendor_id,status").eq("status", "open").order("created_at", { ascending: false }),
      supabase.from("erp_goods_receipts").select("gr_number,total_amount,receipt_date").order("created_at", { ascending: false }).limit(10),
    ]);
    setPos((p ?? []) as PO[]); setRecent((r ?? []) as typeof recent);
  })(); }, []);

  async function submit() {
    if (!po_id || parseFloat(amount) <= 0) return toast.error(ar ? "اختر PO وأدخل المبلغ" : "Select PO & enter amount");
    setBusy(true);
    try { const r = await post({ data: { po_id, receipt_date, amount: parseFloat(amount) } });
      toast.success(`${ar ? "تم استلام البضاعة" : "GR posted"} ${r.gr_number}`); setAmount("0");
      const { data: rr } = await supabase.from("erp_goods_receipts").select("gr_number,total_amount,receipt_date").order("created_at", { ascending: false }).limit(10);
      setRecent((rr ?? []) as typeof recent);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  if (pos.length === 0) return <div className="max-w-3xl mx-auto px-4 py-12 text-center text-cream/70">
    <p className="mb-4">{ar ? "لا توجد أوامر شراء مفتوحة. أنشئ أمر شراء في ME21N أولاً." : "No open POs. Create one in ME21N first."}</p>
    <Link to="/erp-sap/me21n" className="rounded bg-gold px-4 py-2 text-navy-deep font-semibold">ME21N</Link>
  </div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">MIGO — {ar ? "استلام البضاعة" : "Goods Receipt"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "مدين المخزون، دائن GR/IR (الذمم المؤقتة)." : "Dr Inventory, Cr GR/IR clearing."}</p>

      <div className="rounded-xl border border-gold/30 bg-card/40 p-5 grid sm:grid-cols-2 gap-3 mb-6">
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{ar ? "أمر الشراء" : "Purchase Order"}</span>
          <select value={po_id} onChange={(e) => { setPo(e.target.value); const p = pos.find((x) => x.id === e.target.value); if (p) setAmount(String(p.total_amount)); }} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{pos.map((p) => <option key={p.id} value={p.id}>{p.po_number} · {Number(p.total_amount).toFixed(2)}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ" : "Date"}</span>
          <input type="date" value={receipt_date} onChange={(e) => setDate(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "المبلغ" : "Amount"}</span>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <div className="sm:col-span-2 flex justify-end"><button disabled={busy} onClick={submit} className="rounded bg-gold px-6 py-2 text-navy-deep font-semibold disabled:opacity-50">{busy ? "…" : (ar ? "ترحيل الاستلام" : "Post Receipt")}</button></div>
      </div>

      <h2 className="font-display text-lg text-cream mb-2">{ar ? "آخر الاستلامات" : "Recent Receipts"}</h2>
      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">GR#</th><th className="px-3 py-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end">{ar ? "المبلغ" : "Amount"}</th></tr></thead>
          <tbody>{recent.length === 0 ? <tr><td colSpan={3} className="px-3 py-4 text-center text-cream/50">—</td></tr> : recent.map((r) => (
            <tr key={r.gr_number} className="border-t border-border/30"><td className="px-3 py-2 font-mono text-gold">{r.gr_number}</td><td className="px-3 py-2 text-cream/80">{r.receipt_date}</td><td className="px-3 py-2 text-end text-cream">{Number(r.total_amount).toFixed(2)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
