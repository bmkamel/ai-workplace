/**
 * BMK AI Gateway — unified server-side service layer for all AI calls.
 *
 * Responsibilities:
 *  - Single point of provider routing (openai/groq/openrouter/deepseek/ollama and other independent providers)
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
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini", envKey: "OPENAI_API_KEY", authPrefix: "Bearer", signupUrl: "https://platform.openai.com/api-keys" },
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: "openai/gpt-oss-20b", envKey: "GROQ_API_KEY", authPrefix: "Bearer", signupUrl: "https://console.groq.com/keys" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: "openrouter/free", envKey: "OPENROUTER_API_KEY", authPrefix: "Bearer", signupUrl: "https://openrouter.ai/keys" },
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-3.8-flash", envKey: "GEMINI_API_KEY", authPrefix: "Bearer", signupUrl: "https://aistudio.google.com/app/apikey" },
  deepseek: { url: "https://api.deepseek.com/v1/chat/completions", model: "deepseek-chat", envKey: "DEEPSEEK_API_KEY", authPrefix: "Bearer", signupUrl: "https://platform.deepseek.com/api_keys" },
  together: { url: "https://api.together.xyz/v1/chat/completions", model: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free", envKey: "TOGETHER_API_KEY", authPrefix: "Bearer", signupUrl: "https://api.together.xyz/settings/api-keys" },
  cerebras: { url: "https://api.cerebras.ai/v1/chat/completions", model: "llama-3.3-70b", envKey: "CEREBRAS_API_KEY", authPrefix: "Bearer", signupUrl: "https://cloud.cerebras.ai/" },
  mistral: { url: "https://api.mistral.ai/v1/chat/completions", model: "mistral-small-latest", envKey: "MISTRAL_API_KEY", authPrefix: "Bearer", signupUrl: "https://console.mistral.ai/api-keys/" },
  cohere: { url: "https://api.cohere.ai/compatibility/v1/chat/completions", model: "command-r-08-2024", envKey: "COHERE_API_KEY", authPrefix: "Bearer", signupUrl: "https://dashboard.cohere.com/api-keys" },
  xai: { url: "https://api.x.ai/v1/chat/completions", model: "grok-2-latest", envKey: "XAI_API_KEY", authPrefix: "Bearer", signupUrl: "https://console.x.ai/" },
  perplexity: { url: "https://api.perplexity.ai/chat/completions", model: "sonar", envKey: "PERPLEXITY_API_KEY", authPrefix: "Bearer", signupUrl: "https://www.perplexity.ai/settings/api" },
  sambanova: { url: "https://api.sambanova.ai/v1/chat/completions", model: "Meta-Llama-3.3-70B-Instruct", envKey: "SAMBANOVA_API_KEY", authPrefix: "Bearer", signupUrl: "https://cloud.sambanova.ai/apis" },
  hyperbolic: { url: "https://api.hyperbolic.xyz/v1/chat/completions", model: "meta-llama/Llama-3.3-70B-Instruct", envKey: "HYPERBOLIC_API_KEY", authPrefix: "Bearer", signupUrl: "https://app.hyperbolic.xyz/settings" },
  huggingface: { url: "https://api-inference.huggingface.co/v1/chat/completions", model: "meta-llama/Llama-3.3-70B-Instruct", envKey: "HUGGINGFACE_API_KEY", authPrefix: "Bearer", signupUrl: "https://huggingface.co/settings/tokens" },
  ollama: { url: "http://localhost:11434/v1/chat/completions", model: "llama3", authPrefix: "Bearer", free: true },
};

/** Resolve a valid server secret binding for registered and dynamically added providers. */
export function providerEnvironmentKey(providerCode: string, config: unknown = {}): string | undefined {
  const known = PROVIDER_DEFAULTS[providerCode];
  if (known) return known.envKey;
  const providerConfig = config && typeof config === "object" ? config as Record<string, unknown> : {};
  const envKey = typeof providerConfig.env_key === "string"
    ? providerConfig.env_key
    : providerCode.toUpperCase().replace(/[^A-Z0-9]/g, "_") + "_API_KEY";
  return /^[A-Z][A-Z0-9_]*_API_KEY$/.test(envKey) ? envKey : undefined;
}

