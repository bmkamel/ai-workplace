/**
 * BMK AI Gateway — unified server-side service layer for all AI calls.
 *
 * Responsibilities:
 *  - Single point of provider routing (lovable/openai/groq/openrouter/deepseek/ollama)
 *  - Typed errors (AIGatewayError) for 429 / 402 / missing-key / upstream / network
 *  - Bounded retry with exponential backoff for transient failures (429, 5xx)
 *  - Reusable experience presets (system prompt + temperature + jsonMode defaults)
 *  - Bilingual user-facing error messages (Arabic / English)
 *
 * All AI calls in BMK must go through `aiChat()` / `aiJSON()` / `aiRun()`,
 * never directly to a provider.
 */

export type AIMessage = { role: "system" | "user" | "assistant"; content: string };

export type AIErrorCode =
  | "rate_limited"        // 429
  | "payment_required"    // 402
  | "missing_key"         // env var absent
  | "unknown_provider"
  | "upstream_error"      // 4xx other than above
  | "server_error"        // 5xx
  | "network_error";      // fetch threw

export class AIGatewayError extends Error {
  readonly code: AIErrorCode;
  readonly status?: number;
  readonly provider: string;
  readonly retryable: boolean;
  constructor(opts: { code: AIErrorCode; message: string; provider: string; status?: number; retryable?: boolean }) {
    super(opts.message);
    this.name = "AIGatewayError";
    this.code = opts.code;
    this.status = opts.status;
    this.provider = opts.provider;
    this.retryable = opts.retryable ?? false;
  }
}

/** Convert any error from aiChat into a short bilingual message safe to show in UI. */
export function aiErrorMessage(err: unknown, lang: "ar" | "en" = "ar"): string {
  if (err instanceof AIGatewayError) {
    const ar: Record<AIErrorCode, string> = {
      rate_limited: "تم تجاوز حد الطلبات. حاول بعد قليل.",
      payment_required: "نفدت رصيد الذكاء الاصطناعي. يرجى التواصل مع المسؤول.",
      missing_key: "إعداد الذكاء الاصطناعي غير مكتمل على الخادم.",
      unknown_provider: "مزوّد ذكاء اصطناعي غير معروف.",
      upstream_error: "تعذّر تنفيذ طلب الذكاء الاصطناعي. حاول مرة أخرى.",
      server_error: "خلل مؤقت في خدمة الذكاء الاصطناعي. حاول لاحقاً.",
      network_error: "تعذّر الاتصال بخدمة الذكاء الاصطناعي.",
    };
    const en: Record<AIErrorCode, string> = {
      rate_limited: "AI rate limit reached. Try again shortly.",
      payment_required: "AI credits exhausted. Please contact your admin.",
      missing_key: "AI is not configured on the server.",
      unknown_provider: "Unknown AI provider.",
      upstream_error: "AI request failed. Please retry.",
      server_error: "Temporary AI service issue. Try again later.",
      network_error: "Could not reach the AI service.",
    };
    return (lang === "ar" ? ar : en)[err.code];
  }
  return lang === "ar" ? "حدث خطأ غير متوقع في الذكاء الاصطناعي." : "Unexpected AI error.";
}

export interface AIChatOptions {
  provider?: string;
  model?: string;
  messages: AIMessage[];
  jsonMode?: boolean;
  temperature?: number;
  /** Max retries on 429/5xx (default 2 → up to 3 attempts). */
  maxRetries?: number;
  /** Logging context (written to public.ai_gateway_logs). */
  userId?: string;
  agentCode?: string;
  operation?: string;
  metadata?: Record<string, unknown>;
  /** Admin-configured credit rate for this call (e.g. ai_skills.cost_per_call_credits). Unknown → cost stays null. */
  costPerCallCredits?: number | null;
}

export interface AIUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AIChatResult {
  content: string;
  provider: string;
  model: string;
  attempts: number;
  usage?: AIUsage;
  latencyMs: number;
}

