import { describe, expect, it } from "vitest";
import {
  configuredPanelVoiceId,
  configuredVoiceId,
  isEnglishVoice,
  isGulfArabicVoice,
  recommendedPanelVoiceIds,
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


describe("distinct interviewer voice selection", () => {
  const voices = [
    { voice_id: "ar-female", name: "Arabic female", labels: { language: "Arabic", accent: "Saudi", gender: "female" } },
    { voice_id: "ar-male-a", name: "Arabic male A", labels: { language: "Arabic", accent: "Saudi", gender: "male" } },
    { voice_id: "ar-male-b", name: "Arabic male B", labels: { language: "Arabic", accent: "Emirati", gender: "male" } },
    { voice_id: "en-female", name: "English female", labels: { language: "English", accent: "American", gender: "female" } },
    { voice_id: "en-male-a", name: "English male A", labels: { language: "English", accent: "British", gender: "male" } },
    { voice_id: "en-male-b", name: "English male B", labels: { language: "English", accent: "American", gender: "male" } },
  ];

  it("assigns three different Gulf Arabic voices with one female and two male speakers", () => {
    expect(recommendedPanelVoiceIds(voices, "ar")).toEqual({
      hr: "ar-female",
      technical: "ar-male-a",
      finance: "ar-male-b",
    });
  });

  it("assigns distinct English voices by interviewer gender", () => {
    expect(recommendedPanelVoiceIds(voices, "en")).toEqual({
      hr: "en-female",
      technical: "en-male-a",
      finance: "en-male-b",
    });
  });

  it("fails closed if the account does not expose three compatible distinct voices", () => {
    expect(recommendedPanelVoiceIds(voices.slice(0, 2), "ar")).toBeNull();
  });

  it("accepts configured panel voices only when all three IDs are present and unique", () => {
    const config = { panel_voice_ids: { ar: { hr: "f", technical: "m1", finance: "m2" } } };
    expect(configuredPanelVoiceId(config, "ar", "technical")).toBe("m1");
    expect(
      configuredPanelVoiceId(
        { panel_voice_ids: { ar: { hr: "same", technical: "same", finance: "m2" } } },
        "ar",
        "hr",
      ),
    ).toBeNull();
  });
});
