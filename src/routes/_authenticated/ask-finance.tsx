import { createFileRoute } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { naturalLanguageQuery } from "@/lib/forecasting.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { MessageSquare, Loader2, Send } from "lucide-react";

export const Route = createFileRoute("/_authenticated/ask-finance")({
  head: () => ({ meta: [{ title: "اسأل المحاسب — BMK" }] }),
  component: AskFinancePage,
});

function AskFinancePage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const askFn = useServerFn(naturalLanguageQuery);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    const question = q;
    setQ("");
    try {
      const { answer } = await askFn({ data: { question } });
      setHistory((h) => [...h, { q: question, a: answer }]);
    } catch (e: any) {
      toastAiError(e, lang);
    } finally { setLoading(false); }
  }

  const examples = ar
    ? ["ما هو إجمالي الإيرادات؟", "كم تبلغ النقدية المتاحة؟", "ما النسبة بين الأصول والخصوم؟", "ما أكبر بند مصاريف لدي؟"]
    : ["What is total revenue?", "How much cash is available?", "What is the asset-to-liability ratio?", "What is my largest expense category?"];

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "اسأل المحاسب بلغتك الطبيعية" : "Ask Your Books (Natural Language)"}</h1>
      </div>

      {history.length === 0 && (
        <div className="mb-4 rounded-xl border border-border/40 p-4 bg-card/40">
          <div className="text-cream/70 text-sm mb-2">{ar ? "أمثلة:" : "Examples:"}</div>
          <div className="flex flex-wrap gap-2">
            {examples.map((ex) => (
              <button key={ex} onClick={() => setQ(ex)} className="text-xs px-2 py-1 rounded bg-background border border-border/60 text-cream/80 hover:text-gold">{ex}</button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4 mb-4">
        {history.map((h, i) => (
          <div key={i} className="space-y-2">
            <div className="rounded-lg bg-gold/10 border border-gold/30 p-3 text-cream"><b className="text-gold">Q:</b> {h.q}</div>
            <div className="rounded-lg bg-card/60 border border-border/40 p-3 text-cream whitespace-pre-wrap">{h.a}</div>
          </div>
        ))}
      </div>

      <form onSubmit={send} className="flex gap-2 sticky bottom-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? "اكتب سؤالك المالي..." : "Ask a financial question..."} className="flex-1 rounded bg-background border border-border/60 px-3 py-2 text-sm text-cream" />
        <button disabled={loading} className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}