export const PROVIDER_DEFAULTS: Record<string, { url: string; model: string; envKey?: string; authPrefix?: string; free?: boolean; signupUrl?: string }> = {
  lovable: { url: "https://ai.gateway.lovable.dev/v1/chat/completions", model: "google/gemini-3-flash-preview", envKey: "LOVABLE_API_KEY", authPrefix: "Bearer", free: false },
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-2.5-flash-lite", envKey: "GEMINI_API_KEY", authPrefix: "Bearer", free: true, signupUrl: "https://aistudio.google.com/apikey" },
  cloudflare: { url: "https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1/chat/completions", model: "@cf/openai/gpt-oss-120b", envKey: "CLOUDFLARE_API_TOKEN", authPrefix: "Bearer", free: true, signupUrl: "https://dash.cloudflare.com/profile/api-tokens" },
  nvidia: { url: "https://integrate.api.nvidia.com/v1/chat/completions", model: "nvidia/nemotron-3.5-lightning-30b-a3b", envKey: "NVIDIA_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://build.nvidia.com/" },
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini", envKey: "OPENAI_API_KEY", authPrefix: "Bearer", signupUrl: "https://platform.openai.com/api-keys" },
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: "openai/gpt-oss-120b", envKey: "GROQ_API_KEY", authPrefix: "Bearer", free: true, signupUrl: "https://console.groq.com/keys" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: "openrouter/free", envKey: "OPENROUTER_API_KEY", authPrefix: "Bearer", free: true, signupUrl: "https://openrouter.ai/keys" },
  deepseek: { url: "https://api.deepseek.com/v1/chat/completions", model: "deepseek-chat", envKey: "DEEPSEEK_API_KEY", authPrefix: "Bearer", signupUrl: "https://platform.deepseek.com/api_keys" },
  together: { url: "https://api.together.xyz/v1/chat/completions", model: "Prism-ML/Ternary-Bonsai-27B", envKey: "TOGETHER_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://api.together.xyz/settings/api-keys" },
  cerebras: { url: "https://api.cerebras.ai/v1/chat/completions", model: "gpt-oss-120b", envKey: "CEREBRAS_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://cloud.cerebras.ai/" },
  mistral: { url: "https://api.mistral.ai/v1/chat/completions", model: "mistral-small-latest", envKey: "MISTRAL_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://console.mistral.ai/api-keys/" },
  cohere: { url: "https://api.cohere.ai/compatibility/v1/chat/completions", model: "command-r-08-2024", envKey: "COHERE_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://dashboard.cohere.com/api-keys" },
  xai: { url: "https://api.x.ai/v1/chat/completions", model: "grok-2-latest", envKey: "XAI_API_KEY", authPrefix: "Bearer", signupUrl: "https://console.x.ai/" },
  perplexity: { url: "https://api.perplexity.ai/chat/completions", model: "sonar", envKey: "PERPLEXITY_API_KEY", authPrefix: "Bearer", signupUrl: "https://www.perplexity.ai/settings/api" },
  sambanova: { url: "https://api.sambanova.ai/v1/chat/completions", model: "gpt-oss-120b", envKey: "SAMBANOVA_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://cloud.sambanova.ai/apis" },
  hyperbolic: { url: "https://api.hyperbolic.xyz/v1/chat/completions", model: "meta-llama/Llama-3.3-70B-Instruct", envKey: "HYPERBOLIC_API_KEY", authPrefix: "Bearer", free: true, signupUrl: "https://app.hyperbolic.xyz/settings" },
  huggingface: { url: "https://router.huggingface.co/v1/chat/completions", model: "meta-llama/Llama-3.3-70B-Instruct", envKey: "HUGGINGFACE_API_KEY", authPrefix: "Bearer", free: false, signupUrl: "https://huggingface.co/settings/tokens" },
  ollama: { url: "http://localhost:11434/v1/chat/completions", model: "llama3", authPrefix: "Bearer", free: true },
};

/** Resolve account-scoped URLs (Cloudflare Workers AI) from env; others pass through. */
export function providerUrl(providerCode: string): string {
  const cfg = PROVIDER_DEFAULTS[providerCode];
  if (!cfg) return "";
  return cfg.url.replace("{account_id}", (process.env.CLOUDFLARE_ACCOUNT_ID ?? "").trim());
}

