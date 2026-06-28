import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Factory, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/manufacturing")({
  head: () => ({ meta: [{ title: "التصنيع وقوائم المواد — BMK" }] }),
  component: ManufacturingPage,
});

type Bom = { id: string; product_code: string; product_name: string; output_qty: number; unit: string | null; labor_cost: number; overhead_cost: number; status: string };
type Line = { id: string; material: string; quantity: number; unit_cost: number };

function ManufacturingPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [boms, setBoms] = useState<Bom[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [bform, setBForm] = useState({ product_code: "", product_name: "", output_qty: "1", labor_cost: "0", overhead_cost: "0" });
  const [lform, setLForm] = useState({ material: "", quantity: "", unit_cost: "" });

  async function loadBoms() {
    const { data } = await supabase.from("bom_headers").select("*").order("created_at", { ascending: false });
    setBoms((data ?? []) as Bom[]);
  }
  async function loadLines(id: string) {
    const { data } = await supabase.from("bom_lines").select("*").eq("bom_id", id).order("created_at");
    setLines((data ?? []) as Line[]);
  }
  useEffect(() => { loadBoms(); }, []);
  useEffect(() => { if (active) loadLines(active); }, [active]);

  async function addBom(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("bom_headers").insert({
      user_id: u.user.id, product_code: bform.product_code, product_name: bform.product_name,
      output_qty: Number(bform.output_qty) || 1,
      labor_cost: Number(bform.labor_cost) || 0,
      overhead_cost: Number(bform.overhead_cost) || 0,
    });
    if (error) return toast.error(error.message);
    setBForm({ product_code: "", product_name: "", output_qty: "1", labor_cost: "0", overhead_cost: "0" });
    loadBoms();
  }

  async function addLine(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("bom_lines").insert({
      user_id: u.user.id, bom_id: active,
      material: lform.material, quantity: Number(lform.quantity) || 0, unit_cost: Number(lform.unit_cost) || 0,
    });
    if (error) return toast.error(error.message);
    setLForm({ material: "", quantity: "", unit_cost: "" });
    loadLines(active);
  }

  async function delBom(id: string) { await supabase.from("bom_headers").delete().eq("id", id); if (active === id) { setActive(null); setLines([]); } loadBoms(); }
  async function delLine(id: string) { await supabase.from("bom_lines").delete().eq("id", id); if (active) loadLines(active); }

  const activeBom = boms.find((b) => b.id === active);
  const materialsCost = lines.reduce((s, l) => s + Number(l.quantity) * Number(l.unit_cost), 0);
  const totalCost = activeBom ? materialsCost + Number(activeBom.labor_cost) + Number(activeBom.overhead_cost) : 0;
  const unitCost = activeBom && Number(activeBom.output_qty) > 0 ? totalCost / Number(activeBom.output_qty) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Factory className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "التصنيع وقوائم المواد" : "Manufacturing & BOM"}</h1>
      </div>

      <div className="grid lg:grid-cols-[400px_1fr] gap-6">
        <div>
          <form onSubmit={addBom} className="space-y-2 mb-4 rounded-xl border border-border/40 bg-card/40 p-3">
            <input required placeholder={ar ? "رمز المنتج" : "Code"} value={bform.product_code} onChange={(e) => setBForm({ ...bform, product_code: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <input required placeholder={ar ? "اسم المنتج" : "Product"} value={bform.product_name} onChange={(e) => setBForm({ ...bform, product_name: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" step="0.01" placeholder={ar ? "الكمية" : "Qty"} value={bform.output_qty} onChange={(e) => setBForm({ ...bform, output_qty: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
              <input type="number" step="0.01" placeholder={ar ? "عمالة" : "Labor"} value={bform.labor_cost} onChange={(e) => setBForm({ ...bform, labor_cost: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
              <input type="number" step="0.01" placeholder={ar ? "تشغيل" : "OH"} value={bform.overhead_cost} onChange={(e) => setBForm({ ...bform, overhead_cost: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            </div>
            <button className="w-full inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "قائمة مواد جديدة" : "New BOM"}</button>
          </form>
          <div className="space-y-1">
            {boms.map((b) => (
              <div key={b.id} className={`rounded-lg border px-3 py-2 flex items-center justify-between cursor-pointer ${active === b.id ? "border-gold bg-card/60" : "border-border/40 bg-card/30"}`} onClick={() => setActive(b.id)}>
                <div className="text-sm">
                  <div className="text-cream font-mono text-xs">{b.product_code}</div>
                  <div className="text-cream/80">{b.product_name}</div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); delBom(b.id); }} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {boms.length === 0 && <div className="text-cream/50 text-sm text-center py-6">{ar ? "لا قوائم" : "No BOMs"}</div>}
          </div>
        </div>

        <div>
          {active && activeBom ? (
            <>
              <div className="grid sm:grid-cols-4 gap-2 mb-3 text-sm">
                <div className="rounded-lg border border-border/40 p-2"><div className="text-cream/50">{ar ? "تكلفة المواد" : "Materials"}</div><div className="text-cream font-semibold">{materialsCost.toFixed(2)}</div></div>
                <div className="rounded-lg border border-border/40 p-2"><div className="text-cream/50">{ar ? "العمالة" : "Labor"}</div><div className="text-cream font-semibold">{Number(activeBom.labor_cost).toFixed(2)}</div></div>
                <div className="rounded-lg border border-border/40 p-2"><div className="text-cream/50">{ar ? "تشغيل" : "Overhead"}</div><div className="text-cream font-semibold">{Number(activeBom.overhead_cost).toFixed(2)}</div></div>
                <div className="rounded-lg border border-gold/40 bg-gold/5 p-2"><div className="text-gold/80">{ar ? "تكلفة الوحدة" : "Unit Cost"}</div><div className="text-gold font-bold">{unitCost.toFixed(2)}</div></div>
              </div>

              <form onSubmit={addLine} className="grid sm:grid-cols-4 gap-2 mb-3 rounded-xl border border-border/40 bg-card/40 p-3">
                <input required placeholder={ar ? "المادة" : "Material"} value={lform.material} onChange={(e) => setLForm({ ...lform, material: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input required type="number" step="0.0001" placeholder={ar ? "كمية" : "Qty"} value={lform.quantity} onChange={(e) => setLForm({ ...lform, quantity: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input required type="number" step="0.01" placeholder={ar ? "تكلفة الوحدة" : "Unit Cost"} value={lform.unit_cost} onChange={(e) => setLForm({ ...lform, unit_cost: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <button className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
              </form>

              <div className="rounded-xl border border-border/40 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-card/60 text-cream/70">
                    <tr><th className="p-2 text-start">{ar ? "المادة" : "Material"}</th><th className="p-2 text-end">{ar ? "الكمية" : "Qty"}</th><th className="p-2 text-end">{ar ? "تكلفة الوحدة" : "Unit"}</th><th className="p-2 text-end">{ar ? "الإجمالي" : "Total"}</th><th></th></tr>
                  </thead>
                  <tbody>
                    {lines.map((l) => (
                      <tr key={l.id} className="border-t border-border/30 text-cream">
                        <td className="p-2">{l.material}</td>
                        <td className="p-2 text-end">{Number(l.quantity).toFixed(2)}</td>
                        <td className="p-2 text-end">{Number(l.unit_cost).toFixed(2)}</td>
                        <td className="p-2 text-end font-semibold">{(Number(l.quantity) * Number(l.unit_cost)).toFixed(2)}</td>
                        <td className="p-2 text-end"><button onClick={() => delLine(l.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                      </tr>
                    ))}
                    {lines.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-cream/50">{ar ? "لا مواد" : "No materials"}</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-border/40 p-10 text-center text-cream/50">{ar ? "اختر قائمة مواد" : "Select a BOM"}</div>
          )}
        </div>
      </div>
    </div>
  );
}
