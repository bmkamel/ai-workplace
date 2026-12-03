import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";

/**
 * BMK Text-to-Speech server function.
 *
 * Uses a server-side independent speech provider to produce AI-generated
 * voices. The model is environment-configurable for provider migrations. Builds an `instructions` string that matches the country dialect
 * (Egyptian, Emirati, Saudi, …) so the interviewer sounds local to the
 * candidate's virtual company.
 *
 * Returns base64-encoded MP3 — the client plays it via a data URI:
 *   new Audio(`data:audio/mpeg;base64,${base64}`).play()
 */

const VOICES = ["alloy", "ash", "ballad", "coral", "echo", "fable", "nova", "onyx", "sage", "shimmer", "verse"] as const;
type Voice = (typeof VOICES)[number];

const TTSInput = z.object({
  text: z.string().min(1).max(4000),
  voice: z.enum(VOICES).default("coral"),
  language: z.enum(["ar", "en"]).default("ar"),
  countryCode: z.string().min(2).max(3).optional(),
  countryName: z.string().max(80).optional(),
  persona: z.enum(["sarah", "bassem", "khaled", "neutral"]).default("neutral"),
});

const ARABIC_DIALECTS: Record<string, string> = {
  EG: "Egyptian Arabic (Cairo accent) — warm, expressive, characteristic Egyptian pronunciation (e.g. ج as g).",
  AE: "Emirati Khaleeji Arabic — calm, refined Gulf accent typical of the UAE.",
  SA: "Saudi Arabic — Najdi/Gulf accent with classical clarity.",
  KW: "Kuwaiti Khaleeji Arabic accent.",
  QA: "Qatari Khaleeji Arabic accent.",
  BH: "Bahraini Khaleeji Arabic accent.",
  OM: "Omani Arabic accent — soft and rhythmic.",
  JO: "Jordanian Levantine Arabic accent.",
  LB: "Lebanese Levantine Arabic accent — light and melodic.",
  SY: "Syrian Levantine Arabic (Damascene) accent.",
  PS: "Palestinian Levantine Arabic accent.",
  IQ: "Iraqi Arabic accent.",
  MA: "Moroccan Darija influenced Modern Standard Arabic — clear and crisp.",
  DZ: "Algerian Arabic accent.",
  TN: "Tunisian Arabic accent.",
  LY: "Libyan Arabic accent.",
  SD: "Sudanese Arabic accent — calm and clear.",
  YE: "Yemeni Arabic accent.",
};

const ENGLISH_ACCENTS: Record<string, string> = {
  US: "Neutral American English accent.",
  GB: "British English (RP) accent.",
  AU: "Australian English accent.",
  IN: "Indian English accent — clear and articulate.",
  EG: "Educated Egyptian English accent — clear, slightly Arabic-tinged.",
  AE: "Gulf-region English accent, professional and clear.",
};

function buildInstructions(opts: { lang: "ar" | "en"; countryCode?: string; countryName?: string; persona: string }): string {
  const personaTone =
    opts.persona === "sarah"
      ? "You are Sarah, a warm and welcoming female HR interviewer. Professional, friendly, encouraging."
      : opts.persona === "bassem"
        ? "You are Bassem, a senior male technical interviewer (CFO-level). Confident, calm, articulate."
        : opts.persona === "khaled"
          ? "You are Khaled, a male finance manager. Practical, measured, slightly formal."
          : "A neutral professional interviewer.";

  const localeHint = opts.lang === "ar"
    ? (opts.countryCode && ARABIC_DIALECTS[opts.countryCode.toUpperCase()])
      ? `Speak the response naturally in ${ARABIC_DIALECTS[opts.countryCode.toUpperCase()]}`
      : "Speak in clear Modern Standard Arabic with a natural human cadence."
    : (opts.countryCode && ENGLISH_ACCENTS[opts.countryCode.toUpperCase()])
      ? `Speak with a ${ENGLISH_ACCENTS[opts.countryCode.toUpperCase()]}`
      : "Speak in clear professional English.";

  return `${personaTone} ${localeHint} Pace: natural conversational speed. Avoid robotic monotone. Pronounce numbers and abbreviations clearly.`;
}

export const synthesizeSpeech = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((i: unknown) => TTSInput.parse(i))
  .handler(async ({ data, context }) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("TTS unavailable: server is not configured.");
    }

    // Voice calls consume the same atomic user/global AI budget as text calls.
    const { reserveAiCall } = await import("@/lib/ai-gateway.server");
    await reserveAiCall((context as { userId?: string }).userId ?? null);

    const instructions = buildInstructions({
      lang: data.language,
      countryCode: data.countryCode,
      countryName: data.countryName,
      persona: data.persona,
    });

    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts-2025-12-15",
        input: data.text,
        voice: data.voice as Voice,
        instructions,
        response_format: "mp3",
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      if (res.status === 429) throw new Error("TTS rate limited. Try again shortly.");
      if (res.status === 402) throw new Error("AI credits exhausted.");
      throw new Error(`TTS failed (${res.status}): ${errText.slice(0, 200)}`);
    }

    const buf = await res.arrayBuffer();
    const base64 = Buffer.from(buf).toString("base64");
    return { audio: base64, mime: "audio/mpeg" as const };
  });