import { estimateCostCredits } from "./ai-usage";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function callOnce(
  cfg: typeof PROVIDER_DEFAULTS[string],
  providerCode: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
): Promise<{ content: string; usage?: AIUsage }> {
  let res: Response;
  try {
    res = await fetch(cfg.url, { method: "POST", headers, body: JSON.stringify(body) });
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

/** Exported audit writer: records one gateway call in ai_gateway_logs (never throws). */
export async function logGatewayCall(row: Parameters<typeof logUsage>[0]): Promise<void> {
  await logUsage(row);
}

export function discoverProviderApiKeys(
  envKey: string | undefined,
  env: Record<string, string | undefined> = process.env,
): string[] {
  if (!envKey) return [];
  const numberedName = new RegExp("^" + envKey + "(?:_?(\\d+))?$");
  const matches = Object.keys(env)
    .map((name) => {
      const match = name.match(numberedName);
      return match ? { value: env[name]?.trim(), index: match[1] ? Number(match[1]) : 0 } : null;
    })
    .filter((entry): entry is { value: string | undefined; index: number } => entry !== null)
    .sort((left, right) => left.index - right.index)
    .map((entry) => entry.value)
    .filter((value): value is string => Boolean(value));
  return Array.from(new Set(matches));
}

const providerKeyCursor = new Map<string, number>();

async function resolveProviderConfig(providerCode: string): Promise<typeof PROVIDER_DEFAULTS[string]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin
    .from("ai_providers")
    .select("code,base_url,default_model,status,config")
    .eq("code", providerCode)
    .maybeSingle();
  if (error) throw new AIGatewayError({ code: "upstream_error", message: "Could not load AI provider configuration", provider: providerCode });
  if (!row || row.status !== "available") {
    throw new AIGatewayError({ code: "unknown_provider", message: "AI provider is not enabled", provider: providerCode });
  }

  const config = (row.config ?? {}) as Record<string, unknown>;
  const model = row.default_model || PROVIDER_DEFAULTS[providerCode]?.model;
  if (!model) throw new AIGatewayError({ code: "unknown_provider", message: "AI provider has no default model", provider: providerCode });

  const known = PROVIDER_DEFAULTS[providerCode];
  if (known) {
    const freeModels = Array.isArray(config.free_models) ? config.free_models : [];
    const free = (providerCode === "openrouter" && model === "openrouter/free") ||
      (config.cost_policy === "free-only" && freeModels.includes(model));
    return { ...known, model, free };
  }

  if (config.protocol !== "openai-compatible") {
    throw new AIGatewayError({ code: "unknown_provider", message: "New providers must use the registered OpenAI-compatible protocol", provider: providerCode });
  }
  const freeModels = Array.isArray(config.free_models) ? config.free_models : [];
  const free = config.cost_policy === "free-only" && freeModels.includes(model);
  const envKey = providerEnvironmentKey(providerCode, config);
  if (!envKey) {
    throw new AIGatewayError({ code: "unknown_provider", message: "Provider secret binding name is invalid", provider: providerCode });
  }

  let base: URL;
  try {
    base = new URL(row.base_url || "");
  } catch {
    throw new AIGatewayError({ code: "unknown_provider", message: "Provider base URL is invalid", provider: providerCode });
  }
  const host = base.hostname.toLowerCase();
  const privateHost = host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
    host.endsWith(".internal") || /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
    host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:");
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || privateHost) {
    throw new AIGatewayError({ code: "unknown_provider", message: "Provider URL must be a public HTTPS endpoint", provider: providerCode });
  }

  const baseUrl = base.toString().replace(/\/$/, "");
  return {
    url: baseUrl.endsWith("/chat/completions") ? baseUrl : baseUrl + "/chat/completions",
    model,
    envKey,
    authPrefix: "Bearer",
    free,
  };
}

/** Models the admin can select for the built-in "lovable" provider (Lovable AI Gateway, billed to workspace credits). */
export const LOVABLE_PROVIDER_MODELS = ["google/gemini-3-flash-preview"] as const;
export function isLovableProviderModel(model: string | null | undefined): model is (typeof LOVABLE_PROVIDER_MODELS)[number] {
  return (LOVABLE_PROVIDER_MODELS as readonly string[]).includes(model ?? "");
}

