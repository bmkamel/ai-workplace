import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";
import { requireIntegrationKey } from "@/lib/integration-keys.server";
import {
  configuredPanelVoiceId,
  configuredVoiceId,
  recommendedPanelVoiceId,
  recommendedVoiceId,
  type ElevenLabsVoiceInfo,
  type PanelSpeakerKey,
  type TTSLanguage,
} from "@/lib/tts-voice-selection";

const TTSInput = z.object({
  text: z.string().min(1).max(4000),
  language: z.enum(["ar", "en"]).default("ar"),
  speakerKey: z.enum(["hr", "technical", "finance"]).optional(),
});

type ElevenLabsIntegration = {
  api_keys: string[];
  config: Record<string, unknown>;
};

type ElevenLabsSubscription = {
  tier?: string;
  allowed_to_extend_character_limit?: boolean;
  can_extend_character_limit?: boolean;
  max_credit_limit_extension?: number | "unlimited" | null;
};

async function freeOnlyApiKeys(apiKeys: string[]): Promise<string[]> {
  const freeKeys: string[] = [];
  for (const apiKey of apiKeys) {
    const response = await fetch("https://api.elevenlabs.io/v1/user/subscription", {
      headers: { "xi-api-key": apiKey },
    });
    if (!response.ok) {
      if ([401, 403, 429].includes(response.status)) continue;
      throw new Error(`ElevenLabs free-tier check failed (${response.status}); no speech was generated.`);
    }

    const subscription = (await response.json()) as ElevenLabsSubscription;
    const extension = subscription.max_credit_limit_extension;
    // Current ElevenLabs docs define 0 as usage-based billing disabled.
    // Require explicit Free tier and explicit disabled-overage metadata.
    const overagesDisabled =
      extension === 0 &&
      subscription.can_extend_character_limit === false &&
      subscription.allowed_to_extend_character_limit !== true;
    if (subscription.tier?.toLowerCase() === "free" && overagesDisabled) freeKeys.push(apiKey);
  }

  if (freeKeys.length === 0) {
    throw new Error("No ElevenLabs key is confirmed as Free-only; no speech was generated.");
  }
  return freeKeys;
}
async function availableVoices(integration: ElevenLabsIntegration): Promise<ElevenLabsVoiceInfo[]> {
  for (let index = 0; index < integration.api_keys.length; index++) {
    const apiKey = integration.api_keys[index]!;
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": apiKey },
    });
    if (response.ok) {
      const result = (await response.json()) as { voices?: ElevenLabsVoiceInfo[] };
      return result.voices ?? [];
    }
    if (![401, 403, 429].includes(response.status) || index === integration.api_keys.length - 1) {
      throw new Error(`ElevenLabs voice discovery failed (${response.status})`);
    }
  }
  return [];
}

async function selectVoiceId(
  integration: ElevenLabsIntegration,
  language: TTSLanguage,
  speakerKey?: PanelSpeakerKey,
): Promise<string> {
  if (speakerKey) {
    const configured = configuredPanelVoiceId(integration.config, language, speakerKey);
    if (configured) return configured;
    const voices = await availableVoices(integration);
    const selected = recommendedPanelVoiceId(voices, language, speakerKey);
    if (selected) return selected;
    throw new Error(
      language === "ar"
        ? "لا تتوفر أصوات عربية خليجية موثقة ومختلفة للجنة. يلزم صوت نسائي وصوتان رجاليان، أو ضبط panel_voice_ids."
        : "Three distinct verified English voices are required for the panel: one female and two male, or set panel_voice_ids.",
    );
  }

  const configured = configuredVoiceId(integration.config, language);
  if (configured) return configured;
  const voices = await availableVoices(integration);
  const selected = recommendedVoiceId(voices, language);
  if (selected) return selected;
  throw new Error(
    language === "ar"
      ? "لا يوجد صوت عربي خليجي موثق في مكتبة ElevenLabs."
      : "No verified English voice is available in the ElevenLabs account.",
  );
}

const PANEL_GATEWAY_VOICES = { hr: "nova", technical: "onyx", finance: "echo" } as const;

async function gatewaySpeech(
  data: z.infer<typeof TTSInput>,
  userId: string | null,
): Promise<{ audio: string; mime: "audio/mpeg" }> {
  const { reserveAiCall } = await import("@/lib/ai-gateway.server");
  await reserveAiCall(userId);
  const { generateSpeech } = await import("@lovable.dev/ai-gateway");
  const result = await generateSpeech({
    model: "openai/gpt-4o-mini-tts",
    input: data.text,
    voice: data.speakerKey ? PANEL_GATEWAY_VOICES[data.speakerKey] : data.language === "ar" ? "nova" : "alloy",
    instructions:
      data.language === "ar"
        ? "Speak natural, clear Gulf Arabic in a warm professional tone."
        : "Speak clear, warm, professional English.",
    response_format: "mp3",
  });
  const audio = Buffer.from(await (await result.blob()).arrayBuffer()).toString("base64");
  return { audio, mime: "audio/mpeg" };
}

export const synthesizeSpeech = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((i: unknown) => TTSInput.parse(i))
  .handler(async ({ data, context }) => {
    let integration: ElevenLabsIntegration;
    try {
      integration = (await requireIntegrationKey("elevenlabs")) as ElevenLabsIntegration;
    } catch {
      // ElevenLabs not configured: fall back to Lovable AI speech (workspace credits).
      return gatewaySpeech(data, (context as { userId?: string }).userId ?? null);
    }
    // Only keys positively verified as free with overages disabled are used.
    const freeIntegration = { ...integration, api_keys: await freeOnlyApiKeys(integration.api_keys) };
    const voiceId = await selectVoiceId(freeIntegration, data.language, data.speakerKey);

    // Voice calls consume the same atomic user/global AI budget as text calls.
    const { reserveAiCall } = await import("@/lib/ai-gateway.server");
    await reserveAiCall((context as { userId?: string }).userId ?? null);

    const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;
    const body = JSON.stringify({
      text: data.text,
      model_id:
        typeof integration.config.model_id === "string"
          ? integration.config.model_id
          : "eleven_multilingual_v2",
      voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.4, use_speaker_boost: true },
    });

    let response: Response | null = null;
    let freeCreditsExhausted = false;
    for (let index = 0; index < freeIntegration.api_keys.length; index++) {
      const apiKey = freeIntegration.api_keys[index]!;
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "xi-api-key": apiKey },
        body,
      });
      if (response.ok) break;
      if (response.status === 402) {
        freeCreditsExhausted = true;
        continue;
      }
      if (![401, 403, 429].includes(response.status) || index === freeIntegration.api_keys.length - 1) {
        throw new Error(`ElevenLabs TTS failed (${response.status})`);
      }
    }

    if (!response?.ok) {
      if (freeCreditsExhausted) {
        throw new Error("All verified ElevenLabs Free keys are out of credits; audio generation is paused.");
      }
      throw new Error("ElevenLabs TTS failed.");
    }
    const audio = Buffer.from(await response.arrayBuffer()).toString("base64");
    return { audio, mime: "audio/mpeg" as const };
  });
