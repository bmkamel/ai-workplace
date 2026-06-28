import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { ShoppingCart, Plus, Trash2, Receipt } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pos")({
  head: () => ({ meta: [{ title: "نقاط البيع — BMK" }] }),
  component: PosPage,
});

type Sale = { id: string; receipt_no: string; sale_date: string; customer: string | null; subtotal: number; tax: number; total: number; payment_method: string };
type CartItem = { item: string; qty: number; price: number };

const TAX_RATE = 0.15;

function PosPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [sales, setSales] = useState<Sale[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [item, setItem] = useState({ item: "", qty: "1", price: "" });
  const [customer, setCustomer] = useState("");
  const [payment, setPayment] = useState("cash");

  async function load() {
    const { data } = await supabase.from("pos_sales").select("*").order("sale_date", { ascending: false }).limit(20);
    setSales((data ?? []) as Sale[]);
  }
  useEffect(() => { load(); }, []);

  function addToCart(e: React.FormEvent) {
    e.preventDefault();
    if (!item.item || !item.price) return;
    setCart([...cart, { item: item.item, qty: Number(item.qty) || 1, price: Number(item.price) || 0 }]);
    setItem({ item: "", qty: "1", price: "" });
  }

  const subtotal = cart.reduce((s, c) => s + c.qty * c.price, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  async function checkout() {
    if (cart.length === 0) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const receipt_no = `R-${Date.now().toString().slice(-8)}`;
    const { data: sale, error } = await supabase.from("pos_sales").insert({
      user_id: u.user.id, receipt_no, customer: customer || null,
      subtotal, tax, total, payment_method: payment,
    }).select().single();
    if (error || !sale) return toast.error(error?.message ?? "Failed");
    const lines = cart.map((c) => ({
      user_id: u.user!.id, sale_id: sale.id,
      item: c.item, qty: c.qty, unit_price: c.price, line_total: c.qty * c.price,
    }));
    await supabase.from("pos_sale_lines").insert(lines);
    toast.success(`${ar ? "إيصال" : "Receipt"} ${receipt_no}`);
    setCart([]); setCustomer("");
    load();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <ShoppingCart className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "نقاط البيع POS" : "Point of Sale"}</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-cream font-semibold mb-3">{ar ? "إيصال جديد" : "New Receipt"}</h2>
          <form onSubmit={addToCart} className="grid grid-cols-4 gap-2 mb-3 rounded-xl border border-border/40 bg-card/40 p-3">
            <input required placeholder={ar ? "الصنف" : "Item"} value={item.item} onChange={(e) => setItem({ ...item, item: e.target.value })} className="col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <input type="number" step="0.01" placeholder={ar ? "كمية" : "Qty"} value={item.qty} onChange={(e) => setItem({ ...item, qty: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <input required type="number" step="0.01" placeholder={ar ? "السعر" : "Price"} value={item.price} onChange={(e) => setItem({ ...item, price: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <button className="col-span-4 inline-flex items-center justify-center gap-1.5 rounded bg-card border border-gold/40 text-gold px-3 py-1.5 text-sm font-semibold hover:bg-gold/10"><Plus className="h-4 w-4" /> {ar ? "إضافة للسلة" : "Add to Cart"}</button>
          </form>

          <div className="rounded-xl border border-border/40 overflow-hidden mb-3">
            <table className="w-full text-sm">
              <thead className="bg-card/60 text-cream/70">
                <tr><th className="p-2 text-start">{ar ? "الصنف" : "Item"}</th><th className="p-2 text-end">{ar ? "كمية" : "Qty"}</th><th className="p-2 text-end">{ar ? "السعر" : "Price"}</th><th className="p-2 text-end">{ar ? "الإجمالي" : "Total"}</th><th></th></tr>
              </thead>
              <tbody>
                {cart.map((c, i) => (
                  <tr key={i} className="border-t border-border/30 text-cream">
                    <td className="p-2">{c.item}</td>
                    <td className="p-2 text-end">{c.qty}</td>
                    <td className="p-2 text-end">{c.price.toFixed(2)}</td>
                    <td className="p-2 text-end font-semibold">{(c.qty * c.price).toFixed(2)}</td>
                    <td className="p-2 text-end"><button onClick={() => setCart(cart.filter((_, j) => j !== i))} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
                {cart.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-cream/50">{ar ? "السلة فارغة" : "Cart empty"}</td></tr>}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-border/40 bg-card/40 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input placeholder={ar ? "العميل (اختياري)" : "Customer (optional)"} value={customer} onChange={(e) => setCustomer(e.target.value)} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
              <select value={payment} onChange={(e) => setPayment(e.target.value)} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
                <option value="cash">{ar ? "نقدي" : "Cash"}</option>
                <option value="card">{ar ? "بطاقة" : "Card"}</option>
                <option value="transfer">{ar ? "تحويل" : "Transfer"}</option>
              </select>
            </div>
            <div className="flex justify-between text-cream/70 text-sm"><span>{ar ? "الفرعي" : "Subtotal"}</span><span>{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-cream/70 text-sm"><span>{ar ? "الضريبة 15%" : "VAT 15%"}</span><span>{tax.toFixed(2)}</span></div>
            <div className="flex justify-between text-cream font-bold text-lg border-t border-border/40 pt-2"><span>{ar ? "الإجمالي" : "Total"}</span><span>{total.toFixed(2)}</span></div>
            <button onClick={checkout} disabled={cart.length === 0} className="w-full inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
              <Receipt className="h-4 w-4" /> {ar ? "إصدار الإيصال" : "Checkout"}
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-cream font-semibold mb-3">{ar ? "آخر المبيعات" : "Recent Sales"}</h2>
          <div className="rounded-xl border border-border/40 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-card/60 text-cream/70">
                <tr><th className="p-2 text-start">{ar ? "الإيصال" : "Receipt"}</th><th className="p-2 text-start">{ar ? "العميل" : "Customer"}</th><th className="p-2 text-end">{ar ? "الإجمالي" : "Total"}</th><th className="p-2 text-start">{ar ? "الدفع" : "Pay"}</th></tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id} className="border-t border-border/30 text-cream">
                    <td className="p-2 font-mono text-xs">{s.receipt_no}</td>
                    <td className="p-2">{s.customer ?? "—"}</td>
                    <td className="p-2 text-end font-semibold">{Number(s.total).toFixed(2)}</td>
                    <td className="p-2 capitalize">{s.payment_method}</td>
                  </tr>
                ))}
                {sales.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-cream/50">{ar ? "لا مبيعات" : "No sales"}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
