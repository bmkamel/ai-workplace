import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Banknote, Plus, ArrowDownLeft, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/treasury")({
  head: () => ({ meta: [{ title: "محرك الخزينة — BMK" }] }),
  component: TreasuryPage,
});

type Acc = { id: string; name: string; bank: string | null; currency: string; balance: number; opening_balance: number };
type Tx = { id: string; tx_date: string; direction: string; amount: number; description: string | null };

function TreasuryPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [accs, setAccs] = useState<Acc[]>([]);
  const [active, setActive] = useState<Acc | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [newAcc, setNewAcc] = useState({ name: "", bank: "", currency: "USD", opening_balance: "0" });
  const [tx, setTx] = useState({ direction: "in", amount: "", description: "" });

  async function loadAccs() {
    const { data } = await supabase.from("treasury_accounts").select("*").order("created_at", { ascending: false });
    setAccs((data ?? []) as Acc[]);
  }
  async function loadTxs(accId: string) {
    const { data } = await supabase.from("treasury_transactions").select("*").eq("account_id", accId).order("tx_date", { ascending: false });
    setTxs((data ?? []) as Tx[]);
  }
  useEffect(() => { loadAccs(); }, []);
  useEffect(() => { if (active) loadTxs(active.id); else setTxs([]); }, [active]);

  async function createAcc(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const ob = Number(newAcc.opening_balance) || 0;
    const { error } = await supabase.from("treasury_accounts").insert({
      user_id: u.user.id, name: newAcc.name, bank: newAcc.bank || null,
      currency: newAcc.currency, opening_balance: ob, balance: ob,
    });
    if (error) return toast.error(error.message);
    setNewAcc({ name: "", bank: "", currency: "USD", opening_balance: "0" });
    loadAccs();
  }

  async function postTx(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const amt = Number(tx.amount) || 0;
    if (amt <= 0) return toast.error(ar ? "مبلغ غير صالح" : "Invalid amount");
    const { error } = await supabase.from("treasury_transactions").insert({
      account_id: active.id, user_id: u.user.id,
      direction: tx.direction, amount: amt, description: tx.description || null,
    });
    if (error) return toast.error(error.message);
    const delta = tx.direction === "in" ? amt : -amt;
    await supabase.from("treasury_accounts").update({ balance: Number(active.balance) + delta }).eq("id", active.id);
    setTx({ direction: "in", amount: "", description: "" });
    await loadAccs();
    await loadTxs(active.id);
    setActive((a) => a ? { ...a, balance: Number(a.balance) + delta } : a);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Banknote className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محرك الخزينة" : "Treasury Engine"}</h1>
      </div>

      <form onSubmit={createAcc} className="grid sm:grid-cols-5 gap-2 mb-6 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "اسم الحساب" : "Account name"} value={newAcc.name}
          onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "البنك" : "Bank"} value={newAcc.bank}
          onChange={(e) => setNewAcc({ ...newAcc, bank: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder="USD" value={newAcc.currency}
          onChange={(e) => setNewAcc({ ...newAcc, currency: e.target.value.toUpperCase() })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="number" step="0.01" placeholder={ar ? "رصيد افتتاحي" : "Opening balance"} value={newAcc.opening_balance}
          onChange={(e) => setNewAcc({ ...newAcc, opening_balance: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
          <Plus className="h-4 w-4" /> {ar ? "حساب" : "Account"}
        </button>
      </form>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-cream/70 mb-2">{ar ? "الحسابات" : "Accounts"}</h2>
          {accs.map((a) => (
            <button key={a.id} onClick={() => setActive(a)}
              className={`w-full text-start rounded-lg border p-3 transition ${active?.id === a.id ? "border-gold bg-gold/10" : "border-border/40 bg-card/40 hover:border-gold/40"}`}>
              <div className="text-cream font-semibold">{a.name}</div>
              <div className="text-xs text-cream/60">{a.bank} • {a.currency}</div>
              <div className="text-gold font-display text-lg mt-1">{Number(a.balance).toLocaleString()}</div>
            </button>
          ))}
          {accs.length === 0 && <p className="text-sm text-cream/50">{ar ? "لا حسابات" : "No accounts"}</p>}
        </div>

        <div className="lg:col-span-2">
          {!active && <div className="rounded-xl border border-border/40 p-8 text-center text-cream/60">{ar ? "اختر حساباً" : "Select an account"}</div>}
          {active && (
            <div className="space-y-4">
              <form onSubmit={postTx} className="grid grid-cols-2 md:grid-cols-5 gap-2 rounded-xl border border-border/40 bg-card/40 p-3">
                <select value={tx.direction} onChange={(e) => setTx({ ...tx, direction: e.target.value })}
                  className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
                  <option value="in">{ar ? "وارد" : "Inflow"}</option>
                  <option value="out">{ar ? "صادر" : "Outflow"}</option>
                </select>
                <input required type="number" step="0.01" placeholder={ar ? "المبلغ" : "Amount"} value={tx.amount}
                  onChange={(e) => setTx({ ...tx, amount: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input placeholder={ar ? "وصف" : "Description"} value={tx.description}
                  onChange={(e) => setTx({ ...tx, description: e.target.value })} className="col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <button className="rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{ar ? "تسجيل" : "Post"}</button>
              </form>
              <div className="rounded-xl border border-border/40 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-card/60 text-cream/70">
                    <tr>
                      <th className="text-start p-2">{ar ? "التاريخ" : "Date"}</th>
                      <th className="text-start p-2">{ar ? "النوع" : "Type"}</th>
                      <th className="text-start p-2">{ar ? "الوصف" : "Description"}</th>
                      <th className="text-end p-2">{ar ? "المبلغ" : "Amount"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {txs.map((t) => (
                      <tr key={t.id} className="border-t border-border/30 text-cream">
                        <td className="p-2">{t.tx_date}</td>
                        <td className="p-2">{t.direction === "in" ? <span className="inline-flex items-center gap-1 text-emerald-400"><ArrowDownLeft className="h-3 w-3" />{ar ? "وارد" : "In"}</span> : <span className="inline-flex items-center gap-1 text-red-400"><ArrowUpRight className="h-3 w-3" />{ar ? "صادر" : "Out"}</span>}</td>
                        <td className="p-2 text-cream/80">{t.description}</td>
                        <td className={`p-2 text-end font-semibold ${t.direction === "in" ? "text-emerald-400" : "text-red-400"}`}>{Number(t.amount).toLocaleString()}</td>
                      </tr>
                    ))}
                    {txs.length === 0 && <tr><td colSpan={4} className="p-4 text-center text-cream/50">{ar ? "لا حركات" : "No transactions"}</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
