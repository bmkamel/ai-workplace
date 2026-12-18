// Admin CRUD for integration_keys + feature server fns gated by admin/auth.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  void ctx.userId;
  const { data, error } = await ctx.supabase.rpc("am_i_admin");
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

// --- ADMIN: list (returns masked api_key) ---
export const listIntegrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("integration_keys")
      .select("id,provider,label,api_key,config,enabled,updated_at")
      .order("provider");
    if (error) throw new Error(error.message);
    return (data ?? []).map((r: any) => ({
      ...r,
      api_key_masked: r.api_key ? `${r.api_key.slice(0, 4)}…${r.api_key.slice(-4)}` : null,
      api_key: undefined,
    }));
  });

// --- ADMIN: upsert ---
const UpsertSchema = z.object({
  provider: z.string().min(1),
  label: z.string().optional().nullable(),
  api_key: z.string().optional().nullable(),
  config: z.record(z.unknown()).optional(),
  enabled: z.boolean().optional(),
});
export const upsertIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpsertSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch = {
      updated_by: context.userId,
      ...(data.label !== undefined ? { label: data.label } : {}),
      ...(data.api_key !== undefined && data.api_key !== "" ? { api_key: data.api_key } : {}),
      ...(data.config !== undefined ? { config: data.config as any } : {}),
      ...(data.enabled !== undefined ? { enabled: data.enabled } : {}),
    };
    const { error } = await supabaseAdmin
      .from("integration_keys")
      .update(patch)
      .eq("provider", data.provider);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const REALTIME_INSTRUCTIONS = {
  ar: "أنت مُحاوِر مالي خبير في منصة BMK. تحدّث بلهجة عربية مهنية. اسأل سؤالاً مهنياً واحداً، استمع، علّق باختصار، ثم اطرح السؤال التالي.",
  en: "You are a senior finance interviewer for BMK. Ask one professional question at a time, listen, give brief feedback, then continue.",
} as const;

// --- USER: mint ephemeral OpenAI Realtime session token for WebRTC ---
export const createRealtimeSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    // Caller-supplied instructions are not accepted: the interviewer prompt is fixed server-side.
    z.object({ lang: z.enum(["ar", "en"]).optional() }).strip().parse(d ?? {}),
  )
  .handler(async ({ data }) => {
    const { requireIntegrationKey } = await import("@/lib/integration-keys.server");
    const k = await requireIntegrationKey("openai_realtime");
    const cfg = k.config as { model?: string; voice?: string };
    const res = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${k.api_key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: cfg.model ?? "gpt-4o-realtime-preview-2024-12-17",
        voice: cfg.voice ?? "alloy",
        instructions: REALTIME_INSTRUCTIONS[data.lang ?? "en"],
      }),
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`OpenAI Realtime session failed (${res.status}): ${t.slice(0, 300)}`);
    }
    const json = (await res.json()) as {
      client_secret?: { value: string; expires_at: number };
      model?: string;
    };
    if (!json.client_secret?.value) throw new Error("No client_secret returned");
    return {
      client_secret: json.client_secret.value,
      expires_at: json.client_secret.expires_at,
      model: json.model ?? cfg.model,
    };
  });

// --- USER: ElevenLabs Voice Cloning TTS (binary -> base64 to keep DTO simple) ---
export const synthesizeClonedVoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        text: z.string().min(1).max(5000),
        voice_id: z.string().min(1).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { rateLimit } = await import("@/lib/rate-limit");
    if (!rateLimit(`tts:${context.userId}`, 10, 60 * 60 * 1000)) throw new Error("rate_limited");
    const { requireIntegrationKey } = await import("@/lib/integration-keys.server");
    const k = await requireIntegrationKey("elevenlabs");
    const cfg = k.config as { default_voice_id?: string; model_id?: string; allowed_voice_ids?: string[] };
    const allowed = new Set([cfg.default_voice_id ?? "JBFqnCBsd6RMkjVDRZzb", ...(cfg.allowed_voice_ids ?? [])]);
    const voiceId = data.voice_id && allowed.has(data.voice_id) ? data.voice_id : (cfg.default_voice_id ?? "JBFqnCBsd6RMkjVDRZzb");
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "xi-api-key": k.api_key!, "Content-Type": "application/json" },
        body: JSON.stringify({
          text: data.text,
          model_id: cfg.model_id ?? "eleven_multilingual_v2",
          voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.4, use_speaker_boost: true },
        }),
      },
    );
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`ElevenLabs TTS failed (${res.status}): ${t.slice(0, 300)}`);
    }
    const buf = await res.arrayBuffer();
    return { mime: "audio/mpeg", base64: Buffer.from(buf).toString("base64") };
  });

