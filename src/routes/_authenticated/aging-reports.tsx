import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/aging-reports")({
  head: () => ({ meta: [{ title: "تقارير الأعمار — BMK" }] }),
  component: AgingReportsPage,
});

type Bucket = { label: string; ar: string; amount: number; count: number };

function bucketize(items: { amount: number; date: string }[]): Bucket[] {
  const now = Date.now();
  const buckets = [
    { label: "Current (0-30)", ar: "حالي (0-30)", amount: 0, count: 0 },
    { label: "31-60 days", ar: "31-60 يوم", amount: 0, count: 0 },
    { label: "61-90 days", ar: "61-90 يوم", amount: 0, count: 0 },
    { label: "Over 90 days", ar: "أكثر من 90 يوم", amount: 0, count: 0 },
  ];
  for (const it of items) {
    const days = Math.floor((now - new Date(it.date).getTime()) / 86400000);
    const idx = days <= 30 ? 0 : days <= 60 ? 1 : days <= 90 ? 2 : 3;
    buckets[idx].amount += Number(it.amount);
    buckets[idx].count += 1;
  }
  return buckets;
}

function AgingReportsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [ar_buckets, setAR] = useState<Bucket[]>([]);
  const [ap_buckets, setAP] = useState<Bucket[]>([]);

  useEffect(() => {
    (async () => {
      const [{ data: sales }, { data: procs }] = await Promise.all([
        supabase.from("sales_invoices").select("total_amount, invoice_date, status").neq("status", "paid"),
        supabase.from("procurement_requests").select("total_amount, request_date, status").neq("status", "paid"),
      ]);
      setAR(bucketize((sales ?? []).map((s: any) => ({ amount: s.total_amount ?? 0, date: s.invoice_date }))));
      setAP(bucketize((procs ?? []).map((p: any) => ({ amount: p.total_amount ?? 0, date: p.request_date }))));
    })();
  }, []);

  const Card = ({ title, data, color }: { title: string; data: Bucket[]; color: string }) => {
    const total = data.reduce((s, b) => s + b.amount, 0);
    return (
      <div className="rounded-xl border border-border/40 p-4 bg-card/40">
        <h3 className="text-cream font-semibold mb-3">{title}</h3>
        <div className="text-2xl text-gold font-bold mb-3">{total.toLocaleString()}</div>
        <div className="space-y-2">
          {data.map((b) => {
            const pct = total ? (b.amount / total) * 100 : 0;
            return (
              <div key={b.label}>
                <div className="flex justify-between text-xs text-cream/80 mb-1">
                  <span>{ar ? b.ar : b.label} ({b.count})</span>
                  <span>{b.amount.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-background rounded overflow-hidden">
                  <div className={color} style={{ width: `${pct}%`, height: "100%" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "تقارير أعمار الذمم" : "Aging Reports"}</h1>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Card title={ar ? "الذمم المدينة (AR)" : "Accounts Receivable"} data={ar_buckets} color="bg-emerald-500" />
        <Card title={ar ? "الذمم الدائنة (AP)" : "Accounts Payable"} data={ap_buckets} color="bg-orange-500" />
      </div>
    </div>
  );
}