async function callLovableProvider(opts: AIChatOptions, startedAt: number): Promise<AIChatResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row } = await supabaseAdmin.from("ai_providers").select("status,default_model").eq("code", "lovable").maybeSingle();
  if (!row || row.status !== "available") {
    throw new AIGatewayError({ code: "unknown_provider", message: "AI provider is not enabled", provider: "lovable" });
  }
  const model = opts.model ?? row.default_model;
  if (!isLovableProviderModel(model)) {
    throw new AIGatewayError({ code: "unknown_provider", message: `Model ${model ?? "(none)"} is not supported by the lovable provider`, provider: "lovable" });
  }
  const { streamChatCompletion, GatewayError } = await import("@lovable.dev/ai-gateway");
  let content = "";
  let usage: AIUsage | undefined;
  try {
    const stream = await streamChatCompletion({
      model,
      messages: opts.messages,
      temperature: opts.temperature ?? 0.7,
      ...(opts.jsonMode ? { response_format: { type: "json_object" as const } } : {}),
      stream_options: { include_usage: true },
    });
    for await (const chunk of stream) {
      content += chunk.choices?.[0]?.delta?.content ?? "";
      if (chunk.usage) usage = { promptTokens: chunk.usage.prompt_tokens, completionTokens: chunk.usage.completion_tokens, totalTokens: chunk.usage.total_tokens };
    }
  } catch (e) {
    const status = e instanceof GatewayError ? e.httpStatus : undefined;
    throw new AIGatewayError({
      code: status === 429 ? "rate_limited" : status === 402 ? "payment_required" : "upstream_error",
      message: `Lovable AI Gateway: ${(e as Error).message}`.slice(0, 300),
      provider: "lovable",
      status,
      retryable: false,
    });
  }
  const latencyMs = Date.now() - startedAt;
  void logUsage({
    user_id: opts.userId, agent_code: opts.agentCode, provider: "lovable",
    model, operation: opts.operation, latency_ms: latencyMs, usage,
    status: "success", metadata: { ...(opts.metadata ?? {}) },
    cost_credits: estimateCostCredits(opts.costPerCallCredits),
  });
  return { content, provider: "lovable", model, attempts: 1, usage, latencyMs };
}

async function callProviderOnce(providerCode: string, opts: AIChatOptions, startedAt: number): Promise<AIChatResult> {
  if (providerCode === "lovable") return callLovableProvider(opts, startedAt);
  const cfg = await resolveProviderConfig(providerCode);
  const model = opts.model ?? cfg.model;
  const paidOverride = process.env.AI_ALLOW_PAID_PROVIDERS === "true";
  const verifiedFreeModel = providerCode === "openrouter"
    ? model === "openrouter/free"
    : cfg.free === true && model === cfg.model;
  if (!verifiedFreeModel && !paidOverride) {
    throw new AIGatewayError({ code: "payment_required", message: "Provider/model is outside the configured free-only policy", provider: providerCode });
  }

  const apiKeys = discoverProviderApiKeys(cfg.envKey);
  if (cfg.envKey && apiKeys.length === 0) {
    throw new AIGatewayError({ code: "missing_key", message: "No API key is configured for " + providerCode, provider: providerCode });
  }
  const body: Record<string, unknown> = {
    model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.7,
  };
  if (opts.jsonMode) body.response_format = { type: "json_object" };

  const maxRetries = Math.max(0, opts.maxRetries ?? 2);
  const firstKey = apiKeys.length ? (providerKeyCursor.get(providerCode) ?? 0) % apiKeys.length : 0;
  if (apiKeys.length > 1) providerKeyCursor.set(providerCode, (firstKey + 1) % apiKeys.length);
  let lastErr: unknown;
  for (let offset = 0; offset < Math.max(1, apiKeys.length); offset++) {
    const keyIndex = (firstKey + offset) % Math.max(1, apiKeys.length);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKeys[keyIndex]) headers.Authorization = (cfg.authPrefix ?? "Bearer") + " " + apiKeys[keyIndex];
    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      try {
        const { content, usage } = await callOnce(cfg, providerCode, body, headers);
        const latencyMs = Date.now() - startedAt;
        void logUsage({
          user_id: opts.userId, agent_code: opts.agentCode, provider: providerCode,
          model, operation: opts.operation, latency_ms: latencyMs, usage,
          status: "success",
          metadata: { attempts: attempt, key_slot: keyIndex + 1, ...(opts.metadata ?? {}) },
          cost_credits: estimateCostCredits(opts.costPerCallCredits),
        });
        return { content, provider: providerCode, model, attempts: attempt + offset, usage, latencyMs };
      } catch (error) {
        lastErr = error;
        const status = error instanceof AIGatewayError ? error.status : undefined;
        if (status === 401 || status === 403 || status === 429) {
          if (offset + 1 < Math.max(1, apiKeys.length)) break;
          throw error;
        }
        if (error instanceof AIGatewayError && error.retryable && attempt <= maxRetries) {
          await sleep(400 * Math.pow(2.5, attempt - 1));
          continue;
        }
        throw error;
      }
    }
  }
  throw lastErr;
}

/** Degraded-mode counters (per server instance) used only when ai_usage_daily is unreachable. */
const degradedUsage = new Map<string, number>();

/** Reserve one AI call (text, speech or transcription) against the user and global daily budgets. */
export async function reserveAiCall(userId: string | null): Promise<void> {
  return checkAndIncrementUsage(userId);
}

