/**
 * BMK AI Gateway — unified server-side abstraction over multiple AI providers.
 * All AI calls in BMK must go through `aiChat()` from here, never directly to a provider.
 *
 * Provider routing:
 *  - Default: 'lovable' (no key needed beyond LOVABLE_API_KEY env)
 *  - Future providers (openai, anthropic, gemini, groq, openrouter, deepseek, ollama)
 *    are registered in `public.ai_providers` and read API keys from env:
 *      OPENAI_API_KEY, ANTHROPIC_API_KEY, GEMINI_API_KEY, GROQ_API_KEY,
 *      OPENROUTER_API_KEY, DEEPSEEK_API_KEY  (Ollama is keyless / local)
 */

export type AIMessage = { role: "system" | "user" | "assistant"; content: string };

export interface AIChatOptions {
  provider?: string;           // ai_providers.code
  model?: string;              // override default model
  messages: AIMessage[];
  jsonMode?: boolean;
  temperature?: number;
}

export interface AIChatResult {
  content: string;
  provider: string;
  model: string;
}

const PROVIDER_DEFAULTS: Record<string, { url: string; model: string; envKey?: string; authPrefix?: string }> = {
  lovable: { url: "https://ai.gateway.lovable.dev/v1/chat/completions", model: "google/gemini-3-flash-preview", envKey: "LOVABLE_API_KEY", authPrefix: "Bearer" },
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini", envKey: "OPENAI_API_KEY", authPrefix: "Bearer" },
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.3-70b-versatile", envKey: "GROQ_API_KEY", authPrefix: "Bearer" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: "meta-llama/llama-3.1-70b-instruct", envKey: "OPENROUTER_API_KEY", authPrefix: "Bearer" },
  deepseek: { url: "https://api.deepseek.com/v1/chat/completions", model: "deepseek-chat", envKey: "DEEPSEEK_API_KEY", authPrefix: "Bearer" },
  ollama: { url: "http://localhost:11434/v1/chat/completions", model: "llama3", authPrefix: "Bearer" },
};

export async function aiChat(opts: AIChatOptions): Promise<AIChatResult> {
  const providerCode = opts.provider ?? "lovable";
  const cfg = PROVIDER_DEFAULTS[providerCode];
  if (!cfg) throw new Error(`Unknown AI provider: ${providerCode}`);
  const apiKey = cfg.envKey ? process.env[cfg.envKey] : undefined;
  if (cfg.envKey && !apiKey) throw new Error(`Missing env var ${cfg.envKey} for provider ${providerCode}`);

  const model = opts.model ?? cfg.model;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `${cfg.authPrefix ?? "Bearer"} ${apiKey}`;

  const body: Record<string, unknown> = {
    model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.7,
  };
  if (opts.jsonMode) body.response_format = { type: "json_object" };

  const res = await fetch(cfg.url, { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) {
    if (res.status === 429) throw new Error("AI gateway rate-limited (429)");
    if (res.status === 402) throw new Error("AI gateway payment required (402)");
    throw new Error(`AI gateway error ${res.status}: ${await res.text().catch(() => "")}`);
  }
  const payload = await res.json();
  const content: string = payload?.choices?.[0]?.message?.content ?? "";
  return { content, provider: providerCode, model };
}

/** Convenience: JSON-mode call that parses safely. */
export async function aiJSON<T = unknown>(opts: AIChatOptions): Promise<{ data: T | null; raw: string; result: AIChatResult }> {
  const result = await aiChat({ ...opts, jsonMode: true });
  let data: T | null = null;
  try { data = JSON.parse(result.content) as T; } catch { /* leave null */ }
  return { data, raw: result.content, result };
}
