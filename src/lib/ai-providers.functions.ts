import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  PROVIDER_DEFAULTS,
  probeAllProviders,
  probeProviderConnection,
  invalidateProviderChainCache,
  type ProviderProbeResult,
} from "./ai-gateway.server";
import { z } from "zod";

export type ProviderKeyStatus = {
  code: string;
  envKey: string | null;
  configured: boolean;
  source: "env" | "db" | "none";
  keyCount: number;
  requiresKey: boolean;
  free: boolean;
  signupUrl: string | null;
  defaultModel: string;
  baseUrl: string;
};

async function assertAdmin(context: { supabase: { rpc: (...args: never[]) => unknown }; userId: string }): Promise<void> {
  void context.userId;
  const rpc = context.supabase.rpc as unknown as (fn: string) => PromiseLike<{ data: unknown }>;
  // Supabase rpc uses the client instance as its receiver; keep that binding intact.
  const { data: isAdmin } = await rpc.call(context.supabase, "am_i_admin");
  if (!isAdmin) throw new Error("Forbidden");
}

/** Admin-only: returns whether each provider has a key set (env or DB). No values exposed. */
export const getProviderKeyStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderKeyStatus[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: dbRows } = await supabaseAdmin.from("ai_provider_keys").select("code");
    const keyCounts = new Map<string, number>();
    for (const row of (dbRows ?? []) as Array<{ code: string }>) {
      keyCounts.set(row.code, (keyCounts.get(row.code) ?? 0) + 1);
    }

    return Object.entries(PROVIDER_DEFAULTS).map(([code, cfg]) => {
      const inEnv = cfg.envKey ? Boolean(process.env[cfg.envKey]) : false;
      const keyCount = keyCounts.get(code) ?? 0;
      const configured = !cfg.envKey || inEnv || keyCount > 0;
      const source: "env" | "db" | "none" = inEnv ? "env" : keyCount > 0 ? "db" : "none";
      return {
        code,
        envKey: cfg.envKey ?? null,
        configured,
        source,
        keyCount,
        requiresKey: Boolean(cfg.envKey),
        free: Boolean(cfg.free),
        signupUrl: cfg.signupUrl ?? null,
        defaultModel: cfg.model,
        baseUrl: cfg.url,
      };
    });
  });

/** Admin-only: append an API key; existing keys for the same provider are preserved. */
export const setProviderKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      code: z.string().min(1),
      apiKey: z.string().min(8).max(4096),
    }).parse(data),
  )
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    if (!PROVIDER_DEFAULTS[data.code]) throw new Error("Unknown provider");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("ai_provider_keys").insert({
      code: data.code,
      api_key: data.apiKey.trim(),
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Could not save provider key");
    return { ok: true };
  });

/** Admin-only: delete every saved key for a provider. Environment keys are unaffected. */
export const deleteProviderKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ code: z.string().min(1) }).parse(data))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("ai_provider_keys").delete().eq("code", data.code);
    if (error) throw new Error("Could not delete provider keys");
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

export type ProviderConnectionTestResult = ProviderProbeResult & {
  model: string;
};

/** Admin-only: test a draft key without saving it, or the currently selected saved/environment key. */
export const testProviderConnection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      code: z.string().min(1),
      draftKey: z.string().max(4096).optional(),
    }).parse(data),
  )
  .handler(async ({ context, data }): Promise<ProviderConnectionTestResult> => {
    await assertAdmin(context);
    const cfg = PROVIDER_DEFAULTS[data.code];
    if (!cfg) throw new Error("Unknown provider");
    const result = await probeProviderConnection(data.code, data.draftKey ?? "");
    return { ...result, model: cfg.model };
  });

/** Admin-only: probe every provider with a 1-token ping; persists last-check status. */
export const runProviderHealthCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const results = await probeAllProviders();
    return { results };
  });
