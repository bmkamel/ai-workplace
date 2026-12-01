// Server-only integration configuration. Secret values come from server environment/secret stores, never DB plaintext.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type IntegrationKey = {
  provider: string;
  label: string | null;
  api_key: string | null;
  config: Record<string, unknown>;
  enabled: boolean;
};

const SECRET_ENV_BY_PROVIDER: Record<string, string> = {
  openai_realtime: "OPENAI_API_KEY",
  elevenlabs: "ELEVENLABS_API_KEY",
  ipfs_pinata: "PINATA_JWT",
  polygon: "POLYGON_PRIVATE_KEY",
};

export function integrationSecretEnv(provider: string): string | null {
  return SECRET_ENV_BY_PROVIDER[provider] ?? null;
}

export function integrationSecretConfigured(provider: string): boolean {
  const envName = integrationSecretEnv(provider);
  return envName ? Boolean(process.env[envName]) : false;
}

export async function getIntegrationKey(provider: string): Promise<IntegrationKey | null> {
  const { data, error } = await supabaseAdmin
    .from("integration_keys")
    .select("provider,label,config,enabled")
    .eq("provider", provider)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const envName = integrationSecretEnv(provider);
  return {
    ...(data as Omit<IntegrationKey, "api_key">),
    api_key: envName ? process.env[envName] ?? null : null,
  };
}

export async function requireIntegrationKey(provider: string): Promise<IntegrationKey> {
  const k = await getIntegrationKey(provider);
  if (!k || !k.enabled || !k.api_key) {
    const envName = integrationSecretEnv(provider);
    throw new Error(
      `Integration "${provider}" is not configured. Configure ${envName ?? "the server-side secret"} and enable the integration.`,
    );
  }
  return k;
}
