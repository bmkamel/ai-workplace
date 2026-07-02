import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat } from "@/lib/ai-gateway.server";

const EMBED_URL = "https://ai.gateway.lovable.dev/v1/embeddings";
const CHAT_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const EMBED_MODEL = "google/gemini-embedding-001";

async function embed(text: string): Promise<number[]> {
  const apiKey = process.env.LOVABLE_API_KEY!;
  const res = await fetch(EMBED_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: EMBED_MODEL, input: text }),
  });
  if (!res.ok) throw new Error(`Embed failed: ${res.status} ${await res.text()}`);
  const json = await res.json();
  return json.data[0].embedding as number[];
}

/** Ingest a knowledge document — chunks by paragraphs, embeds each chunk. Admin-only. */
export const kbIngest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    title: z.string().min(2),
    source: z.string(),
    framework: z.enum(["IFRS", "IPSAS", "TAX_GCC", "AUDIT", "PAYROLL", "OTHER"]),
    content: z.string().min(50),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await context.supabase.rpc("am_i_admin");
    if (!isAdmin) throw new Error("Forbidden — admin only");
    void userId;

    // chunk by paragraph (~1000 chars max)
    const paras = data.content.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 30);
    const chunks: string[] = [];
    for (const p of paras) {
      if (p.length <= 1500) chunks.push(p);
      else {
        const sents = p.split(/(?<=[.!?؟])\s+/);
        let buf = "";
        for (const s of sents) {
          if ((buf + s).length > 1200) { if (buf) chunks.push(buf); buf = s; }
          else buf += (buf ? " " : "") + s;
        }
        if (buf) chunks.push(buf);
      }
    }

    let inserted = 0;
    for (let i = 0; i < chunks.length; i++) {
      const vec = await embed(chunks[i]);
      const { error } = await supabase.from("kb_documents").insert({
        title: data.title, source: data.source, framework: data.framework,
        chunk_index: i, content: chunks[i], embedding: vec as any,
        metadata: { len: chunks[i].length },
      });
      if (!error) inserted++;
    }
    return { inserted, chunks: chunks.length };
  });

/** Ask the knowledge base — RAG: retrieve top-k chunks, then ask LLM with context. */
export const kbAsk = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    question: z.string().min(3),
    framework: z.string().optional(),
    lang: z.enum(["ar", "en"]).default("en"),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const apiKey = process.env.LOVABLE_API_KEY!;
    const vec = await embed(data.question);
    const { data: matches, error } = await context.supabase
      .rpc("kb_match_documents", { query_embedding: vec as any, match_count: 5, framework_filter: data.framework ?? undefined });
    if (error) throw new Error(error.message);

    const ctx = (matches ?? []).map((m: any, i: number) =>
      `[Source ${i + 1}: ${m.title} — ${m.framework}]\n${m.content}`).join("\n\n---\n\n");

    const sys = data.lang === "ar"
      ? "أنت خبير محاسبي ومدقق محترف. أجب فقط بناءً على المصادر المرفقة. اذكر [Source N] بعد كل ادعاء. إذا لم تجد إجابة قل بصراحة."
      : "You are an expert IFRS/IPSAS accountant and auditor. Answer ONLY from the provided sources. Cite [Source N] after each claim. If sources do not cover the question, say so honestly.";

    const res = await fetch(CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: `Question: ${data.question}\n\nSources:\n${ctx || "(no matches)"}` },
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI failed: ${res.status}`);
    const json = await res.json();
    const answer = json.choices?.[0]?.message?.content ?? "";

    return {
      answer,
      sources: (matches ?? []).map((m: any) => ({
        id: m.id, title: m.title, source: m.source, framework: m.framework,
        snippet: m.content.slice(0, 220), similarity: Number(m.similarity).toFixed(3),
      })),
    };
  });

/** List ingested documents (for admin / browsing). */
export const kbList = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("kb_documents")
      .select("title,source,framework,chunk_index,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    const grouped: Record<string, { title: string; source: string; framework: string; chunks: number }> = {};
    for (const r of data ?? []) {
      const k = `${r.title}::${r.framework}`;
      if (!grouped[k]) grouped[k] = { title: r.title, source: r.source, framework: r.framework, chunks: 0 };
      grouped[k].chunks++;
    }
    return Object.values(grouped);
  });
