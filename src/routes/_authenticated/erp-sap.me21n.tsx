import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { createPurchaseOrder } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-sap/me21n")({
  component: Me21nPage,
});

type Vendor = { id: string; code: string; name: string };
type Account = { id: string; code: string; name_en: string; name_ar: string };
type POLine = { material: string; quantity: string; unit_price: string; tax_rate: string; gl_account_id: string };

function Me21nPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [vendor_id, setVendor] = useState("");
  const [po_date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [currency, setCurrency] = useState("USD");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<POLine[]>([{ material: "", quantity: "1", unit_price: "0", tax_rate: "0", gl_account_id: "" }]);
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<Array<{ id: string; po_number: string; total_amount: number; po_date: string }>>([]);
  const create = useServerFn(createPurchaseOrder);

  useEffect(() => { (async () => {
    const [{ data: v }, { data: a }, { data: po }] = await Promise.all([
      supabase.from("erp_vendors").select("id,code,name").order("name"),
      supabase.from("erp_accounts").select("id,code,name_en,name_ar").order("code"),
      supabase.from("erp_purchase_orders").select("id,po_number,total_amount,po_date").order("created_at", { ascending: false }).limit(10),
    ]);
    setVendors((v ?? []) as Vendor[]); setAccounts((a ?? []) as Account[]);
    setRecent((po ?? []) as typeof recent);
  })(); }, []);

  const total = useMemo(() => lines.reduce((s, l) => s + (parseFloat(l.quantity) || 0) * (parseFloat(l.unit_price) || 0), 0), [lines]);

  async function submit() {
    if (!vendor_id) return toast.error(ar ? "اختر مورداً" : "Select vendor");
    setBusy(true);
    try {
      const r = await create({ data: {
        vendor_id, po_date, currency, notes,
        lines: lines.filter((l) => l.material && parseFloat(l.quantity) > 0).map((l) => ({
          material: l.material, quantity: parseFloat(l.quantity), unit_price: parseFloat(l.unit_price),
          tax_rate: parseFloat(l.tax_rate) || 0, gl_account_id: l.gl_account_id || undefined,
        })),
      } });
      toast.success(`${ar ? "تم إنشاء" : "Created"} PO ${r.po_number}`);
      setLines([{ material: "", quantity: "1", unit_price: "0", tax_rate: "0", gl_account_id: "" }]); setNotes("");
      const { data: po } = await supabase.from("erp_purchase_orders").select("id,po_number,total_amount,po_date").order("created_at", { ascending: false }).limit(10);
      setRecent((po ?? []) as typeof recent);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  if (vendors.length === 0) return <div className="max-w-3xl mx-auto px-4 py-12 text-center">
    <p className="text-cream/70 mb-4">{ar ? "أنشئ مورداً واحداً على الأقل في XK01 قبل إنشاء أمر شراء." : "Create at least one vendor in XK01 before creating a PO."}</p>
    <Link to="/erp-sap/vendors" className="rounded bg-gold px-5 py-2 text-navy-deep font-semibold">{ar ? "إلى XK01" : "Open XK01"}</Link>
  </div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">ME21N — {ar ? "إنشاء أمر شراء" : "Create Purchase Order"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "أمر شراء عادي (NB). يولّد التزاماً محاسبياً عند استلام البضاعة." : "Standard PO (NB). Generates accounting commitment on goods receipt."}</p>

      <div className="rounded-xl border border-gold/30 bg-card/40 p-5 grid sm:grid-cols-3 gap-3 mb-4">
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "المورد" : "Vendor"}</span>
          <select value={vendor_id} onChange={(e) => setVendor(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{vendors.map((v) => <option key={v.id} value={v.id}>{v.code} · {v.name}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "تاريخ" : "PO Date"}</span>
          <input type="date" value={po_date} onChange={(e) => setDate(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "العملة" : "Currency"}</span>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            {["USD", "EUR", "AED", "SAR", "EGP", "GBP"].map((c) => <option key={c}>{c}</option>)}
          </select></label>
      </div>

      <div className="rounded-xl border border-border/40 overflow-x-auto mb-3">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-2 py-2 text-start">{ar ? "الصنف" : "Material"}</th><th className="px-2 py-2 text-end">{ar ? "كمية" : "Qty"}</th><th className="px-2 py-2 text-end">{ar ? "سعر" : "Price"}</th><th className="px-2 py-2 text-end">{ar ? "ضريبة %" : "Tax %"}</th><th className="px-2 py-2 text-start">{ar ? "حساب" : "G/L"}</th><th className="px-2 py-2 text-end">{ar ? "صافي" : "Net"}</th><th></th></tr></thead>
          <tbody>{lines.map((l, i) => (
            <tr key={i} className="border-t border-border/30">
              <td className="px-2 py-1"><input value={l.material} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, material: e.target.value } : x))} className="w-full rounded bg-card/30 border border-border/40 px-2 py-1.5 text-cream" /></td>
              <td className="px-2 py-1"><input type="number" min="0" value={l.quantity} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, quantity: e.target.value } : x))} className="w-20 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2 py-1"><input type="number" min="0" step="0.01" value={l.unit_price} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, unit_price: e.target.value } : x))} className="w-24 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2 py-1"><input type="number" min="0" step="0.1" value={l.tax_rate} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, tax_rate: e.target.value } : x))} className="w-16 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2 py-1"><select value={l.gl_account_id} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, gl_account_id: e.target.value } : x))} className="rounded bg-card/30 border border-border/40 px-2 py-1.5 text-cream"><option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code}</option>)}</select></td>
              <td className="px-2 py-1 text-end text-gold font-semibold">{((parseFloat(l.quantity) || 0) * (parseFloat(l.unit_price) || 0)).toFixed(2)}</td>
              <td className="px-2"><button onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="text-cream/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button></td>
            </tr>
          ))}</tbody>
          <tfoot><tr className="border-t border-gold/30 bg-card/30 font-semibold"><td colSpan={5} className="px-2 py-2 text-cream/70">{ar ? "الإجمالي" : "Total Net"}</td><td className="px-2 py-2 text-end text-gold">{total.toFixed(2)} {currency}</td><td></td></tr></tfoot>
        </table>
      </div>

      <div className="flex items-center justify-between mb-6">
        <button onClick={() => setLines((ls) => [...ls, { material: "", quantity: "1", unit_price: "0", tax_rate: "0", gl_account_id: "" }])} className="inline-flex items-center gap-1 rounded border border-border/40 px-3 py-1.5 text-sm text-cream/80 hover:border-gold"><Plus className="h-4 w-4" />{ar ? "بند" : "Item"}</button>
        <button disabled={busy} onClick={submit} className="rounded bg-gold px-6 py-2 text-navy-deep font-semibold disabled:opacity-50">{busy ? "…" : (ar ? "حفظ وترحيل" : "Save & Post")}</button>
      </div>

      <h2 className="font-display text-lg text-cream mb-2">{ar ? "آخر أوامر الشراء" : "Recent POs"}</h2>
      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">PO#</th><th className="px-3 py-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end">{ar ? "الإجمالي" : "Total"}</th></tr></thead>
          <tbody>{recent.length === 0 ? <tr><td colSpan={3} className="px-3 py-4 text-center text-cream/50">—</td></tr> : recent.map((r) => (
            <tr key={r.id} className="border-t border-border/30"><td className="px-3 py-2 font-mono text-gold">{r.po_number}</td><td className="px-3 py-2 text-cream/80">{r.po_date}</td><td className="px-3 py-2 text-end text-cream">{Number(r.total_amount).toFixed(2)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