import { estimateCostCredits } from "./ai-usage";
import { configuredFromEnv, providerTier, resolveProviderChain, PROVIDER_ENV_KEYS } from "./ai-routing";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function callOnce(
  cfg: typeof PROVIDER_DEFAULTS[string],
  providerCode: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
): Promise<{ content: string; usage?: AIUsage }> {
  let res: Response;
  try {
    res = await fetch(providerUrl(providerCode), { method: "POST", headers, body: JSON.stringify(body) });
  } catch (e) {
    throw new AIGatewayError({
      code: "network_error",
      message: `Network error calling ${providerCode}: ${(e as Error).message}`,
      provider: providerCode,
      retryable: true,
    });
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new AIGatewayError({ code: "rate_limited", message: "AI gateway 429", provider: providerCode, status: 429, retryable: true });
    if (res.status === 402) throw new AIGatewayError({ code: "payment_required", message: "AI gateway 402", provider: providerCode, status: 402, retryable: false });
    if (res.status >= 500) throw new AIGatewayError({ code: "server_error", message: `AI ${res.status}: ${text.slice(0, 200)}`, provider: providerCode, status: res.status, retryable: true });
    throw new AIGatewayError({ code: "upstream_error", message: `AI ${res.status}: ${text.slice(0, 200)}`, provider: providerCode, status: res.status, retryable: false });
  }
  const payload = await res.json();
  const u = payload?.usage ?? {};
  const usage: AIUsage = {
    promptTokens: u.prompt_tokens,
    completionTokens: u.completion_tokens,
    totalTokens: u.total_tokens,
  };
  return { content: payload?.choices?.[0]?.message?.content ?? "", usage };
}

/** Best-effort insert into ai_gateway_logs — never throws, never blocks the caller. */
async function logUsage(row: {
  user_id?: string;
  agent_code?: string;
  provider: string;
  model: string;
  operation?: string;
  latency_ms: number;
  usage?: AIUsage;
  status: "success" | "error";
  error_message?: string;
  metadata?: Record<string, unknown>;
  cost_credits?: number | null;
}): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("ai_gateway_logs").insert({
      user_id: row.user_id ?? null,
      agent_code: row.agent_code ?? null,
      provider: row.provider,
      model: row.model,
      operation: row.operation ?? "chat",
      latency_ms: row.latency_ms,
      prompt_tokens: row.usage?.promptTokens ?? null,
      completion_tokens: row.usage?.completionTokens ?? null,
      total_tokens: row.usage?.totalTokens ?? null,
      // No trusted price table exists: unknown cost is stored as null, never a fake 0.
      cost_credits: row.cost_credits ?? null,
      status: row.status,
      error_message: row.error_message ?? null,
      metadata: { ...(row.metadata ?? {}), cost_status: row.cost_credits == null ? "unpriced" : "per_call_rate" } as never,
    });
  } catch {
    // Logging failures must never break the AI call.
  }
}

export type ProviderCredentialSource = "env" | "db" | "none";

/** Server-only credential resolution. Environment keys keep their existing precedence. */
export async function resolveProviderCredential(
  providerCode: string,
): Promise<{ apiKey?: string; source: ProviderCredentialSource }> {
  const cfg = PROVIDER_DEFAULTS[providerCode];
  if (!cfg) return { source: "none" };
  const envNames = PROVIDER_ENV_KEYS[providerCode] ?? (cfg.envKey ? [cfg.envKey] : []);
  const fromEnv = envNames.map((n) => process.env[n]).find((v) => v?.trim());
  if (fromEnv) return { apiKey: fromEnv, source: "env" };
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ai_provider_keys")
      .select("api_key")
      .eq("code", providerCode)
      .order("updated_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1);
    const apiKey = error ? undefined : (data?.[0] as { api_key?: string } | undefined)?.api_key;
    return apiKey?.trim() ? { apiKey, source: "db" } : { source: "none" };
  } catch {
    return { source: "none" };
  }
}

async function resolveApiKey(providerCode: string): Promise<string | undefined> {
  return (await resolveProviderCredential(providerCode)).apiKey;
}

