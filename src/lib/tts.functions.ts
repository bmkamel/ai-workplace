import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";
import { requireIntegrationKey } from "@/lib/integration-keys.server";
import { configuredVoiceId } from "@/lib/tts-voice-selection";

const TTSInput = z.object({
  text: z.string().min(1).max(4000),
  language: z.enum(["ar", "en"]).default("ar"),
});

export const synthesizeSpeech = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((i: unknown) => TTSInput.parse(i))
  .handler(async ({ data, context }) => {
    const integration = await requireIntegrationKey("elevenlabs");
    const voiceId = configuredVoiceId(integration.config, data.language);
    if (!voiceId) {
      throw new Error(
        data.language === "ar"
          ? "لا يوجد صوت عربي خليجي محدد. اضبط default_voice_ar_id في إعدادات ElevenLabs."
          : "No English voice is configured. Set default_voice_en_id in ElevenLabs settings.",
      );
    }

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
    for (let index = 0; index < integration.api_keys.length; index++) {
      const apiKey = integration.api_keys[index]!;
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "xi-api-key": apiKey },
        body,
      });
      if (response.ok) break;
      if (response.status === 402) {
        throw new Error("ElevenLabs credits are insufficient; audio generation is paused.");
      }
      if (![401, 403, 429].includes(response.status) || index === integration.api_keys.length - 1) {
        throw new Error(`ElevenLabs TTS failed (${response.status})`);
      }
    }

    if (!response?.ok) throw new Error("ElevenLabs TTS failed.");
    const audio = Buffer.from(await response.arrayBuffer()).toString("base64");
    return { audio, mime: "audio/mpeg" as const };
  });
