import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PROVIDER_DEFAULTS } from "./ai-gateway.server";

export type ProviderKeyStatus = {
  code: string;
  envKey: string | null;
  configured: boolean;
  free: boolean;
  signupUrl: string | null;
  defaultModel: string;
  baseUrl: string;
};

/** Admin-only: returns whether each provider's API key env var is set (no values exposed). */
export const getProviderKeyStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderKeyStatus[]> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    return Object.entries(PROVIDER_DEFAULTS).map(([code, cfg]) => ({
      code,
      envKey: cfg.envKey ?? null,
      configured: cfg.envKey ? Boolean(process.env[cfg.envKey]) : true,
      free: Boolean(cfg.free),
      signupUrl: cfg.signupUrl ?? null,
      defaultModel: cfg.model,
      baseUrl: cfg.url,
    }));
  });