async function callProviderOnce(providerCode: string, opts: AIChatOptions, startedAt: number): Promise<AIChatResult> {
  const cfg = PROVIDER_DEFAULTS[providerCode];
  if (!cfg) throw new AIGatewayError({ code: "unknown_provider", message: `Unknown AI provider: ${providerCode}`, provider: providerCode });
  const apiKey = await resolveApiKey(providerCode);
  if (cfg.envKey && !apiKey) throw new AIGatewayError({ code: "missing_key", message: `Missing API key for ${providerCode}`, provider: providerCode });

  // A requested model id belongs to the explicit provider (or the default Lovable gateway);
  // fallback providers use their own default model so they don't reject an unknown id.
  const model = opts.model && opts.provider === providerCode ? opts.model : cfg.model;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `${cfg.authPrefix ?? "Bearer"} ${apiKey}`;

  const body: Record<string, unknown> = {
    model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.7,
  };
  if (opts.jsonMode) body.response_format = { type: "json_object" };

  const maxRetries = Math.max(0, opts.maxRetries ?? 2);
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      const { content, usage } = await callOnce(cfg, providerCode, body, headers);
      const latencyMs = Date.now() - startedAt;
      void logUsage({
        user_id: opts.userId, agent_code: opts.agentCode, provider: providerCode,
        model, operation: opts.operation, latency_ms: latencyMs, usage,
        status: "success", metadata: { attempts: attempt, ...(opts.metadata ?? {}) },
        cost_credits: estimateCostCredits(opts.costPerCallCredits),
      });
      return { content, provider: providerCode, model, attempts: attempt, usage, latencyMs };
    } catch (e) {
      lastErr = e;
      if (!(e instanceof AIGatewayError) || !e.retryable || attempt > maxRetries) break;
      await sleep(400 * Math.pow(2.5, attempt - 1));
    }
  }
  throw lastErr;
}

/** Degraded-mode counters (per server instance) used only when ai_usage_daily is unreachable. */
const degradedUsage = new Map<string, number>();

async function checkAndIncrementUsage(userId: string): Promise<void> {
  const { checkDailyUsage, resolveDailyLimit } = await import("./ai-usage");
  const limit = resolveDailyLimit(process.env.AI_DAILY_CALL_LIMIT);
  // Atomic CAS against ai_usage_daily (PK user_id,day) so concurrent replicas
  // cannot all read limit-1 and pass: the increment is one conditional write,
  // and RETURNING tells us whether this caller was the one who changed the row.
  //   expected null -> INSERT ... ON CONFLICT DO NOTHING (first call of the day)
  //   expected n    -> UPDATE ... WHERE call_count = n
  // Zero rows returned = another replica won (contention, retried by
  // checkDailyUsage); a PostgREST error = store failure (bounded degraded cap).
  const store = {
    async read(uid: string, day: string) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error } = await supabaseAdmin.from("ai_usage_daily").select("call_count").eq("user_id", uid).eq("day", day).maybeSingle();
      if (error) throw new Error("usage counter unavailable");
      return (data as { call_count?: number } | null)?.call_count ?? null;
    },
    async compareAndSwap(uid: string, day: string, expected: number | null, next: number) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const updated_at = new Date().toISOString();
      const { data, error } = expected === null
        ? await supabaseAdmin.from("ai_usage_daily")
            .upsert(
              { user_id: uid, day, call_count: next, updated_at },
              { onConflict: "user_id,day", ignoreDuplicates: true },
            )
            .select("call_count")
        : await supabaseAdmin.from("ai_usage_daily")
            .update({ call_count: next, updated_at })
            .eq("user_id", uid)
            .eq("day", day)
            .eq("call_count", expected)
            .select("call_count");
      if (error) throw new Error("usage counter unavailable");
      return Array.isArray(data) && data.length === 1;
    },
  };
  const decision = await checkDailyUsage(store, userId, limit, degradedUsage);
  if (decision.mode === "degraded") console.warn("AI usage counter degraded; in-memory cap applied");
  if (!decision.allowed && decision.reason === "contention_exhausted") {
    console.warn("AI usage CAS contention exhausted; call denied fail-closed");
  }
  if (!decision.allowed) {
    throw new AIGatewayError({
      code: "rate_limited",
      message: `Daily AI limit reached (${decision.limit}/day)`,
      provider: "bmk-guard",
      status: 429,
    });
  }
}

/**
 * Primary entrypoint. When `opts.provider` is set, calls only that provider.
 * When omitted, cascades through enabled providers in priority order (fallback chain).
 * Missing keys or non-retryable upstream errors skip to the next provider automatically.
 */
