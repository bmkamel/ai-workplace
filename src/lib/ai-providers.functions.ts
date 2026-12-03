import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PROVIDER_DEFAULTS, probeAllProviders, invalidateProviderChainCache, discoverProviderApiKeys, providerEnvironmentKey, diagnoseAi } from "./ai-gateway.server";
import { z } from "zod";
import { summarizeAiUsage } from "./ai-analytics";

export type ProviderKeyStatus = {
  code: string;
  envKey: string | null;
  configured: boolean;
  source: "env" | "db" | "none";
  free: boolean;
  signupUrl: string | null;
  defaultModel: string;
  baseUrl: string;
};

export async function assertAdmin(context: { supabase: { rpc: (...args: never[]) => unknown }; userId: string }): Promise<void> {
  void context.userId;
  // Supabase client methods use their receiver; keep the rpc call attached to its client.
  const client = context.supabase as unknown as { rpc: (fn: string) => PromiseLike<{ data: unknown }> };
  const { data: isAdmin } = await client.rpc("am_i_admin");
  if (!isAdmin) throw new Error("Forbidden");
}

/** Admin-only: returns whether each provider has a key set (env or DB). No values exposed. */
export const getProviderKeyStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderKeyStatus[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: providers, error } = await supabaseAdmin
      .from("ai_providers")
      .select("code,base_url,default_model,config")
      .order("priority", { ascending: true });
    if (error) throw new Error("Could not load AI provider configuration");

    return (providers ?? []).map((row) => {
      const known = PROVIDER_DEFAULTS[row.code];
      const config = (row.config ?? {}) as Record<string, unknown>;
      const defaultModel = row.default_model || known?.model || "";
      const envKey = providerEnvironmentKey(row.code, config) ?? null;
      const inEnv = envKey ? discoverProviderApiKeys(envKey).length > 0 : false;
      const configured = envKey ? inEnv : true;
      const freeModels = Array.isArray(config.free_models) ? config.free_models : [];
      const free = (row.code === "openrouter" && defaultModel === "openrouter/free") ||
        (config.cost_policy === "free-only" && freeModels.includes(defaultModel));
      return {
        code: row.code,
        envKey,
        configured,
        source: inEnv ? "env" as const : "none" as const,
        free,
        signupUrl: known?.signupUrl ?? null,
        defaultModel,
        baseUrl: known?.url ?? row.base_url ?? "",
      };
    });
  });

/** Admin-only compatibility endpoint. Plaintext DB key storage is disabled. */
export const setProviderKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ code: z.string().min(1), apiKey: z.string().min(8).max(4096) }).parse(data),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    if (!PROVIDER_DEFAULTS[data.code]) throw new Error("Unknown provider");
    void data.apiKey;
    throw new Error("Provider keys must be configured in the server secret store");
  });

/** Admin-only: delete an API key entry from ai_provider_keys. */
export const deleteProviderKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ code: z.string().min(1) }).parse(data))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("ai_provider_keys").delete().eq("code", data.code);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin-only: update provider priority (lower = tried first in fallback chain). */
export const updateProviderPriority = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ code: z.string().min(1), priority: z.number().int().min(0).max(9999) }).parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("ai_providers")
      .update({ priority: data.priority })
      .eq("code", data.code);
    if (error) throw new Error(error.message);
    invalidateProviderChainCache();
    return { ok: true };
  });

/** Admin-only: update provider status (available|planned|disabled). */
export const updateProviderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      code: z.string().min(1),
      status: z.enum(["available", "planned", "disabled"]),
    }).parse(d),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("ai_providers")
      .update({ status: data.status })
      .eq("code", data.code);
    if (error) throw new Error(error.message);
    invalidateProviderChainCache();
    return { ok: true };
  });

/** Admin-only: probe every provider with a 1-token ping; persists last-check status. */
export const runProviderHealthCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const results = await probeAllProviders();
    return { results };
  });

/** Admin-only: provider, model, connection test and recent failures. No secret values. */
export const getAiDiagnostics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    return diagnoseAi();
  });

/** Admin-only: per-feature AI usage, success/failure and latency over the last N days. */
export const getAiUsageAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ days: z.number().int().min(1).max(90) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - data.days * 86_400_000).toISOString();
    const { data: rows, error } = await supabaseAdmin
      .from("ai_gateway_logs").select("operation,status,latency_ms")
      .gte("created_at", since).order("created_at", { ascending: false }).limit(10000);
    if (error) throw new Error("Could not load AI usage");
    return { days: data.days, sampled: rows?.length ?? 0, features: summarizeAiUsage(rows ?? []) };
  });
