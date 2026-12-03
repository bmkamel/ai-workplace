import { createFileRoute, useRouter } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { predictCashFlow } from "@/lib/forecasting.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { TrendingUp, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/cash-flow-forecast")({
  head: () => ({ meta: [{ title: "تنبؤ التدفقات النقدية — BMK" }] }),
  component: ForecastPage,
});

function ForecastPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  void router;
  const predictFn = useServerFn(predictCashFlow);
  const [months, setMonths] = useState(6);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ history: { month: string; value: number }[]; forecast: { month: string; projected_cash: number; confidence: string }[]; insights: string[]; risks: string[] } | null>(null);

  async function run() {
    setLoading(true);
    try {
      const r = await predictFn({ data: { months } });
      setResult(r);
    } catch (e: any) {
      toastAiError(e, lang, () => run());
    } finally { setLoading(false); }
  }

  const all = result ? [...result.history.map((h) => ({ month: h.month, value: h.value, kind: "history" as const })), ...result.forecast.map((f) => ({ month: f.month, value: f.projected_cash, kind: "forecast" as const }))] : [];
  const max = all.length ? Math.max(...all.map((a) => Math.abs(a.value))) : 1;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "تنبؤ التدفقات النقدية (AI)" : "Cash Flow Forecast (AI)"}</h1>
      </div>

      <div className="flex gap-2 mb-6">
        <input type="number" min={1} max={12} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-24 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button onClick={run} disabled={loading} className="inline-flex items-center gap-2 rounded bg-gold px-4 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {ar ? "احسب التنبؤ" : "Run Forecast"}
        </button>
      </div>

      {result && (
        <>
          <div className="rounded-xl border border-border/40 p-4 bg-card/40 mb-4">
            <h3 className="text-cream font-semibold mb-3">{ar ? "السلسلة الزمنية" : "Timeline"}</h3>
            <div className="space-y-1.5">
              {all.map((a) => (
                <div key={a.month} className="flex items-center gap-2 text-xs">
                  <span className="w-20 text-cream/60">{a.month}</span>
                  <div className="flex-1 h-4 bg-background rounded overflow-hidden">
                    <div className={a.kind === "history" ? "bg-emerald-500" : "bg-gold"} style={{ width: `${(Math.abs(a.value) / max) * 100}%`, height: "100%" }} />
                  </div>
                  <span className="w-24 text-end text-cream">{a.value.toLocaleString()}</span>
                  <span className="w-16 text-end text-cream/50">{a.kind === "history" ? (ar ? "فعلي" : "Actual") : (ar ? "متوقع" : "Forecast")}</span>
                </div>
              ))}
            </div>
          </div>

          {result.insights.length > 0 && (
            <div className="rounded-xl border border-emerald-500/40 p-4 bg-emerald-500/5 mb-4">
              <h3 className="text-emerald-300 font-semibold mb-2">{ar ? "رؤى" : "Insights"}</h3>
              <ul className="space-y-1 text-cream/90 text-sm list-disc list-inside">
                {result.insights.map((i, idx) => <li key={idx}>{i}</li>)}
              </ul>
            </div>
          )}

          {result.risks.length > 0 && (
            <div className="rounded-xl border border-orange-500/40 p-4 bg-orange-500/5">
              <h3 className="text-orange-300 font-semibold mb-2">{ar ? "مخاطر" : "Risks"}</h3>
              <ul className="space-y-1 text-cream/90 text-sm list-disc list-inside">
                {result.risks.map((r, idx) => <li key={idx}>{r}</li>)}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