async function checkAndIncrementUsage(userId: string | null): Promise<void> {
  const { checkDailyUsage, resolveDailyLimit, DEFAULT_GLOBAL_DAILY_CALL_LIMIT } = await import("./ai-usage");
  const limit = resolveDailyLimit(process.env.AI_DAILY_CALL_LIMIT);
  const globalLimit = resolveDailyLimit(process.env.AI_GLOBAL_DAILY_CALL_LIMIT, DEFAULT_GLOBAL_DAILY_CALL_LIMIT);
  const store = {
    // Atomic DB reservation (db/proposed/0017): no read-then-write race under concurrency.
    async reserve(uid: string | null, userLimit: number, globalCap: number) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const rpc = (supabaseAdmin as unknown as {
        rpc: (fn: string, p: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }>;
      }).rpc.bind(supabaseAdmin);
      const { data, error } = await rpc("ai_reserve_call", { p_user: uid, p_user_limit: userLimit, p_global_limit: globalCap });
      const row = Array.isArray(data) ? (data[0] as Record<string, unknown> | undefined) : undefined;
      if (error || !row) throw new Error("usage counter unavailable");
      return {
        allowed: row.allowed === true,
        reason: (row.reason as "user_limit" | "global_limit" | null) ?? null,
        userCount: (row.user_count as number | null) ?? null,
        globalCount: (row.global_count as number | null) ?? null,
      };
    },
  };
  const decision = await checkDailyUsage(store, userId, limit, degradedUsage, new Date(), globalLimit);
  if (decision.mode === "degraded") console.warn("AI usage counter degraded; in-memory cap applied");
  if (!decision.allowed) {
    throw new AIGatewayError({
      code: "rate_limited",
      message: decision.reason === "global_limit"
        ? "Platform AI capacity for today is used up; please try again tomorrow"
        : `Daily AI limit reached (${decision.limit}/day)`,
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
  try {
    await checkAndIncrementUsage(opts.userId ?? null);
  } catch (error) {
    void logUsage({
      user_id: opts.userId, agent_code: opts.agentCode, provider: "bmk-guard",
      model: opts.model ?? "auto", operation: opts.operation, latency_ms: Date.now() - startedAt,
      status: "error", error_message: error instanceof Error ? error.message.slice(0, 300) : "limit",
      metadata: { ...(opts.metadata ?? {}) },
    });
    throw error;
  }

  // Treat the agent's configured provider as a preference, then fail over only
  // through database-enabled providers whose selected model is explicitly free.
  const chain = await getProviderChain();
  const candidates = Array.from(new Set([...(opts.provider ? [opts.provider] : []), ...chain]));
  const errors: { provider: string; code: string; message: string }[] = [];
  for (const providerCode of candidates) {
    const providerOpts = {
      ...opts,
      provider: providerCode,
      // A model id belongs to its provider. Use each fallback provider's own model.
      model: providerCode === opts.provider ? opts.model : undefined,
    };
    try {
      return await callProviderOnce(providerCode, providerOpts, startedAt);
    } catch (error) {
      const code = error instanceof AIGatewayError ? error.code : "unknown";
      const message = error instanceof Error ? error.message.slice(0, 300) : String(error);
      errors.push({ provider: providerCode, code, message });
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
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ai_providers")
      .select("code, priority, status, default_model, config")
      .eq("status", "available")
      .order("priority", { ascending: true });
    if (error) throw error;
    const chain = (data ?? []).filter((row: { code: string; default_model: string | null; config: unknown }) => {
      const model = row.default_model || PROVIDER_DEFAULTS[row.code]?.model;
      if (row.code === "openrouter" && model === "openrouter/free") return true;
      // Built-in Lovable AI Gateway: enabled by the admin's status, uses workspace credits (no third-party key).
      if (row.code === "lovable") return isLovableProviderModel(model);
      const config = (row.config ?? {}) as Record<string, unknown>;
      const verifiedFree = config.protocol === "openai-compatible" && config.cost_policy === "free-only" &&
        Array.isArray(config.free_models) && config.free_models.includes(model);
      const paidEnabled = process.env.AI_ALLOW_PAID_PROVIDERS === "true" &&
        Boolean(PROVIDER_DEFAULTS[row.code]) && config.cost_policy === "paid-enabled";
      return verifiedFree || paidEnabled;
    }).map((row: { code: string }) => row.code);
    _chainCache = { chain, at: Date.now() };
    return chain;
  } catch {
    // Fail closed: never activate every configured key just because DB routing is unavailable.
    return [];
  }
}

/** Force a refresh of the provider chain cache (call after admin updates priorities/status). */
export function invalidateProviderChainCache(): void {
  _chainCache = null;
}

/** Live probe: send a 1-token ping to each provider that has a key configured. Returns per-provider status. */
export async function probeAllProviders(): Promise<Array<{ provider: string; ok: boolean; latency_ms: number; status?: number; error?: string }>> {
  const results: Array<{ provider: string; ok: boolean; latency_ms: number; status?: number; error?: string }> = [];
  const enabled = new Set<string>();
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ai_providers")
      .select("code")
      .eq("status", "available");
    if (error) throw error;
    for (const row of data ?? []) enabled.add((row as { code: string }).code);
  } catch {
    // Do not send pings to providers when their paid/free status cannot be verified.
    return [];
  }
  for (const code of await getProviderChain()) {
    let cfg: typeof PROVIDER_DEFAULTS[string];
    try {
      cfg = await resolveProviderConfig(code);
    } catch (error) {
      results.push({ provider: code, ok: false, latency_ms: 0, error: error instanceof Error ? error.message.slice(0, 120) : "invalid_provider" });
      continue;
    }
    const apiKeys = discoverProviderApiKeys(cfg.envKey);
    if (cfg.envKey && apiKeys.length === 0) {
      results.push({ provider: code, ok: false, latency_ms: 0, error: "missing_key" });
      continue;
    }
    const started = Date.now();
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (apiKeys[0]) headers.Authorization = (cfg.authPrefix ?? "Bearer") + " " + apiKeys[0];
      const res = await fetch(cfg.url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: cfg.model,
          messages: [{ role: "user", content: "ping" }],
          max_tokens: 1,
          temperature: 0,
        }),
        signal: AbortSignal.timeout(8000),
      });
      const latency = Date.now() - started;
      results.push({ provider: code, ok: res.ok, latency_ms: latency, status: res.status });
    } catch (e) {
      results.push({ provider: code, ok: false, latency_ms: Date.now() - started, error: (e as Error).message.slice(0, 120) });
    }
  }
  // Persist last-check status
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


