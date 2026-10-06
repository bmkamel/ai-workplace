import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Coins, Plus } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { listExchangeRates } from "@/lib/exchange-rates.functions";

export const Route = createFileRoute("/_authenticated/currencies")({
  head: () => ({ meta: [{ title: "العملات وأسعار الصرف — BMK" }] }),
  component: CurrenciesPage,
});

type Currency = { code: string; name_en: string; name_ar: string; symbol: string | null };
type Rate = { id: string; base_currency: string; quote_currency: string; rate: number; rate_date: string };

function CurrenciesPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [form, setForm] = useState({ base: "USD", quote: "SAR", rate: "" });

  const fetchRates = useServerFn(listExchangeRates);
  async function load() {
    const [{ data: c }, r] = await Promise.all([
      supabase.from("currencies").select("*").order("code"),
      fetchRates().catch(() => []),
    ]);
    setCurrencies((c ?? []) as Currency[]);
    setRates((r ?? []) as Rate[]);
  }
  useEffect(() => { load(); }, []);

  async function addRate(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("exchange_rates").insert({
      base_currency: form.base, quote_currency: form.quote,
      rate: Number(form.rate), rate_date: new Date().toISOString().slice(0, 10),
    });
    if (error) return toast.error(error.message);
    setForm({ ...form, rate: "" });
    load();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Coins className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "العملات وأسعار الصرف" : "Currencies & FX Rates"}</h1>
      </div>

      <section className="mb-8">
        <h2 className="text-cream font-semibold mb-3">{ar ? "العملات المدعومة" : "Supported Currencies"}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {currencies.map((c) => (
            <div key={c.code} className="rounded-lg border border-border/40 p-3 bg-card/40">
              <div className="text-gold font-bold">{c.code} {c.symbol}</div>
              <div className="text-cream/70 text-xs">{ar ? c.name_ar : c.name_en}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-cream font-semibold mb-3">{ar ? "إضافة سعر صرف" : "Add Exchange Rate"}</h2>
        <form onSubmit={addRate} className="grid sm:grid-cols-4 gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
          <select value={form.base} onChange={(e) => setForm({ ...form, base: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
            {currencies.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
          </select>
          <select value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
            {currencies.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
          </select>
          <input required type="number" step="0.0001" placeholder={ar ? "السعر" : "Rate"} value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة" : "Add"}</button>
        </form>

        <div className="rounded-xl border border-border/40 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-card/60 text-cream/70">
              <tr><th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th><th className="p-2">Base</th><th className="p-2">Quote</th><th className="p-2 text-end">{ar ? "السعر" : "Rate"}</th></tr>
            </thead>
            <tbody>
              {rates.map((r) => (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2">{r.rate_date}</td>
                  <td className="p-2 text-center">{r.base_currency}</td>
                  <td className="p-2 text-center">{r.quote_currency}</td>
                  <td className="p-2 text-end">{Number(r.rate).toFixed(4)}</td>
                </tr>
              ))}
              {rates.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-cream/50">{ar ? "لا أسعار" : "No rates"}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