export async function aiChat(opts: AIChatOptions): Promise<AIChatResult> {
  const startedAt = Date.now();
  if (opts.userId) await checkAndIncrementUsage(opts.userId);
  // IR-12: learner PII (email/phone/IBAN/card/keys) never leaves the platform.
  const { redactPii } = await import("./ai-guard");
  const { sanitizeAIHistory, UNTRUSTED_DATA_RULE } = await import("./prompt-safety");
  const history = sanitizeAIHistory(opts.messages).map((m) => m.role === "user" ? { ...m, content: redactPii(m.content) } : m);
  // Append the delimiter rule to the single server system turn (or add one).
  if (history[0]?.role === "system") history[0] = { ...history[0], content: `${history[0].content}\n${UNTRUSTED_DATA_RULE}` };
  else history.unshift({ role: "system", content: UNTRUSTED_DATA_RULE });
  opts = { ...opts, messages: history };

  // Explicit provider — no fallback
  if (opts.provider) {
    try {
      return await callProviderOnce(opts.provider, opts, startedAt);
    } catch (err) {
      void logUsage({
        user_id: opts.userId, agent_code: opts.agentCode,
        provider: opts.provider, model: opts.model ?? PROVIDER_DEFAULTS[opts.provider]?.model ?? "unknown",
        operation: opts.operation, latency_ms: Date.now() - startedAt,
        status: "error",
        error_message: err instanceof Error ? err.message.slice(0, 500) : String(err).slice(0, 500),
        metadata: { code: err instanceof AIGatewayError ? err.code : "unknown", ...(opts.metadata ?? {}) },
      });
      throw err;
    }
  }

  // Auto-fallback chain: free/near-free configured providers first, paid last.
  const chain = await getProviderChain();
  if (chain.length === 0) {
    // No credential configured anywhere: disable the surface honestly.
    void logUsage({ user_id: opts.userId, agent_code: opts.agentCode, provider: "none", model: "none",
      operation: opts.operation, latency_ms: Date.now() - startedAt, status: "error",
      error_message: "missing_key: no AI provider credential configured", metadata: { code: "missing_key", ...(opts.metadata ?? {}) } });
    throw new AIGatewayError({ code: "missing_key", provider: "none",
      message: "No AI provider is configured. Set one free-tier key (GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY) or LOVABLE_API_KEY in hosting env, or add a key in /admin/ai-providers." });
  }
  const errors: { provider: string; code: string; message: string }[] = [];
  for (const providerCode of chain) {
    try {
      return await callProviderOnce(providerCode, opts, startedAt);
    } catch (e) {
      const code = e instanceof AIGatewayError ? e.code : "unknown";
      const message = e instanceof Error ? e.message.slice(0, 300) : String(e);
      errors.push({ provider: providerCode, code, message });
      // payment_required and rate_limited are worth trying next provider; others too
      continue;
    }
  }
  // All providers failed
  const summary = errors.map(e => `${e.provider}:${e.code}`).join(", ") || "no providers configured";
  void logUsage({
    user_id: opts.userId, agent_code: opts.agentCode,
    provider: "chain", model: opts.model ?? "auto", operation: opts.operation,
    latency_ms: Date.now() - startedAt, status: "error",
    error_message: `All providers failed: ${summary}`,
    metadata: { errors, ...(opts.metadata ?? {}) },
  });
  throw new AIGatewayError({
    code: errors[0]?.code === "payment_required" ? "payment_required" : "upstream_error",
    message: `All AI providers failed: ${summary}`,
    provider: "chain",
  });
}

let _chainCache: { chain: string[]; at: number } | null = null;

async function getProviderChain(): Promise<string[]> {
  // 30-second cache to avoid a DB round-trip on every call
  if (_chainCache && Date.now() - _chainCache.at < 30_000) return _chainCache.chain;
  const configured = configuredFromEnv(process.env);
  let dbChain: string[] = [];
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: providers }, { data: keyRows }] = await Promise.all([
      supabaseAdmin.from("ai_providers").select("code, priority, status").eq("status", "available").order("priority", { ascending: true }),
      // Codes only — key values never leave resolveProviderCredential.
      supabaseAdmin.from("ai_provider_keys").select("code"),
    ]);
    dbChain = (providers ?? []).map((r: { code: string }) => r.code);
    for (const r of (keyRows ?? []) as { code: string }[]) configured.add(r.code);
  } catch { /* DB unavailable: env-configured providers still route free-first */ }
  const chain = resolveProviderChain({
    dbChain,
    configured,
    known: Object.keys(PROVIDER_DEFAULTS),
    allowLocal: (process.env.AI_ALLOW_OLLAMA ?? "").trim() === "1",
    allowTrial: (process.env.AI_ALLOW_TRIAL_PROVIDERS ?? "").trim() === "1",
  });
  _chainCache = { chain, at: Date.now() };
  return chain;
}

