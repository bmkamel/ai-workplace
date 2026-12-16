import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { TrendingUp } from "lucide-react";
import { computeMargins, isCostOfSalesAccount } from "@/lib/financial-ratios";

export const Route = createFileRoute("/_authenticated/financial-ratios")({
  head: () => ({ meta: [{ title: "النسب المالية — BMK" }] }),
  component: FinancialRatiosPage,
});

function FinancialRatiosPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [totals, setTotals] = useState({ assets: 0, current_assets: 0, liabilities: 0, current_liabilities: 0, equity: 0, revenue: 0, expense: 0, cost_of_sales: 0, inventory: 0, receivables: 0 });

  useEffect(() => {
    (async () => {
      const { data: accounts } = await supabase.from("erp_accounts").select("id, code, type");
      const { data: lines } = await supabase.from("erp_journal_lines").select("account_id, debit, credit, erp_journal_entries!inner(status)").eq("erp_journal_entries.status", "posted");
      const totMap = new Map<string, number>();
      for (const l of lines ?? []) {
        const v = (totMap.get(l.account_id) ?? 0) + Number(l.debit) - Number(l.credit);
        totMap.set(l.account_id, v);
      }
      let assets = 0, ca = 0, liab = 0, cl = 0, eq = 0, rev = 0, exp = 0, cogs = 0, inv = 0, rec = 0;
      for (const a of accounts ?? []) {
        const bal = totMap.get(a.id) ?? 0;
        if (a.type === "asset") { assets += bal; if (a.code.startsWith("10") || a.code.startsWith("11") || a.code.startsWith("12")) ca += bal; if (a.code.startsWith("12")) inv += bal; if (a.code.startsWith("11")) rec += bal; }
        if (a.type === "liability") { liab += -bal; if (a.code.startsWith("20") || a.code.startsWith("21")) cl += -bal; }
        if (a.type === "equity") eq += -bal;
        if (a.type === "revenue") rev += -bal;
        if (a.type === "expense") { exp += bal; if (isCostOfSalesAccount(a.code)) cogs += bal; }
      }
      setTotals({ assets, current_assets: ca, liabilities: liab, current_liabilities: cl, equity: eq, revenue: rev, expense: exp, cost_of_sales: cogs, inventory: inv, receivables: rec });
    })();
  }, []);

  const safe = (a: number, b: number) => (b !== 0 ? a / b : 0);
  const { grossMarginPct, netMarginPct, netIncome } = computeMargins({ revenue: totals.revenue, costOfSales: totals.cost_of_sales, totalExpense: totals.expense });
  const ratios = [
    { code: "Current", ar: "النسبة المتداولة", value: safe(totals.current_assets, totals.current_liabilities), benchmark: "≥ 2.0", good: (v: number) => v >= 1.5 },
    { code: "Quick", ar: "النسبة السريعة", value: safe(totals.current_assets - totals.inventory, totals.current_liabilities), benchmark: "≥ 1.0", good: (v: number) => v >= 1.0 },
    { code: "Debt-to-Equity", ar: "الدين إلى حقوق الملكية", value: safe(totals.liabilities, totals.equity), benchmark: "≤ 1.5", good: (v: number) => v <= 1.5 && v >= 0 },
    { code: "ROE", ar: "العائد على حقوق الملكية", value: safe(netIncome, totals.equity) * 100, benchmark: "≥ 15%", good: (v: number) => v >= 15, suffix: "%" },
    { code: "ROA", ar: "العائد على الأصول", value: safe(netIncome, totals.assets) * 100, benchmark: "≥ 5%", good: (v: number) => v >= 5, suffix: "%" },
    { code: "Net Profit Margin", ar: "هامش صافي الربح", value: netMarginPct, benchmark: "≥ 10%", good: (v: number) => v >= 10, suffix: "%" },
    { code: "Gross Profit Margin", ar: "هامش إجمالي الربح", value: grossMarginPct, benchmark: "≥ 30%", good: (v: number) => v >= 30, suffix: "%" },
    { code: "Asset Turnover", ar: "معدل دوران الأصول", value: safe(totals.revenue, totals.assets), benchmark: "≥ 0.5", good: (v: number) => v >= 0.5 },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "النسب المالية" : "Financial Ratios"}</h1>
      </div>
      <p className="text-cream/60 text-sm mb-4">{ar ? "هامش إجمالي الربح = (الإيراد − تكلفة المبيعات 50xx) ÷ الإيراد. هامش صافي الربح = صافي الربح بعد كل المصروفات ÷ الإيراد — رقمان مختلفان." : "Gross margin = (revenue − cost of sales, accounts 50xx) ÷ revenue. Net margin = net income after ALL expenses ÷ revenue — two different numbers."}</p>

      <div className="grid sm:grid-cols-4 gap-3 mb-6 text-sm">
        {[
          { l: ar ? "الأصول" : "Assets", v: totals.assets },
          { l: ar ? "الخصوم" : "Liabilities", v: totals.liabilities },
          { l: ar ? "حقوق الملكية" : "Equity", v: totals.equity },
          { l: ar ? "صافي الربح" : "Net Income", v: netIncome },
        ].map((k) => (
          <div key={k.l} className="rounded-lg border border-border/40 p-3 bg-card/40">
            <div className="text-cream/60 text-xs">{k.l}</div>
            <div className="text-cream font-bold text-lg">{k.v.toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {ratios.map((r) => {
          const ok = r.good(r.value);
          return (
            <div key={r.code} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="text-cream font-semibold">{ar ? r.ar : r.code}</div>
                  <div className="text-cream/50 text-xs">Benchmark: {r.benchmark}</div>
                </div>
                <div className={`text-xl font-bold ${ok ? "text-emerald-400" : "text-orange-400"}`}>
                  {r.value.toFixed(2)}{r.suffix ?? ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
