import { describe, expect, it } from "vitest";
import {
  configuredVoiceId,
  isEnglishVoice,
  isGulfArabicVoice,
  recommendedVoiceId,
} from "@/lib/tts-voice-selection";

describe("language-aware ElevenLabs voice selection", () => {
  it("requires a specifically configured Arabic voice instead of falling back to an English voice", () => {
    expect(configuredVoiceId({ default_voice_id: "legacy-english" }, "ar")).toBeNull();
    expect(configuredVoiceId({ default_voice_ar_id: "gulf-arabic" }, "ar")).toBe("gulf-arabic");
  });

  it("prefers the English-specific voice and supports the legacy English setting", () => {
    expect(
      configuredVoiceId(
        { default_voice_id: "legacy", default_voice_en_id: "english" },
        "en",
      ),
    ).toBe("english");
    expect(configuredVoiceId({ default_voice_id: "legacy" }, "en")).toBe("legacy");
  });

  it("matches only Arabic voices identified with a Gulf-region accent", () => {
    const gulfVoice = {
      voice_id: "saudi-voice",
      name: "Saudi voice",
      labels: { language: "Arabic", accent: "Saudi Arabia" },
    };
    const englishVoice = {
      voice_id: "english-voice",
      name: "English voice",
      labels: { language: "English", accent: "American" },
    };
    expect(isGulfArabicVoice(gulfVoice)).toBe(true);
    expect(isGulfArabicVoice(englishVoice)).toBe(false);
    expect(recommendedVoiceId([englishVoice, gulfVoice], "ar")).toBe("saudi-voice");
  });

  it("selects English voices from their language metadata", () => {
    const voice = {
      voice_id: "english-voice",
      name: "English voice",
      verified_languages: [{ language: "en", accent: "american", locale: "en-US" }],
    };
    expect(isEnglishVoice(voice)).toBe(true);
    expect(recommendedVoiceId([voice], "en")).toBe("english-voice");
  });
});