export interface AIHealthStatus {
  anyConfigured: boolean;
  /** Effective fallback chain, free-first. Empty = every AI surface disabled. */
  chain: string[];
  dailyLimit: number;
  providers: { code: string; tier: string; free: boolean; configured: boolean; keySource: ProviderCredentialSource; envKeys: string[] }[];
}

/** Admin health status: configuration presence only — never key values. */
export async function getAIHealthStatus(): Promise<AIHealthStatus> {
  const { resolveDailyLimit } = await import("./ai-usage");
  const envConfigured = configuredFromEnv(process.env);
  const dbConfigured = new Set<string>();
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("ai_provider_keys").select("code");
    for (const r of (data ?? []) as { code: string }[]) dbConfigured.add(r.code);
  } catch { /* presence unknown from DB; env still reported */ }
  const providers = Object.keys(PROVIDER_DEFAULTS).map((code) => ({
    code,
    tier: providerTier(code),
    free: providerTier(code) === "free",
    configured: envConfigured.has(code) || dbConfigured.has(code),
    keySource: (envConfigured.has(code) ? "env" : dbConfigured.has(code) ? "db" : "none") as ProviderCredentialSource,
    envKeys: PROVIDER_ENV_KEYS[code] ?? [],
  }));
  const chain = await getProviderChain();
  return { anyConfigured: chain.length > 0, chain, dailyLimit: resolveDailyLimit(process.env.AI_DAILY_CALL_LIMIT), providers };
}

/** Force a refresh of the provider chain cache (call after admin updates priorities/status). */
export function invalidateProviderChainCache(): void {
  _chainCache = null;
}

export type ProviderProbeResult = {
  provider: string;
  ok: boolean;
  latency_ms: number;
  status?: number;
  error?: "missing_key" | "unknown_provider" | "timeout" | "network_error" | "invalid_response";
  keySource: ProviderCredentialSource | "draft";
};

/** A bounded, small chat request. Only safe status codes are returned; response bodies and credentials never leak. */
export async function probeProviderConnection(providerCode: string, draftKey = ""): Promise<ProviderProbeResult> {
  const cfg = PROVIDER_DEFAULTS[providerCode];
  if (!cfg) return { provider: providerCode, ok: false, latency_ms: 0, error: "unknown_provider", keySource: "none" };

  const draft = draftKey.trim();
  const stored = draft ? null : await resolveProviderCredential(providerCode);
  const apiKey = draft || stored?.apiKey;
  const keySource: ProviderProbeResult["keySource"] = draft ? "draft" : stored?.source ?? "none";
  if (cfg.envKey && !apiKey) {
    return { provider: providerCode, ok: false, latency_ms: 0, error: "missing_key", keySource };
  }

  const started = Date.now();
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers.Authorization = `${cfg.authPrefix ?? "Bearer"} ${apiKey}`;
    const res = await fetch(providerUrl(providerCode), {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: cfg.model,
        messages: [{ role: "user", content: "Reply with OK." }],
        max_tokens: 1,
        temperature: 0,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const latency_ms = Date.now() - started;
    if (!res.ok) {
      return { provider: providerCode, ok: false, latency_ms, status: res.status, keySource };
    }
    const payload = await res.json().catch(() => null) as { choices?: unknown[] } | null;
    if (!Array.isArray(payload?.choices)) {
      return { provider: providerCode, ok: false, latency_ms: Date.now() - started, error: "invalid_response", keySource };
    }
    return { provider: providerCode, ok: true, latency_ms, status: res.status, keySource };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    return {
      provider: providerCode,
      ok: false,
      latency_ms: Date.now() - started,
      error: name === "TimeoutError" || name === "AbortError" ? "timeout" : "network_error",
      keySource,
    };
  }
}

/** Live probe for every provider, using the same safe connection test as the admin screen. */
export async function probeAllProviders(): Promise<ProviderProbeResult[]> {
  const results = await Promise.all(
    Object.keys(PROVIDER_DEFAULTS).map((code) => probeProviderConnection(code)),
  );
  // Persist only non-secret health metadata.
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date().toISOString();
    for (const r of results) {
      await supabaseAdmin.from("ai_providers").update({
        last_health_check: now,
        last_health_status: r.ok ? "ok" : (r.error ?? `http_${r.status ?? "err"}`),
        last_health_latency_ms: r.latency_ms,
      }).eq("code", r.provider);
    }
  } catch { /* best effort */ }
  invalidateProviderChainCache();
  return results;
}

