import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { FileBarChart2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/financial-reports")({
  head: () => ({ meta: [{ title: "التقارير المالية — BMK" }] }),
  component: ReportsPage,
});

type Line = { account_id: string; debit: number; credit: number; erp_accounts: { code: string; name: string; type: string } };

function ReportsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [lines, setLines] = useState<Line[]>([]);
  const [sales, setSales] = useState(0);
  const [cash, setCash] = useState({ in: 0, out: 0 });

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("erp_journal_lines")
        .select("account_id, debit, credit, erp_accounts(code, name_en, name_ar, type)");
      setLines(
        ((data ?? []) as any[]).map((l) => ({
          ...l,
          erp_accounts: l.erp_accounts
            ? { code: l.erp_accounts.code, type: l.erp_accounts.type, name: (ar ? l.erp_accounts.name_ar : l.erp_accounts.name_en) || l.erp_accounts.name_en }
            : null,
        })) as Line[],
      );
      const { data: s } = await supabase.from("sales_invoices").select("total");
      setSales((s ?? []).reduce((a: number, r: { total: number }) => a + Number(r.total), 0));
      const { data: tx } = await supabase.from("treasury_transactions").select("direction, amount");
      const inSum = (tx ?? []).filter((t: { direction: string }) => t.direction === "in").reduce((a: number, t: { amount: number }) => a + Number(t.amount), 0);
      const outSum = (tx ?? []).filter((t: { direction: string }) => t.direction === "out").reduce((a: number, t: { amount: number }) => a + Number(t.amount), 0);
      setCash({ in: inSum, out: outSum });
    })();
  }, []);

  const byType = (type: string) => {
    const grouped = new Map<string, { code: string; name: string; balance: number }>();
    for (const l of lines) {
      if (!l.erp_accounts || l.erp_accounts.type !== type) continue;
      const k = l.account_id;
      const sign = ["asset", "expense"].includes(type) ? 1 : -1;
      const bal = (Number(l.debit) - Number(l.credit)) * sign;
      const prev = grouped.get(k);
      if (prev) prev.balance += bal;
      else grouped.set(k, { code: l.erp_accounts.code, name: l.erp_accounts.name, balance: bal });
    }
    return [...grouped.values()].sort((a, b) => a.code.localeCompare(b.code));
  };

  const sum = (a: { balance: number }[]) => a.reduce((s, r) => s + r.balance, 0);
  const assets = byType("asset"), liab = byType("liability"), eq = byType("equity"), rev = byType("revenue"), exp = byType("expense");
  const netIncome = sum(rev) - sum(exp);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <FileBarChart2 className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "التقارير المالية IFRS" : "IFRS Financial Reports"}</h1>
      </div>
      <p className="text-sm text-cream/70 -mt-4">
        {ar
          ? "هذه القوائم مبنية مباشرة من القيود التي سجّلتها أنت داخل المحاكيات — كل قيد ترحّله يظهر هنا فورًا."
          : "These statements are built directly from the entries you posted in the simulators — every entry you post shows up here."}
      </p>
      {lines.length === 0 && (
        <div className="rounded-xl border border-gold/30 bg-gold/10 p-4 text-sm text-cream">
          {ar ? "لم تسجّل أي قيود بعد. " : "You haven't posted any entries yet. "}
          <Link to="/erp" className="text-gold underline">
            {ar ? "سجّل أول قيد في المحاكي" : "Post your first entry in the simulator"}
          </Link>
        </div>
      )}

      <Section title={ar ? "قائمة الدخل (P&L)" : "Income Statement (P&L)"}>
        <Group label={ar ? "الإيرادات" : "Revenue"} rows={rev} />
        <Group label={ar ? "المصروفات" : "Expenses"} rows={exp} />
        <Total label={ar ? "صافي الدخل" : "Net Income"} value={netIncome} highlight />
      </Section>

      <Section title={ar ? "الميزانية العمومية" : "Balance Sheet"}>
        <Group label={ar ? "الأصول" : "Assets"} rows={assets} />
        <Total label={ar ? "إجمالي الأصول" : "Total Assets"} value={sum(assets)} />
        <Group label={ar ? "الالتزامات" : "Liabilities"} rows={liab} />
        <Group label={ar ? "حقوق الملكية" : "Equity"} rows={eq} />
        <Total label={ar ? "إجمالي الالتزامات + الملكية" : "Total Liab + Equity"} value={sum(liab) + sum(eq) + netIncome} highlight />
      </Section>

      <Section title={ar ? "التدفقات النقدية" : "Cash Flow Summary"}>
        <Row label={ar ? "التدفقات الواردة" : "Cash In"} value={cash.in} />
        <Row label={ar ? "التدفقات الصادرة" : "Cash Out"} value={-cash.out} />
        <Total label={ar ? "صافي التدفق" : "Net Cash Flow"} value={cash.in - cash.out} highlight />
        <Row label={ar ? "إجمالي المبيعات" : "Total Sales (period)"} value={sales} />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/40 bg-card/40 p-6">
      <h2 className="font-display text-xl text-gold mb-4">{title}</h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function Group({ label, rows }: { label: string; rows: { code: string; name: string; balance: number }[] }) {
  return (
    <div>
      <div className="text-cream/70 text-sm font-semibold mt-3 mb-1">{label}</div>
      {rows.length === 0 && <div className="text-xs text-cream/40">—</div>}
      {rows.map((r) => (
        <div key={r.code} className="flex justify-between text-sm text-cream py-1 border-b border-border/20">
          <span>{r.code} — {r.name}</span>
          <span className="font-mono">{r.balance.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
function Row({ label, value }: { label: string; value: number }) {
  return <div className="flex justify-between text-sm text-cream py-1"><span>{label}</span><span className="font-mono">{value.toLocaleString()}</span></div>;
}
function Total({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`flex justify-between py-2 mt-2 border-t border-gold/40 ${highlight ? "text-gold font-bold" : "text-cream font-semibold"}`}>
      <span>{label}</span>
      <span className="font-mono">{value.toLocaleString()}</span>
    </div>
  );
}
