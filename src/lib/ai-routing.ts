/**
 * Free-first AI provider routing (pure, unit-tested).
 *
 * Policy (Bassem, 2026-12-16): free / near-free providers first so quotas and
 * Lovable credits never stall the product; paid gateways are last resort.
 * A provider only enters the chain when a credential is actually configured
 * (env key present or a key row in ai_provider_keys) — otherwise the surface
 * is honestly disabled with a missing_key error instead of faking a reply.
 */

export type ProviderTier = "free" | "trial" | "near_free" | "paid" | "local";

/**
 * Tier per provider code, re-verified 2026-12-17 (docs/free-ai-providers.md).
 * "free" = recurring $0 tier usable in the product. "trial" = $0 but the
 * provider restricts it to prototyping/evaluation/non-commercial use
 * (NVIDIA NIM, Cohere trial keys, SambaNova Preview models, Cerebras $5/30d
 * trial) — excluded from the learner chain unless AI_ALLOW_TRIAL_PROVIDERS=1
 * for internal development/testing. Lovable consumes credits: NOT free.
 * Mistral (no API in Free mode), Together ($15 first purchase) and
 * Hugging Face (no free inference credits) are paid, not free.
 */
export const PROVIDER_TIERS: Record<string, ProviderTier> = {
  gemini: "free", // Google AI Studio free tier (Flash-Lite ~500 req/day)
  cloudflare: "free", // Workers AI 10,000 Neurons/day, existing account
  groq: "free", // 100 req/day, 200k tokens/day per model (cut 2026-12-14)
  openrouter: "free", // :free models, 50 req/day without a purchase
  cerebras: "trial",
  sambanova: "trial",
  cohere: "trial",
  nvidia: "trial",
  deepseek: "near_free",
  hyperbolic: "near_free",
  mistral: "paid",
  together: "paid",
  huggingface: "paid",
  lovable: "paid",
  openai: "paid",
  xai: "paid",
  perplexity: "paid",
  ollama: "local",
};

const TIER_RANK: Record<ProviderTier, number> = { free: 0, trial: 1, near_free: 2, local: 3, paid: 4 };

/** Preferred order inside a tier (quality + Arabic + generous quota first). */
export const FREE_FIRST_ORDER = [
  "gemini",
  "cloudflare",
  "groq",
  "openrouter",
  "cerebras",
  "sambanova",
  "cohere",
  "nvidia",
  "deepseek",
  "hyperbolic",
  "ollama",
  "mistral",
  "together",
  "huggingface",
  "lovable",
  "openai",
  "xai",
  "perplexity",
] as const;

export function providerTier(code: string): ProviderTier {
  return PROVIDER_TIERS[code] ?? "paid";
}

export function isFreeTier(code: string): boolean {
  return providerTier(code) === "free";
}

export interface ChainInput {
  /** Provider codes an admin enabled in ai_providers (priority order), if any. */
  dbChain?: string[];
  /** Codes with a credential actually configured (env or DB key row). */
  configured: ReadonlySet<string> | readonly string[];
  /** Known provider codes (PROVIDER_DEFAULTS keys). */
  known: readonly string[];
  /** Ollama runs on localhost: useless in cloud hosting unless explicitly allowed. */
  allowLocal?: boolean;
  /** Trial/evaluation-only providers: internal dev/testing only, never learners. */
  allowTrial?: boolean;
}

/**
 * Build the fallback chain:
 *  1. only configured, known providers (no key → not in chain, never faked);
 *  2. free tier first, then near-free, local (opt-in), paid last;
 *  3. inside a tier, admin DB priority wins, then FREE_FIRST_ORDER;
 *  4. providers the admin disabled (absent from a non-empty dbChain) stay out,
 *     except that an empty dbChain means "no admin config" → all configured.
 */
export function resolveProviderChain(input: ChainInput): string[] {
  const configured = new Set(input.configured);
  const known = new Set(input.known);
  const dbChain = (input.dbChain ?? []).filter((c) => known.has(c));
  const adminRestricted = dbChain.length > 0;
  const dbRank = new Map(dbChain.map((c, i) => [c, i]));
  const orderRank = new Map<string, number>(FREE_FIRST_ORDER.map((c, i) => [c, i]));

  return [...configured]
    .filter((c) => known.has(c))
    .filter((c) => input.allowLocal || providerTier(c) !== "local")
    .filter((c) => input.allowTrial || providerTier(c) !== "trial")
    .filter((c) => !adminRestricted || dbRank.has(c))
    .sort((a, b) => {
      const tier = TIER_RANK[providerTier(a)] - TIER_RANK[providerTier(b)];
      if (tier !== 0) return tier;
      const db = (dbRank.get(a) ?? 999) - (dbRank.get(b) ?? 999);
      if (db !== 0) return db;
      return (orderRank.get(a) ?? 999) - (orderRank.get(b) ?? 999);
    });
}

/** Env var names that configure each provider (names only — never values). */
export const PROVIDER_ENV_KEYS: Record<string, string[]> = {
  gemini: ["GEMINI_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY"],
  cloudflare: ["CLOUDFLARE_API_TOKEN"],
  groq: ["GROQ_API_KEY"],
  openrouter: ["OPENROUTER_API_KEY"],
  cerebras: ["CEREBRAS_API_KEY"],
  nvidia: ["NVIDIA_API_KEY"],
  mistral: ["MISTRAL_API_KEY"],
  together: ["TOGETHER_API_KEY"],
  sambanova: ["SAMBANOVA_API_KEY"],
  cohere: ["COHERE_API_KEY"],
  huggingface: ["HUGGINGFACE_API_KEY"],
  deepseek: ["DEEPSEEK_API_KEY"],
  hyperbolic: ["HYPERBOLIC_API_KEY"],
  lovable: ["LOVABLE_API_KEY"],
  openai: ["OPENAI_API_KEY"],
  xai: ["XAI_API_KEY"],
  perplexity: ["PERPLEXITY_API_KEY"],
  ollama: [],
};

/** Which providers have an env credential set (presence only, values never read out). */
export function configuredFromEnv(env: Record<string, string | undefined>): Set<string> {
  const out = new Set<string>();
  for (const [code, names] of Object.entries(PROVIDER_ENV_KEYS)) {
    if (names.some((n) => (env[n] ?? "").trim().length > 0)) out.add(code);
  }
  if ((env.AI_ALLOW_OLLAMA ?? "").trim() === "1") out.add("ollama");
  // Workers AI endpoint is account-scoped: token alone cannot call it.
  if (!(env.CLOUDFLARE_ACCOUNT_ID ?? "").trim()) out.delete("cloudflare");
  return out;
}
