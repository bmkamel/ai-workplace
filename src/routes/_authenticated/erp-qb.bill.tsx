import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { postQbBill } from "@/lib/erp-multi.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/erp-qb/bill")({
  component: QbBillPage,
});

type Account = { id: string; code: string; name_en: string; name_ar: string; type: string };

function QbBillPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const post = useServerFn(postQbBill);
  const [type, setType] = useState<"bill" | "invoice">("bill");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [party, setParty] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [acct, setAcct] = useState("");
  const [amount, setAmount] = useState("0");
  const [tax, setTax] = useState("0");
  const [memo, setMemo] = useState("");
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<Array<{ id: string; doc_number: string; party_name: string; amount: number; txn_date: string; type: string }>>([]);

  useEffect(() => { (async () => {
    const types = (type === "bill" ? ["expense", "asset"] : ["revenue"]) as Array<"asset" | "equity" | "expense" | "liability" | "revenue">;
    const [{ data: a }, { data: r }] = await Promise.all([
      supabase.from("erp_accounts").select("id,code,name_en,name_ar,type").in("type", types).order("code"),
      supabase.from("erp_qb_invoices").select("id,doc_number,party_name,amount,txn_date,type").order("created_at", { ascending: false }).limit(10),
    ]);
    setAccounts((a ?? []) as Account[]); setRecent((r ?? []) as typeof recent);
  })(); }, [type]);

  async function submit() {
    if (!party || !acct) return toast.error(ar ? "بيانات ناقصة" : "Missing fields");
    setBusy(true);
    try {
      const r = await post({ data: {
        type, party_name: party, txn_date: date, expense_account_id: acct,
        amount: parseFloat(amount), tax: parseFloat(tax) || 0, memo: memo || undefined,
      } });
      toast.success(`${ar ? "تم الترحيل" : "Saved"} ${r.doc_number}`);
      setParty(""); setAmount("0"); setTax("0"); setMemo("");
      const { data: rr } = await supabase.from("erp_qb_invoices").select("id,doc_number,party_name,amount,txn_date,type").order("created_at", { ascending: false }).limit(10);
      setRecent((rr ?? []) as typeof recent);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/erp-qb" className="text-cream/60 text-sm hover:text-emerald-400">← {ar ? "رجوع" : "Back"}</Link>
      <div className="mb-4 mt-2">
        <span className="text-[10px] font-mono text-cream/40">+ NEW › {type === "bill" ? "BILL" : "INVOICE"}</span>
        <h1 className="font-display text-2xl text-cream">QuickBooks — {type === "bill" ? (ar ? "إدخال فاتورة مورد" : "Enter a Bill") : (ar ? "إنشاء فاتورة بيع" : "Create an Invoice")}</h1>
      </div>
      <div className="flex gap-2 mb-3">
        <button onClick={() => setType("bill")} className={`rounded px-3 py-1.5 text-sm ${type === "bill" ? "bg-emerald-500 text-navy-deep" : "border border-border/40 text-cream/70"}`}>Bill</button>
        <button onClick={() => setType("invoice")} className={`rounded px-3 py-1.5 text-sm ${type === "invoice" ? "bg-emerald-500 text-navy-deep" : "border border-border/40 text-cream/70"}`}>Invoice</button>
      </div>

      <div className="rounded-xl border border-emerald-500/30 bg-card/40 p-5 grid sm:grid-cols-2 gap-3">
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">{type === "bill" ? (ar ? "اسم المورد" : "Vendor") : (ar ? "العميل" : "Customer")}</span>
          <input value={party} onChange={(e) => setParty(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "التاريخ" : "Date"}</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{type === "bill" ? (ar ? "حساب المصروف" : "Category / Expense") : (ar ? "حساب الإيراد" : "Income Account")}</span>
          <select value={acct} onChange={(e) => setAcct(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">—</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}
          </select></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "المبلغ" : "Amount"}</span>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{ar ? "الضريبة" : "Tax"}</span>
          <input type="number" min="0" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-end" /></label>
        <label className="text-sm sm:col-span-2"><span className="text-cream/70 block mb-1">Memo</span>
          <input value={memo} onChange={(e) => setMemo(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
      </div>
      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-cream/70">Total: <span className="text-emerald-400 font-semibold">{(parseFloat(amount || "0") + parseFloat(tax || "0")).toFixed(2)}</span></div>
        <button disabled={busy} onClick={() => void submit()} className="rounded bg-emerald-500 px-6 py-2 text-navy-deep font-semibold disabled:opacity-50">{busy ? (ar ? "جارٍ الترحيل…" : "Posting…") : "Save & Close"}</button>
      </div>

      <h2 className="font-display text-lg text-cream mt-8 mb-2">{ar ? "الأخيرة" : "Recent"}</h2>
      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">Doc#</th><th className="px-3 py-2 text-start">Type</th><th className="px-3 py-2 text-start">{ar ? "الطرف" : "Party"}</th><th className="px-3 py-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="px-3 py-2 text-end">{ar ? "المبلغ" : "Amount"}</th></tr></thead>
          <tbody>{recent.length === 0 ? <tr><td colSpan={5} className="px-3 py-4 text-center text-cream/50">—</td></tr> : recent.map((r) => (
            <tr key={r.id} className="border-t border-border/30"><td className="px-3 py-2 font-mono text-emerald-400">{r.doc_number}</td><td className="px-3 py-2 text-cream/60">{r.type}</td><td className="px-3 py-2 text-cream/80">{r.party_name}</td><td className="px-3 py-2 text-cream/60">{r.txn_date}</td><td className="px-3 py-2 text-end text-cream">{Number(r.amount).toFixed(2)}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