export type AiDiagnostics = {
  chain: string[];
  primaryProvider: string | null;
  primaryModel: string | null;
  gatewayKeyConfigured: boolean;
  connection: { ok: boolean; latencyMs: number | null; error: string | null };
  last24h: { success: number; error: number; lastError: string | null; lastErrorAt: string | null };
  checkedAt: string;
};

/** Admin diagnostics: routing, configured model and a live 1-message ping. Never returns secret values. */
export async function diagnoseAi(): Promise<AiDiagnostics> {
  invalidateProviderChainCache();
  const chain = await getProviderChain();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const primary = chain[0] ?? null;
  let primaryModel: string | null = null;
  if (primary) {
    const { data } = await supabaseAdmin.from("ai_providers").select("default_model").eq("code", primary).maybeSingle();
    primaryModel = data?.default_model ?? PROVIDER_DEFAULTS[primary]?.model ?? null;
  }
  const connection: AiDiagnostics["connection"] = { ok: false, latencyMs: null, error: null };
  if (!primary) {
    connection.error = "No enabled provider is eligible to run";
  } else {
    const started = Date.now();
    try {
      await callProviderOnce(primary, { messages: [{ role: "user", content: "ping" }], operation: "admin_diagnostics", maxRetries: 0 }, started);
      connection.ok = true;
      connection.latencyMs = Date.now() - started;
    } catch (e) {
      connection.error = e instanceof AIGatewayError ? `${e.code}${e.status ? ` (${e.status})` : ""}` : "unexpected_error";
    }
  }
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const count = async (status: string) => {
    const { count: c } = await supabaseAdmin.from("ai_gateway_logs").select("id", { count: "exact", head: true }).eq("status", status).gte("created_at", since);
    return c ?? 0;
  };
  const { data: lastErr } = await supabaseAdmin.from("ai_gateway_logs").select("error_message,created_at").eq("status", "error").order("created_at", { ascending: false }).limit(1).maybeSingle();
  return {
    chain,
    primaryProvider: primary,
    primaryModel,
    gatewayKeyConfigured: Boolean(process.env.LOVABLE_API_KEY),
    connection,
    last24h: {
      success: await count("success"),
      error: await count("error"),
      lastError: lastErr?.error_message ? String(lastErr.error_message).replace(/(sk|key|bearer)[-_ ]?[A-Za-z0-9_\-]{8,}/gi, "[redacted]").slice(0, 200) : null,
      lastErrorAt: lastErr?.created_at ?? null,
    },
    checkedAt: new Date().toISOString(),
  };
}