// --- USER: List ElevenLabs voices (so admin/user can pick a cloned voice) ---
export const listElevenLabsVoices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { requireIntegrationKey } = await import("@/lib/integration-keys.server");
    const k = await requireIntegrationKey("elevenlabs");
    const res = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": k.api_key! },
    });
    if (!res.ok) throw new Error(`ElevenLabs voices failed (${res.status})`);
    const json = (await res.json()) as { voices: Array<{ voice_id: string; name: string; category?: string }> };
    return json.voices?.map((v) => ({ voice_id: v.voice_id, name: v.name, category: v.category })) ?? [];
  });

// --- USER: Mint NFT certificate (must reference a certificate owned by the caller) ---
export const mintCertificateNFT = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        certificate_id: z.string().uuid(),
        image_url: z.string().url().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getIntegrationKey } = await import("@/lib/integration-keys.server");

    // Verify the caller actually owns the referenced certificate. This is the
    // only source of truth for `title` / `recipient_name` / `issued_at` — client
    // cannot forge them.
    const { data: cert, error: certErr } = await context.supabase
      .from("certificates")
      .select("id,user_id,title_en,recipient_name,issued_at,reference_no")
      .eq("id", data.certificate_id)
      .maybeSingle();
    if (certErr) throw new Error(certErr.message);
    if (!cert || cert.user_id !== context.userId) {
      throw new Error("Certificate not found or not owned by caller");
    }

    // Prevent duplicate mints for the same certificate.
    const { data: existingMint } = await supabaseAdmin
      .from("nft_certificates")
      .select("id")
      .eq("certificate_id", cert.id)
      .maybeSingle();
    if (existingMint) throw new Error("NFT already minted for this certificate");

    const pinata = await getIntegrationKey("ipfs_pinata");
    const polygon = await getIntegrationKey("polygon");

    const metadata = {
      name: cert.title_en,
      description: `BMK verified professional simulation certificate for ${cert.recipient_name}`,
      image: data.image_url ?? null,
      attributes: [
        { trait_type: "Recipient", value: cert.recipient_name },
        { trait_type: "Reference", value: cert.reference_no },
        { trait_type: "Issued", value: cert.issued_at ?? new Date().toISOString() },
        { trait_type: "Issuer", value: "BMK Enterprise Career Simulation Platform" },
      ],
    };

    // 1) Record the request immediately (pending)
    const { data: row, error: insErr } = await supabaseAdmin
      .from("nft_certificates")
      .insert({
        user_id: context.userId,
        certificate_id: cert.id,
        chain: (polygon?.config as any)?.chain ?? "polygon-amoy",
        metadata,
        status: "pending",
      })
      .select("id")
      .single();
    if (insErr) throw new Error(insErr.message);

    // 2) Pin metadata to IPFS if Pinata configured
    let metadata_uri: string | null = null;
    if (pinata?.enabled && pinata.api_key) {
      try {
        const pin = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${pinata.api_key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            pinataContent: metadata,
            pinataMetadata: { name: `bmk-cert-${row.id}` },
          }),
        });
        if (pin.ok) {
          const pj = (await pin.json()) as { IpfsHash: string };
          metadata_uri = `ipfs://${pj.IpfsHash}`;
        }
      } catch (e) {
        // soft-fail; we still record the cert as queued
      }
    }

    const final_status = polygon?.enabled && polygon.api_key ? "queued_for_mint" : "metadata_only";

    await supabaseAdmin
      .from("nft_certificates")
      .update({
        metadata_uri,
        status: final_status,
        contract_address: (polygon?.config as any)?.contract_address ?? null,
      })
      .eq("id", row.id);

    return {
      id: row.id,
      status: final_status,
      metadata_uri,
      note:
        final_status === "metadata_only"
          ? "Metadata pinned. On-chain mint will run once a Polygon wallet/contract is configured."
          : "Queued for on-chain mint on Polygon.",
    };
  });
