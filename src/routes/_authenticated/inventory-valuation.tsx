import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Boxes, Plus, ArrowDown, ArrowUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/inventory-valuation")({
  head: () => ({ meta: [{ title: "تقييم المخزون — BMK" }] }),
  component: InventoryValuationPage,
});

type Item = { id: string; name: string; sku: string | null };
type Layer = { id: string; item_id: string; receipt_date: string; quantity: number; unit_cost: number; remaining_qty: number; reference: string | null };
type Issue = { id: string; item_id: string; issue_date: string; quantity: number; method: string; cogs_amount: number; reference: string | null };

function InventoryValuationPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [items, setItems] = useState<Item[]>([]);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>("");
  const [receipt, setReceipt] = useState({ qty: "", cost: "", ref: "" });
  const [issueForm, setIssueForm] = useState({ qty: "", method: "FIFO", ref: "" });

  async function load() {
    const [{ data: i }, { data: l }, { data: iss }] = await Promise.all([
      supabase.from("inventory_items").select("id, name, sku").order("name"),
      supabase.from("inventory_layers").select("*").order("receipt_date"),
      supabase.from("inventory_issues").select("*").order("issue_date", { ascending: false }).limit(50),
    ]);
    setItems((i ?? []) as Item[]);
    setLayers((l ?? []) as Layer[]);
    setIssues((iss ?? []) as Issue[]);
    if (!selectedItem && i?.[0]) setSelectedItem(i[0].id);
  }
  useEffect(() => { load(); }, []);

  async function addReceipt(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem) return toast.error(ar ? "اختر صنف" : "Select item");
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const qty = Number(receipt.qty);
    const { error } = await supabase.from("inventory_layers").insert({
      user_id: u.user.id, item_id: selectedItem, quantity: qty,
      unit_cost: Number(receipt.cost), remaining_qty: qty, reference: receipt.ref || null,
    });
    if (error) return toast.error(error.message);
    setReceipt({ qty: "", cost: "", ref: "" });
    load();
  }

  async function processIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    let needed = Number(issueForm.qty);
    const itemLayers = layers.filter((l) => l.item_id === selectedItem && l.remaining_qty > 0);
    if (issueForm.method === "LIFO") itemLayers.reverse();
    else if (issueForm.method === "FIFO") {/* asc by date */}
    let cogs = 0;
    const updates: { id: string; remaining: number }[] = [];
    if (issueForm.method === "AVG") {
      const totalQty = itemLayers.reduce((s, l) => s + Number(l.remaining_qty), 0);
      const totalVal = itemLayers.reduce((s, l) => s + Number(l.remaining_qty) * Number(l.unit_cost), 0);
      if (totalQty < needed) return toast.error(ar ? "كمية غير كافية" : "Insufficient quantity");
      const avg = totalVal / totalQty;
      cogs = needed * avg;
      let toDeduct = needed;
      for (const l of itemLayers) {
        if (toDeduct <= 0) break;
        const take = Math.min(toDeduct, Number(l.remaining_qty));
        updates.push({ id: l.id, remaining: Number(l.remaining_qty) - take });
        toDeduct -= take;
      }
    } else {
      for (const l of itemLayers) {
        if (needed <= 0) break;
        const take = Math.min(needed, Number(l.remaining_qty));
        cogs += take * Number(l.unit_cost);
        updates.push({ id: l.id, remaining: Number(l.remaining_qty) - take });
        needed -= take;
      }
      if (needed > 0) return toast.error(ar ? "كمية غير كافية" : "Insufficient quantity");
    }
    for (const u of updates) {
      await supabase.from("inventory_layers").update({ remaining_qty: u.remaining }).eq("id", u.id);
    }
    await supabase.from("inventory_issues").insert({
      user_id: (await supabase.auth.getUser()).data.user!.id,
      item_id: selectedItem, quantity: Number(issueForm.qty),
      method: issueForm.method, cogs_amount: cogs, reference: issueForm.ref || null,
    });
    toast.success(`COGS: ${cogs.toFixed(2)}`);
    setIssueForm({ qty: "", method: issueForm.method, ref: "" });
    load();
  }

  const itemLayers = layers.filter((l) => l.item_id === selectedItem);
  const onHand = itemLayers.reduce((s, l) => s + Number(l.remaining_qty), 0);
  const value = itemLayers.reduce((s, l) => s + Number(l.remaining_qty) * Number(l.unit_cost), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Boxes className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "تقييم المخزون (FIFO/LIFO/متوسط)" : "Inventory Valuation (FIFO/LIFO/Avg)"}</h1>
      </div>

      <div className="mb-4">
        <select value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)} className="rounded bg-background border border-border/60 px-3 py-2 text-sm text-cream">
          <option value="">{ar ? "اختر صنف" : "Select Item"}</option>
          {items.map((i) => <option key={i.id} value={i.id}>{i.name}{i.sku ? ` (${i.sku})` : ""}</option>)}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mb-4 text-sm">
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "الكمية المتوفرة" : "On Hand"}</div><div className="text-cream font-bold text-xl">{onHand.toFixed(2)}</div></div>
        <div className="rounded-lg border border-border/40 p-3 bg-card/40"><div className="text-cream/60">{ar ? "قيمة المخزون" : "Inventory Value"}</div><div className="text-gold font-bold text-xl">{value.toFixed(2)}</div></div>
      </div>

      <div className="grid md:grid-cols-2 gap-3 mb-6">
        <form onSubmit={addReceipt} className="rounded-xl border border-border/40 p-3 bg-card/40 space-y-2">
          <h3 className="text-cream font-semibold flex items-center gap-2"><ArrowDown className="h-4 w-4 text-emerald-400" /> {ar ? "استلام بضاعة" : "Receipt"}</h3>
          <input required type="number" step="0.01" placeholder={ar ? "الكمية" : "Qty"} value={receipt.qty} onChange={(e) => setReceipt({ ...receipt, qty: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <input required type="number" step="0.01" placeholder={ar ? "تكلفة الوحدة" : "Unit Cost"} value={receipt.cost} onChange={(e) => setReceipt({ ...receipt, cost: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <input placeholder={ar ? "مرجع (PO)" : "Reference"} value={receipt.ref} onChange={(e) => setReceipt({ ...receipt, ref: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <button className="w-full rounded bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white">{ar ? "تسجيل استلام" : "Receive"}</button>
        </form>

        <form onSubmit={processIssue} className="rounded-xl border border-border/40 p-3 bg-card/40 space-y-2">
          <h3 className="text-cream font-semibold flex items-center gap-2"><ArrowUp className="h-4 w-4 text-orange-400" /> {ar ? "صرف بضاعة" : "Issue"}</h3>
          <input required type="number" step="0.01" placeholder={ar ? "الكمية" : "Qty"} value={issueForm.qty} onChange={(e) => setIssueForm({ ...issueForm, qty: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <select value={issueForm.method} onChange={(e) => setIssueForm({ ...issueForm, method: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
            <option value="FIFO">FIFO</option>
            <option value="LIFO">LIFO</option>
            <option value="AVG">{ar ? "متوسط مرجح" : "Weighted Avg"}</option>
          </select>
          <input placeholder={ar ? "مرجع" : "Reference"} value={issueForm.ref} onChange={(e) => setIssueForm({ ...issueForm, ref: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <button className="w-full rounded bg-orange-600 px-3 py-1.5 text-sm font-semibold text-white">{ar ? "احسب COGS" : "Calculate COGS"}</button>
        </form>
      </div>

      <h3 className="text-cream font-semibold mb-2">{ar ? "طبقات المخزون" : "Inventory Layers"}</h3>
      <div className="rounded-xl border border-border/40 overflow-hidden mb-4">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70"><tr><th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="p-2 text-end">{ar ? "الكمية الأصلية" : "Qty"}</th><th className="p-2 text-end">{ar ? "المتبقي" : "Remaining"}</th><th className="p-2 text-end">{ar ? "التكلفة" : "Unit Cost"}</th></tr></thead>
          <tbody>
            {itemLayers.map((l) => (
              <tr key={l.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{l.receipt_date}</td>
                <td className="p-2 text-end">{Number(l.quantity).toFixed(2)}</td>
                <td className="p-2 text-end">{Number(l.remaining_qty).toFixed(2)}</td>
                <td className="p-2 text-end">{Number(l.unit_cost).toFixed(2)}</td>
              </tr>
            ))}
            {itemLayers.length === 0 && <tr><td colSpan={4} className="p-4 text-center text-cream/50">{ar ? "لا طبقات" : "No layers"}</td></tr>}
          </tbody>
        </table>
      </div>

      <h3 className="text-cream font-semibold mb-2">{ar ? "الصرفيات الأخيرة" : "Recent Issues"}</h3>
      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70"><tr><th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="p-2 text-end">{ar ? "الكمية" : "Qty"}</th><th className="p-2 text-center">{ar ? "الطريقة" : "Method"}</th><th className="p-2 text-end">COGS</th></tr></thead>
          <tbody>
            {issues.filter((i) => !selectedItem || i.item_id === selectedItem).map((i) => (
              <tr key={i.id} className="border-t border-border/30 text-cream">
                <td className="p-2">{i.issue_date}</td>
                <td className="p-2 text-end">{Number(i.quantity).toFixed(2)}</td>
                <td className="p-2 text-center">{i.method}</td>
                <td className="p-2 text-end text-gold">{Number(i.cogs_amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
