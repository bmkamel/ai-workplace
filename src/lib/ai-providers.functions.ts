import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PROVIDER_DEFAULTS } from "./ai-gateway.server";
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
  const rpc = context.supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown }>;
  const { data: isAdmin } = await rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!isAdmin) throw new Error("Forbidden");
}

/** Admin-only: returns whether each provider has a key set (env or DB). No values exposed. */
export const getProviderKeyStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderKeyStatus[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: dbRows } = await supabaseAdmin.from("ai_provider_keys").select("code");
    const dbSet = new Set((dbRows ?? []).map((r: { code: string }) => r.code));

    return Object.entries(PROVIDER_DEFAULTS).map(([code, cfg]) => {
      const inEnv = cfg.envKey ? Boolean(process.env[cfg.envKey]) : false;
      const inDb = dbSet.has(code);
      const configured = !cfg.envKey || inEnv || inDb;
      const source: "env" | "db" | "none" = inEnv ? "env" : inDb ? "db" : "none";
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

/** Admin-only: upsert an API key for a provider into ai_provider_keys. */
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
    const { error } = await supabaseAdmin.from("ai_provider_keys").upsert({
      code: data.code,
      api_key: data.apiKey.trim(),
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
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
