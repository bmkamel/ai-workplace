import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Package, Plus, Trash2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({ meta: [{ title: "المخزون — BMK" }] }),
  component: InventoryPage,
});

type Row = { id: string; sku: string; name: string; category: string | null; quantity: number; unit_cost: number; reorder_level: number; warehouse: string | null };

function InventoryPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState({ sku: "", name: "", category: "", quantity: "0", unit_cost: "0", reorder_level: "0", warehouse: "" });

  async function load() {
    const { data } = await supabase.from("inventory_items").select("*").order("name");
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("inventory_items").insert({
      user_id: u.user.id, sku: form.sku, name: form.name, category: form.category || null,
      quantity: Number(form.quantity) || 0, unit_cost: Number(form.unit_cost) || 0,
      reorder_level: Number(form.reorder_level) || 0, warehouse: form.warehouse || null,
    });
    if (error) return toast.error(error.message);
    setForm({ sku: "", name: "", category: "", quantity: "0", unit_cost: "0", reorder_level: "0", warehouse: "" });
    load();
  }
  async function del(id: string) { await supabase.from("inventory_items").delete().eq("id", id); load(); }

  const totalValue = rows.reduce((s, r) => s + Number(r.quantity) * Number(r.unit_cost), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Package className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إدارة المخزون" : "Inventory Management"}</h1>
      </div>

      <div className="mb-4 rounded-xl border border-gold/40 bg-gold/5 p-4">
        <div className="text-cream/70 text-sm">{ar ? "إجمالي قيمة المخزون" : "Total Inventory Value"}</div>
        <div className="font-display text-3xl text-gold">{totalValue.toLocaleString()}</div>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-7 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input required placeholder={ar ? "الاسم" : "Name"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "فئة" : "Category"} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "الكمية" : "Qty"} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "التكلفة" : "Unit Cost"} value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "حد الطلب" : "Reorder"} value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-7 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة صنف" : "Add Item"}</button>
      </form>

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">SKU</th>
              <th className="p-2 text-start">{ar ? "الاسم" : "Name"}</th>
              <th className="p-2 text-end">{ar ? "الكمية" : "Qty"}</th>
              <th className="p-2 text-end">{ar ? "التكلفة" : "Cost"}</th>
              <th className="p-2 text-end">{ar ? "القيمة" : "Value"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const low = Number(r.quantity) <= Number(r.reorder_level);
              return (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2">{r.sku}</td>
                  <td className="p-2">{r.name} {low && <AlertTriangle className="inline h-3 w-3 text-amber-400" />}</td>
                  <td className="p-2 text-end">{Number(r.quantity).toLocaleString()}</td>
                  <td className="p-2 text-end">{Number(r.unit_cost).toLocaleString()}</td>
                  <td className="p-2 text-end text-gold font-semibold">{(Number(r.quantity) * Number(r.unit_cost)).toLocaleString()}</td>
                  <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-cream/50">{ar ? "لا أصناف" : "No items"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
