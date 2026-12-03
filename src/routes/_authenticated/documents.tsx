import { createFileRoute } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { analyzeDocument } from "@/lib/intelligence.functions";
import { toast } from "sonner";
import { FileSearch, Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/documents")({
  head: () => ({ meta: [{ title: "تحليل المستندات — BMK" }] }),
  component: DocsPage,
});

type Analysis = { id: string; doc_type: string; title: string | null; ai_summary: string | null; risk_flags: { severity: string; reason: string }[] | null; created_at: string };

function DocsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Analysis[]>([]);
  const [docType, setDocType] = useState("invoice");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const analyze = useServerFn(analyzeDocument);

  async function load() {
    const { data } = await supabase.from("document_analyses").select("id, doc_type, title, ai_summary, risk_flags, created_at").order("created_at", { ascending: false }).limit(20);
    setRows((data ?? []) as unknown as Analysis[]);
  }
  useEffect(() => { load(); }, []);

  async function submit() {
    if (text.length < 20) { toast.error(ar ? "ألصق نص المستند" : "Paste document text"); return; }
    setBusy(true);
    try {
      await analyze({ data: { docType: docType as "invoice", title: title || undefined, sourceText: text } });
      toast.success(ar ? "تم التحليل" : "Analyzed");
      setText(""); setTitle("");
      load();
    } catch (e) { toastAiError(e, lang, () => submit()); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <FileSearch className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "محرك تحليل المستندات" : "Document Intelligence"}</h1>
      </div>

      <div className="rounded-xl border border-border/40 bg-card/40 p-4 mb-6 space-y-3">
        <div className="grid sm:grid-cols-3 gap-3">
          <select value={docType} onChange={(e) => setDocType(e.target.value)} className="rounded bg-card border border-border/40 px-3 py-2 text-cream text-sm">
            <option value="invoice">Invoice</option>
            <option value="contract">Contract</option>
            <option value="policy">Policy</option>
            <option value="receipt">Receipt</option>
            <option value="po">Purchase Order</option>
            <option value="other">Other</option>
          </select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={ar ? "العنوان (اختياري)" : "Title (optional)"} className="sm:col-span-2 rounded bg-card border border-border/40 px-3 py-2 text-cream text-sm" />
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} placeholder={ar ? "ألصق نص المستند هنا..." : "Paste document text here..."} className="w-full rounded bg-card border border-border/40 px-3 py-2 text-cream text-sm font-mono" />
        <button disabled={busy} onClick={submit} className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {ar ? "تحليل بالذكاء الاصطناعي" : "Analyze with AI"}
        </button>
      </div>

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
            <div className="flex justify-between items-start mb-1">
              <div className="text-cream font-semibold">{r.title ?? r.doc_type}</div>
              <span className="rounded bg-card/60 px-2 py-0.5 text-xs text-cream/70">{r.doc_type}</span>
            </div>
            {r.ai_summary && <p className="text-sm text-cream/80 mt-1">{r.ai_summary}</p>}
            {r.risk_flags && r.risk_flags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.risk_flags.map((f, i) => (
                  <span key={i} className={`text-xs rounded px-2 py-0.5 ${f.severity === "high" ? "bg-red-500/20 text-red-300" : f.severity === "medium" ? "bg-amber-500/20 text-amber-300" : "bg-cream/10 text-cream/70"}`}>
                    {f.severity}: {f.reason}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {rows.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا تحليلات بعد" : "No analyses yet"}</p>}
      </div>
    </div>
  );
}
