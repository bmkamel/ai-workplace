import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postGoodsReceipt } from "@/lib/erp-sap.functions";
import { seedChartOfAccounts } from "@/lib/erp.functions";
import { ERP_CONTROL, missingAccountMessage } from "@/lib/erp-vat";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { SapObjectHeader, SapPanel, SapField, sapInput, sapSelect, SapBtn, SapStatusStrip } from "@/components/sap/SapUi";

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
  const seed = useServerFn(seedChartOfAccounts);
  const [hasGrir, setHasGrir] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  async function checkGrir() {
    const { data } = await supabase.from("erp_accounts").select("id").eq("code", ERP_CONTROL.GRIR).limit(1);
    setHasGrir((data ?? []).length > 0);
  }
  async function addMissingAccounts() {
    setBusy(true);
    try { await seed(); await checkGrir(); setFormError(null); }
    catch (e) { setFormError((e as Error).message); } finally { setBusy(false); }
  }

  useEffect(() => { (async () => {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.from("erp_purchase_orders").select("id,po_number,total_amount,vendor_id,status").eq("status", "open").order("created_at", { ascending: false }),
      supabase.from("erp_goods_receipts").select("gr_number,total_amount,receipt_date").order("created_at", { ascending: false }).limit(10),
    ]);
    setPos((p ?? []) as PO[]); setRecent((r ?? []) as typeof recent);
    await checkGrir();
  })(); }, []);

  async function submit() {
    if (!po_id || parseFloat(amount) <= 0) return toast.error(ar ? "اختر PO وأدخل المبلغ" : "Select PO & enter amount");
    setBusy(true); setFormError(null);
    try {
      const r = await post({ data: { po_id, receipt_date, amount: parseFloat(amount) } });
      toast.success(`${ar ? "تم استلام البضاعة" : "GR posted"} ${r.gr_number}`); setAmount("0");
      const { data: rr } = await supabase.from("erp_goods_receipts").select("gr_number,total_amount,receipt_date").order("created_at", { ascending: false }).limit(10);
      setRecent((rr ?? []) as typeof recent);
    } catch (e) { const m = (e as Error).message; setFormError(m); toast.error(m); } finally { setBusy(false); }
  }
  const grirMsg = missingAccountMessage(ERP_CONTROL.GRIR);

  if (pos.length === 0) return (
    <>
      <SapObjectHeader tcode="MIGO" title={ar ? "استلام البضاعة" : "Goods Receipt"} backTo="/erp-sap" ar={ar} />
      <div className="max-w-3xl mx-auto px-4 py-6">
        <SapStatusStrip tone="warning">
          {ar ? "لا توجد أوامر شراء مفتوحة. أنشئ أمر شراء في ME21N أولاً." : "No open POs. Create one in ME21N first."}
          <Link to="/erp-sap/me21n" className="ms-2 text-[#0a6ed1] underline">ME21N</Link>
        </SapStatusStrip>
      </div>
    </>
  );

  return (
    <>
      <SapObjectHeader
        tcode="MIGO"
        title={ar ? "استلام البضاعة" : "Goods Receipt"}
        subtitle={ar ? "مدين المخزون (1200)، دائن الحساب الوسيط GR/IR (2015) وليس حساب الموردين" : "Dr Inventory (1200), Cr GR/IR clearing (2015), not the supplier account"}
        backTo="/erp-sap"
        ar={ar}
        actions={<SapBtn variant="emphasized" aria-label={ar ? "ترحيل استلام البضاعة" : "Post goods receipt"} disabled={busy || !hasGrir} onClick={submit}><Save className="h-4 w-4" aria-hidden="true" /><span>{busy ? (ar ? "جارٍ الترحيل…" : "Posting…") : (ar ? "ترحيل" : "Post")}</span></SapBtn>}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        {!hasGrir && (
          <SapStatusStrip tone="error">
            <div role="alert">{ar ? grirMsg.ar : grirMsg.en}</div>
            <SapBtn className="mt-2" disabled={busy} onClick={addMissingAccounts}>{ar ? "إضافة الحسابات الناقصة" : "Add missing accounts"}</SapBtn>
          </SapStatusStrip>
        )}
        {formError && <SapStatusStrip tone="error"><div role="alert">{formError}</div></SapStatusStrip>}
        <SapPanel title={ar ? "بيانات الاستلام" : "Goods Movement Data"}>
          <div className="grid md:grid-cols-2 gap-x-8">
            <div className="md:col-span-2">
              <SapField label={ar ? "أمر الشراء" : "Purchase Order"} required>
                <select className={sapSelect} value={po_id} onChange={(e) => { setPo(e.target.value); const p = pos.find((x) => x.id === e.target.value); if (p) setAmount(String(p.total_amount)); }}>
                  <option value="">—</option>{pos.map((p) => <option key={p.id} value={p.id}>{p.po_number} · {Number(p.total_amount).toFixed(2)}</option>)}
                </select>
              </SapField>
            </div>
            <SapField label={ar ? "تاريخ الحركة" : "Document Date"} required>
              <input type="date" className={sapInput} value={receipt_date} onChange={(e) => setDate(e.target.value)} />
            </SapField>
            <SapField label={ar ? "المبلغ" : "Amount"} required>
              <input type="number" step="0.01" className={`${sapInput} text-end`} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </SapField>
          </div>
        </SapPanel>

        <SapPanel title={ar ? "آخر الاستلامات" : "Recent Goods Receipts"}>
          <div className="overflow-x-auto -mx-4 -my-4">
            <table className="w-full text-[13px]">
              <thead><tr className="bg-[#f5f6f7] text-[#6a6d70]"><th className="px-3 py-2 text-start font-semibold">GR#</th><th className="px-3 py-2 text-start font-semibold">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end font-semibold">{ar ? "المبلغ" : "Amount"}</th></tr></thead>
              <tbody>{recent.length === 0 ? <tr><td colSpan={3} className="px-3 py-6 text-center text-[#6a6d70]">{ar ? "لا توجد بيانات" : "No data"}</td></tr> : recent.map((r) => (
                <tr key={r.gr_number} className="border-t border-[#e5e5e5] hover:bg-[#f5faff]"><td className="px-3 py-2 font-mono text-[#0a6ed1]">{r.gr_number}</td><td className="px-3 py-2">{r.receipt_date}</td><td className="px-3 py-2 text-end tabular-nums">{Number(r.total_amount).toFixed(2)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </SapPanel>
      </div>
    </>
  );
}
