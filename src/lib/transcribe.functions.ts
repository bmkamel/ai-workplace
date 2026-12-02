import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";

const Input = z.object({
  audioBase64: z.string().min(1),
  mime: z.string().min(1), // e.g. audio/webm, audio/mp4, audio/wav
  language: z.enum(["ar", "en"]).optional(),
});

const EXT_BY_MIME: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/aac": "aac",
  "audio/m4a": "m4a",
};

export const transcribeAudio = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((i: unknown) => Input.parse(i))
  .handler(async ({ data, context }) => {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("Transcription is not configured on the server.");

    // Voice calls consume the same atomic user/global AI budget as text calls.
    const { reserveAiCall } = await import("@/lib/ai-gateway.server");
    await reserveAiCall((context as { userId?: string }).userId ?? null);

    const baseMime = data.mime.split(";")[0].trim().toLowerCase();
    const ext = EXT_BY_MIME[baseMime] ?? "webm";

    // base64 → Uint8Array (works in workerd / Node)
    const bin = atob(data.audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (bytes.length < 1024) {
      throw new Error("Recording too short. Please try again.");
    }

    const form = new FormData();
    form.append("model", process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-transcribe");
    form.append("file", new Blob([bytes], { type: baseMime }), `audio.${ext}`);
    if (data.language) form.append("language", data.language);

    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Transcription failed (${res.status}): ${txt.slice(0, 200)}`);
    }
    const json = (await res.json()) as { text?: string };
    return { text: json.text ?? "" };
  });
