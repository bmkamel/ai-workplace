import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PROVIDER_DEFAULTS, probeAllProviders, invalidateProviderChainCache, discoverProviderApiKeys } from "./ai-gateway.server";
import { z } from "zod";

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

async function assertAdmin(context: { supabase: { rpc: (...args: never[]) => unknown }; userId: string }): Promise<void> {
  void context.userId;
  const rpc = context.supabase.rpc as unknown as (fn: string) => PromiseLike<{ data: unknown }>;
  const { data: isAdmin } = await rpc("am_i_admin");
  if (!isAdmin) throw new Error("Forbidden");
}

/** Admin-only: returns whether each provider has a key set (env or DB). No values exposed. */
export const getProviderKeyStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderKeyStatus[]> => {
    await assertAdmin(context);
    return Object.entries(PROVIDER_DEFAULTS).map(([code, cfg]) => {
      const inEnv = cfg.envKey ? discoverProviderApiKeys(cfg.envKey).length > 0 : false;
      const configured = !cfg.envKey || inEnv;
      const source: "env" | "db" | "none" = inEnv ? "env" : "none";
      return {
        code,
        envKey: cfg.envKey ?? null,
        configured,
        source,
        free: Boolean(cfg.free),
        signupUrl: cfg.signupUrl ?? null,
        defaultModel: cfg.model,
        baseUrl: cfg.url,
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
