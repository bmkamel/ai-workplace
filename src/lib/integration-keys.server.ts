// Server-only integration configuration. Secret values come from server environment/secret stores, never DB plaintext.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type IntegrationKey = {
  provider: string;
  label: string | null;
  api_key: string | null;
  api_keys: string[];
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

/** Discover the base secret and sequential numbered backups, without ever exposing them to clients. */
export function integrationSecretValues(provider: string, env: Record<string, string | undefined> = process.env): string[] {
  const envName = integrationSecretEnv(provider);
  if (!envName) return [];
  const pattern = new RegExp("^" + envName + "(?:_?(\\d+))?$");
  return Object.keys(env)
    .map((name) => {
      const match = name.match(pattern);
      return match ? { value: env[name]?.trim(), index: match[1] ? Number(match[1]) : 0 } : null;
    })
    .filter((entry): entry is { value: string | undefined; index: number } => entry !== null)
    .sort((a, b) => a.index - b.index)
    .map((entry) => entry.value)
    .filter((value): value is string => Boolean(value))
    .filter((value, index, all) => all.indexOf(value) === index);
}

export function integrationSecretConfigured(provider: string): boolean {
  return integrationSecretValues(provider).length > 0;
}

export async function getIntegrationKey(provider: string): Promise<IntegrationKey | null> {
  const { data, error } = await supabaseAdmin
    .from("integration_keys")
    .select("provider,label,config,enabled")
    .eq("provider", provider)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const api_keys = integrationSecretValues(provider);
  return {
    ...(data as Omit<IntegrationKey, "api_key" | "api_keys">),
    api_key: api_keys[0] ?? null,
    api_keys,
  };
}

export async function requireIntegrationKey(provider: string): Promise<IntegrationKey> {
  const k = await getIntegrationKey(provider);
  if (!k || !k.enabled || k.api_keys.length === 0) {
    const envName = integrationSecretEnv(provider);
    throw new Error(
      `Integration "${provider}" is not configured. Configure ${envName ?? "the server-side secret"} and enable the integration.`,
    );
  }
  return k;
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
