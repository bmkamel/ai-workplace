import { createFileRoute } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { kbAsk, kbList, kbIngest } from "@/lib/kb.functions";
import { trackEvent } from "@/lib/analytics.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BookOpen, Search, Sparkles, Plus } from "lucide-react";
import ReactMarkdown from "react-markdown";

export const Route = createFileRoute("/_authenticated/knowledge")({
  head: () => ({ meta: [{ title: "Knowledge Base — BMK" }] }),
  component: KnowledgePage,
});

const FRAMEWORKS = ["IFRS", "IPSAS", "TAX_GCC", "AUDIT", "PAYROLL", "OTHER"] as const;

function KnowledgePage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const ask = useServerFn(kbAsk);
  const list = useServerFn(kbList);
  const ingest = useServerFn(kbIngest);
  const track = useServerFn(trackEvent);

  const [q, setQ] = useState("");
  const [fw, setFw] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [sources, setSources] = useState<Array<{ id: string; title: string; framework: string; snippet: string; similarity: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [docs, setDocs] = useState<Array<{ title: string; framework: string; chunks: number; source: string }>>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  // Ingest form
  const [showIngest, setShowIngest] = useState(false);
  const [iTitle, setITitle] = useState("");
  const [iSource, setISource] = useState("");
  const [iFw, setIFw] = useState<typeof FRAMEWORKS[number]>("IFRS");
  const [iContent, setIContent] = useState("");
  const [iBusy, setIBusy] = useState(false);

  useEffect(() => { (async () => {
    setDocs(await list());
    const { data: u } = await supabase.auth.getUser();
    if (u.user) {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
      setIsAdmin(!!data);
    }
  })(); }, [list]);

  async function submit() {
    if (q.trim().length < 3) return;
    setBusy(true); setAnswer(""); setSources([]);
    try {
      const r = await ask({ data: { question: q, framework: fw || undefined, lang: ar ? "ar" : "en" } });
      setAnswer(r.answer); setSources(r.sources);
      track({ data: { event_type: "kb_ask", event_category: "knowledge", meta: { framework: fw, q_len: q.length } } }).catch(() => {});
    } catch (e) { toastAiError(e, lang, () => submit()); } finally { setBusy(false); }
  }

  async function submitIngest() {
    if (iTitle.length < 2 || iContent.length < 50) return toast.error(ar ? "بيانات قصيرة" : "Title/content too short");
    setIBusy(true);
    try {
      const r = await ingest({ data: { title: iTitle, source: iSource || iTitle, framework: iFw, content: iContent } });
      toast.success(`${ar ? "تم إدخال" : "Ingested"} ${r.inserted}/${r.chunks} ${ar ? "مقطع" : "chunks"}`);
      setITitle(""); setISource(""); setIContent(""); setShowIngest(false);
      setDocs(await list());
    } catch (e) { toastAiError(e, lang, () => submitIngest()); } finally { setIBusy(false); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="text-[10px] font-mono text-cream/40">RAG KNOWLEDGE BASE</span>
        <h1 className="font-display text-2xl text-cream flex items-center gap-2"><BookOpen className="text-gold h-6 w-6" /> {ar ? "قاعدة المعرفة" : "Knowledge Base"}</h1>
        <p className="text-cream/60 text-sm mt-1">{ar ? "اسأل خبير IFRS / IPSAS / الضرائب / التدقيق — إجابات مدعومة بمصادر موثقة." : "Ask the IFRS / IPSAS / Tax / Audit expert — answers grounded in cited sources."}</p>
      </div>

      <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
        <div className="grid sm:grid-cols-[1fr_180px] gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={ar ? "مثال: ما معالجة الإيجار التشغيلي وفق IFRS 16؟" : "e.g. How does IFRS 16 treat operating leases?"}
            className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" />
          <select value={fw} onChange={(e) => setFw(e.target.value)} className="rounded bg-card/40 border border-border/40 px-3 py-2 text-cream">
            <option value="">{ar ? "كل المعايير" : "All frameworks"}</option>
            {FRAMEWORKS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <button disabled={busy} onClick={() => void submit()} className="mt-3 rounded bg-gold px-5 py-2 text-navy-deep font-semibold disabled:opacity-50 inline-flex items-center gap-2">
          <Search className="h-4 w-4" /> {busy ? (ar ? "جارٍ البحث…" : "Searching…") : (ar ? "اسأل" : "Ask")}
        </button>
      </div>

      {answer && (
        <div className="mt-6 rounded-xl border border-gold/40 bg-navy-deep/40 p-5">
          <div className="flex items-center gap-2 text-gold mb-2 text-sm"><Sparkles className="h-4 w-4" /> {ar ? "الإجابة" : "Answer"}</div>
          <div className="prose prose-invert prose-sm max-w-none text-cream"><ReactMarkdown>{answer}</ReactMarkdown></div>
          {sources.length > 0 && (
            <div className="mt-4 border-t border-border/30 pt-3">
              <div className="text-xs text-cream/60 mb-2">{ar ? "المصادر" : "Sources"}</div>
              <ol className="space-y-2 text-xs">
                {sources.map((s, i) => (
                  <li key={s.id} className="rounded border border-border/40 bg-card/40 p-2">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-cream font-semibold">[{i + 1}] {s.title}</span>
                      <span className="text-cream/50 font-mono">{s.framework} · sim={s.similarity}</span>
                    </div>
                    <div className="text-cream/70 mt-1">{s.snippet}…</div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 flex justify-between items-center">
        <h2 className="font-display text-lg text-cream">{ar ? "المستندات المُفهرسة" : "Indexed documents"} <span className="text-cream/40 text-sm">({docs.length})</span></h2>
        {isAdmin && (
          <button onClick={() => setShowIngest((v) => !v)} className="text-xs rounded border border-gold/40 text-gold px-3 py-1.5 hover:bg-gold/10 inline-flex items-center gap-1">
            <Plus className="h-3.5 w-3.5" /> {ar ? "إضافة مستند" : "Ingest document"}
          </button>
        )}
      </div>

      {showIngest && isAdmin && (
        <div className="mt-3 rounded-xl border border-gold/30 bg-card/40 p-4 grid gap-2">
          <input value={iTitle} onChange={(e) => setITitle(e.target.value)} placeholder={ar ? "العنوان (IFRS 16 — Leases)" : "Title (IFRS 16 — Leases)"} className="rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-sm" />
          <div className="grid sm:grid-cols-2 gap-2">
            <input value={iSource} onChange={(e) => setISource(e.target.value)} placeholder={ar ? "المصدر / الرابط" : "Source / URL"} className="rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-sm" />
            <select value={iFw} onChange={(e) => setIFw(e.target.value as any)} className="rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-sm">
              {FRAMEWORKS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <textarea value={iContent} onChange={(e) => setIContent(e.target.value)} rows={8} placeholder={ar ? "ألصق المحتوى هنا (فقرة لكل سطر فارغ)…" : "Paste content here (paragraph per blank line)…"} className="rounded bg-card/40 border border-border/40 px-3 py-2 text-cream text-sm font-mono" />
          <button disabled={iBusy} onClick={() => void submitIngest()} className="self-start rounded bg-gold px-4 py-2 text-navy-deep font-semibold text-sm disabled:opacity-50">{iBusy ? "…" : (ar ? "حفظ + توليد embeddings" : "Save + embed")}</button>
        </div>
      )}

      <div className="mt-3 rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">{ar ? "العنوان" : "Title"}</th><th className="px-3 py-2 text-start">{ar ? "الإطار" : "Framework"}</th><th className="px-3 py-2 text-start">{ar ? "المصدر" : "Source"}</th><th className="px-3 py-2 text-end">{ar ? "مقاطع" : "Chunks"}</th></tr></thead>
          <tbody>{docs.length === 0 ? <tr><td colSpan={4} className="px-3 py-6 text-center text-cream/50">{ar ? "لا توجد مستندات بعد." : "No documents yet."}</td></tr> : docs.map((d, i) => (
            <tr key={i} className="border-t border-border/30"><td className="px-3 py-2 text-cream">{d.title}</td><td className="px-3 py-2 text-cream/70 font-mono text-xs">{d.framework}</td><td className="px-3 py-2 text-cream/60 text-xs truncate max-w-[200px]">{d.source}</td><td className="px-3 py-2 text-end text-cream/80">{d.chunks}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
