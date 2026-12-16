import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { createPurchaseOrder } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Plus, Trash2, Save } from "lucide-react";
import { SapObjectHeader, SapPanel, SapField, sapInput, sapSelect, SapBtn, SapStatusStrip } from "@/components/sap/SapUi";
import { SAP_MATERIALS } from "@/data/sap-materials";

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

  if (vendors.length === 0) return (
    <>
      <SapObjectHeader tcode="ME21N" title={ar ? "إنشاء أمر شراء" : "Create Purchase Order"} backTo="/erp-sap" ar={ar} />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <SapStatusStrip tone="warning">
          {ar ? "أنشئ مورداً واحداً على الأقل في XK01 قبل إنشاء أمر شراء." : "Create at least one vendor in XK01 before creating a PO."}
          <Link to="/erp-sap/vendors" className="ms-2 text-[#0a6ed1] underline">XK01</Link>
        </SapStatusStrip>
      </div>
    </>
  );

  return (
    <>
      <SapObjectHeader
        tcode="ME21N"
        title={ar ? "إنشاء أمر شراء" : "Create Purchase Order"}
        subtitle={ar ? "أمر شراء عادي (NB) — يولّد التزاماً محاسبياً عند استلام البضاعة" : "Standard PO (NB) — generates accounting commitment upon goods receipt"}
        backTo="/erp-sap"
        ar={ar}
        actions={
          <>
            <SapBtn onClick={() => { setLines([{ material: "", quantity: "1", unit_price: "0", tax_rate: "0", gl_account_id: "" }]); setNotes(""); setVendor(""); }}>{ar ? "إلغاء" : "Cancel"}</SapBtn>
            <SapBtn variant="emphasized" disabled={busy} onClick={submit}><Save className="h-4 w-4" aria-hidden="true" /><span>{busy ? (ar ? "جارٍ الحفظ…" : "Saving…") : (ar ? "حفظ" : "Save")}</span></SapBtn>
          </>
        }
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        <SapPanel title={ar ? "بيانات الرأس" : "Header Data"}>
          <div className="grid md:grid-cols-2 gap-x-8">
            <SapField label={ar ? "المورد" : "Vendor"} required>
              <select className={sapSelect} value={vendor_id} onChange={(e) => setVendor(e.target.value)}>
                <option value="">—</option>
                {vendors.map((v) => <option key={v.id} value={v.id}>{v.code} · {v.name}</option>)}
              </select>
            </SapField>
            <SapField label={ar ? "تاريخ الأمر" : "Document Date"} required>
              <input type="date" className={sapInput} value={po_date} onChange={(e) => setDate(e.target.value)} />
            </SapField>
            <SapField label={ar ? "العملة" : "Currency"}>
              <select className={sapSelect} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {["USD", "EUR", "AED", "SAR", "EGP", "GBP"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </SapField>
            <SapField label={ar ? "ملاحظات" : "Header Note"}>
              <input className={sapInput} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </SapField>
          </div>
        </SapPanel>

        <SapPanel title={ar ? "أصناف الأمر" : "Item Overview"}>
          <datalist id="sap-materials-list">
            {SAP_MATERIALS.map((m) => (
              <option key={m.code} value={`${m.code} — ${ar ? m.ar : m.en}`} />
            ))}
          </datalist>
          <div className="overflow-x-auto -mx-4">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-[#f5f6f7] text-[#6a6d70]">
                  <th className="px-2 py-2 text-start w-10 font-semibold">#</th>
                  <th className="px-2 py-2 text-start font-semibold">{ar ? "الصنف" : "Material"}</th>
                  <th className="px-2 py-2 text-end font-semibold">{ar ? "كمية" : "Qty"}</th>
                  <th className="px-2 py-2 text-end font-semibold">{ar ? "سعر الوحدة" : "Net Price"}</th>
                  <th className="px-2 py-2 text-end font-semibold">{ar ? "ض %" : "Tax %"}</th>
                  <th className="px-2 py-2 text-start font-semibold">{ar ? "حساب G/L" : "G/L Acct"}</th>
                  <th className="px-2 py-2 text-end font-semibold">{ar ? "الصافي" : "Net Value"}</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i} className="border-t border-[#e5e5e5]">
                    <td className="px-2 py-1 text-[#6a6d70] font-mono">{String((i + 1) * 10).padStart(4, "0")}</td>
                    <td className="px-2 py-1">
                      <input
                        list="sap-materials-list"
                        className={sapInput}
                        value={l.material}
                        placeholder={ar ? "ابحث أو اختر صنفاً…" : "Search or pick material…"}
                        onChange={(e) => {
                          const v = e.target.value;
                          const match = SAP_MATERIALS.find((m) => v.startsWith(m.code) || v === (ar ? m.ar : m.en));
                          setLines((ls) => ls.map((x, j) => {
                            if (j !== i) return x;
                            if (match) {
                              const gl = accounts.find((a) => a.code === match.gl_code);
                              return { ...x, material: `${match.code} — ${ar ? match.ar : match.en}`, unit_price: String(match.unit_price), tax_rate: String(match.tax_rate), gl_account_id: gl?.id ?? x.gl_account_id };
                            }
                            return { ...x, material: v };
                          }));
                        }}
                      />
                    </td>
                    <td className="px-2 py-1"><input type="number" className={`${sapInput} text-end w-20`} value={l.quantity} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, quantity: e.target.value } : x))} /></td>
                    <td className="px-2 py-1"><input type="number" step="0.01" className={`${sapInput} text-end w-24`} value={l.unit_price} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, unit_price: e.target.value } : x))} /></td>
                    <td className="px-2 py-1"><input type="number" step="0.1" className={`${sapInput} text-end w-16`} value={l.tax_rate} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, tax_rate: e.target.value } : x))} /></td>
                    <td className="px-2 py-1"><select className={sapSelect} value={l.gl_account_id} onChange={(e) => setLines((ls) => ls.map((x, j) => j === i ? { ...x, gl_account_id: e.target.value } : x))}><option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code}</option>)}</select></td>
                    <td className="px-2 py-1 text-end tabular-nums font-semibold text-[#32363a]">{((parseFloat(l.quantity) || 0) * (parseFloat(l.unit_price) || 0)).toFixed(2)}</td>
                    <td className="px-2"><button type="button" aria-label={ar ? `حذف البند ${i + 1}` : `Delete item ${i + 1}`} title={ar ? "حذف البند" : "Delete item"} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="text-[#89919a] hover:text-[#bb0000]"><Trash2 className="h-4 w-4" aria-hidden="true" /></button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#354a5f] bg-[#f5f6f7]">
                  <td colSpan={6} className="px-2 py-2 text-end text-[#32363a] font-semibold">{ar ? "الإجمالي الصافي" : "Total Net Value"}</td>
                  <td className="px-2 py-2 text-end font-semibold text-[#0a6ed1] tabular-nums">{total.toFixed(2)} {currency}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="pt-3 border-t border-[#e5e5e5]">
            <SapBtn onClick={() => setLines((ls) => [...ls, { material: "", quantity: "1", unit_price: "0", tax_rate: "0", gl_account_id: "" }])}>
              <Plus className="h-4 w-4" />{ar ? "إضافة بند" : "Add Item"}
            </SapBtn>
          </div>
        </SapPanel>

        <SapPanel title={ar ? "آخر أوامر الشراء" : "Recent Purchase Orders"}>
          <div className="overflow-x-auto -mx-4 -my-4">
            <table className="w-full text-[13px]">
              <thead><tr className="bg-[#f5f6f7] text-[#6a6d70]"><th className="px-3 py-2 text-start font-semibold">PO#</th><th className="px-3 py-2 text-start font-semibold">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end font-semibold">{ar ? "الإجمالي" : "Total"}</th></tr></thead>
              <tbody>{recent.length === 0 ? <tr><td colSpan={3} className="px-3 py-6 text-center text-[#6a6d70]">{ar ? "لا توجد بيانات" : "No data"}</td></tr> : recent.map((r) => (
                <tr key={r.id} className="border-t border-[#e5e5e5] hover:bg-[#f5faff]"><td className="px-3 py-2 font-mono text-[#0a6ed1]">{r.po_number}</td><td className="px-3 py-2">{r.po_date}</td><td className="px-3 py-2 text-end tabular-nums">{Number(r.total_amount).toFixed(2)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </SapPanel>
      </div>
    </>
  );
}
