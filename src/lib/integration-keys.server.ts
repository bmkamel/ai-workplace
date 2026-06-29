// Server-only access to admin-managed integration keys.
// Never import this from route or *.functions.ts module scope; load inside handlers.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type IntegrationKey = {
  provider: string;
  label: string | null;
  api_key: string | null;
  config: Record<string, unknown>;
  enabled: boolean;
};

export async function getIntegrationKey(provider: string): Promise<IntegrationKey | null> {
  const { data, error } = await supabaseAdmin
    .from("integration_keys")
    .select("provider,label,api_key,config,enabled")
    .eq("provider", provider)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as IntegrationKey | null) ?? null;
}

export async function requireIntegrationKey(provider: string): Promise<IntegrationKey> {
  const k = await getIntegrationKey(provider);
  if (!k || !k.enabled || !k.api_key) {
    throw new Error(
      `Integration "${provider}" is not configured. An admin must add the API key from /admin/integrations.`,
    );
  }
  return k;
}