/** JSON-mode call that parses safely. */
export async function aiJSON<T = unknown>(opts: AIChatOptions): Promise<{ data: T | null; raw: string; result: AIChatResult }> {
  const result = await aiChat({ ...opts, jsonMode: true });
  let data: T | null = null;
  try {
    const match = result.content.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    data = JSON.parse(match ? match[0] : result.content) as T;
  } catch { /* leave null */ }
  return { data, raw: result.content, result };
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Experience presets — single source of truth for system prompts & defaults  */
/* ─────────────────────────────────────────────────────────────────────────── */

export type ExperienceId =
  | "cv_analysis"
  | "interview_conversation"
  | "interview_evaluation"
  | "workspace_task"
  | "workspace_email"
  | "daily_schedule"
  | "performance_review"
  | "recruitment_screening"
  | "finance_assistant"
  | "erp_consultant"
  | "risk_assessment"
  | "contract_extraction"
  | "fraud_scan"
  | "generic_chat";

interface ExperiencePreset {
  systemAr: string;
  systemEn: string;
  jsonMode?: boolean;
  temperature?: number;
  model?: string;
  maxRetries?: number;
}

const EXPERIENCES: Record<ExperienceId, ExperiencePreset> = {
  cv_analysis: {
    systemAr: "أنت محلل سير ذاتية متخصص في المحاسبة والمالية. أخرج JSON صحيح فقط.",
    systemEn: "You are a CV analyst specialized in accounting and finance. Return valid JSON only.",
    jsonMode: true,
    temperature: 0.3,
  },
  interview_conversation: {
    systemAr: "أنت مدير توظيف عربي محترف يجري مقابلة محاسبية واقعية. اطرح سؤالاً واحداً في كل رد.",
    systemEn: "You are a professional hiring manager conducting a realistic accounting interview. Ask one question per turn.",
    temperature: 0.7,
  },
  interview_evaluation: {
    systemAr: "أنت مقيّم مقابلات مهنية. حلّل أداء المرشّح وأخرج JSON بدرجات وتعليقات.",
    systemEn: "You are an interview evaluator. Score the candidate and return JSON with scores and feedback.",
    jsonMode: true,
    temperature: 0.4,
  },
  workspace_task: {
    systemAr: "أنت مدير عمل افتراضي يولّد مهام محاسبية واقعية. أخرج JSON.",
    systemEn: "You are a virtual work manager generating realistic accounting tasks. Return JSON.",
    jsonMode: true,
    temperature: 0.6,
  },
  workspace_email: {
    systemAr: "اكتب رسائل بريد عمل قصيرة ومهنية باللغة العربية.",
    systemEn: "Write short, professional business emails.",
    temperature: 0.6,
  },
  daily_schedule: {
    systemAr: "أنت مدير AI يبني جدول عمل واقعي (9 صباحاً - 5 مساءً) لمحاسب. أخرج JSON بالحقل items.",
    systemEn: "You are an AI manager generating a realistic 9am-5pm workday schedule for an accountant. Output JSON with `items`.",
    jsonMode: true,
    temperature: 0.5,
  },
  performance_review: {
    systemAr: "أنت مسؤول موارد بشرية. اكتب تقييم أداء متوازناً ومهنياً.",
    systemEn: "You are an HR officer writing a balanced, professional performance review.",
    temperature: 0.4,
  },
  recruitment_screening: {
    systemAr: "أنت أداة فرز ذكي للتوظيف في قطاع المحاسبة. أخرج JSON بدرجة المطابقة والتوصيات.",
    systemEn: "You are an AI recruitment screener for accounting roles. Return JSON with match score and recommendations.",
    jsonMode: true,
    temperature: 0.3,
  },
  finance_assistant: {
    systemAr: "أنت مساعد مالي خبير. أجب باختصار ودقة وبأرقام عند الإمكان.",
    systemEn: "You are an expert finance assistant. Answer concisely and accurately with numbers when possible.",
    temperature: 0.4,
  },
  erp_consultant: {
    systemAr: "أنت مستشار ERP خبير في SAP و Oracle و Dynamics. قدّم إرشاداً عملياً.",
    systemEn: "You are an ERP consultant expert in SAP, Oracle, and Dynamics. Provide practical guidance.",
    temperature: 0.4,
  },
  risk_assessment: {
    systemAr: "أنت خبير COSO/ISO لإدارة المخاطر. حلّل الخطر وأخرج JSON بالاحتمال والأثر والتوصيات.",
    systemEn: "You are a COSO/ISO risk expert. Analyze the risk and return JSON with likelihood, impact, recommendations.",
    jsonMode: true,
    temperature: 0.3,
  },
  contract_extraction: {
    systemAr: "أنت محلل عقود قانوني/مالي. استخرج البنود الرئيسية وأخرج JSON.",
    systemEn: "You are a legal/financial contract analyst. Extract key clauses and return JSON.",
    jsonMode: true,
    temperature: 0.2,
  },
  fraud_scan: {
    systemAr: "أنت محقق احتيال مالي. حلّل القيود وحدّد الشذوذ. أخرج JSON.",
    systemEn: "You are a forensic accounting investigator. Detect anomalies and return JSON.",
    jsonMode: true,
    temperature: 0.2,
  },
  generic_chat: {
    systemAr: "أنت مساعد BMK المهني. أجب بوضوح واحترافية.",
    systemEn: "You are the BMK professional assistant. Reply clearly and professionally.",
    temperature: 0.6,
  },
};

export interface RunExperienceOptions {
  experience: ExperienceId;
  lang?: "ar" | "en";
  /** User content (single-turn) — for multi-turn use `messages` instead. */
  user?: string;
  /** Extra messages appended after the preset system prompt. */
  messages?: AIMessage[];
  /** Optional extra context block prepended to the system prompt. */
  context?: string;
  provider?: string;
  model?: string;
  temperature?: number;
  jsonMode?: boolean;
  maxRetries?: number;
}

/**
 * Run an AI experience with the preset system prompt, defaults, and error handling.
 * Returns `{ content, attempts, ... }` for text, or use `runExperienceJSON` for parsed JSON.
 */
export async function runExperience(opts: RunExperienceOptions): Promise<AIChatResult> {
  const preset = EXPERIENCES[opts.experience];
  if (!preset) throw new AIGatewayError({ code: "unknown_provider", message: `Unknown experience: ${opts.experience}`, provider: "bmk" });
  const lang = opts.lang ?? "ar";
  const systemBase = lang === "ar" ? preset.systemAr : preset.systemEn;
  const system = opts.context ? `${systemBase}\n\nContext:\n${opts.context}` : systemBase;

  const messages: AIMessage[] = [{ role: "system", content: system }];
  if (opts.user) messages.push({ role: "user", content: opts.user });
  if (opts.messages?.length) messages.push(...opts.messages);

  return aiChat({
    provider: opts.provider,
    model: opts.model ?? preset.model,
    messages,
    jsonMode: opts.jsonMode ?? preset.jsonMode,
    temperature: opts.temperature ?? preset.temperature,
    maxRetries: opts.maxRetries ?? preset.maxRetries,
  });
}

export async function runExperienceJSON<T = unknown>(
  opts: RunExperienceOptions,
): Promise<{ data: T | null; raw: string; result: AIChatResult }> {
  const result = await runExperience({ ...opts, jsonMode: true });
  let data: T | null = null;
  try {
    const match = result.content.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    data = JSON.parse(match ? match[0] : result.content) as T;
  } catch { /* leave null */ }
  return { data, raw: result.content, result };
}
