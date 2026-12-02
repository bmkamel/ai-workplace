export type TTSLanguage = "ar" | "en";

export type ElevenLabsVoiceInfo = {
  voice_id: string;
  name: string;
  category?: string;
  labels?: Record<string, string> | null;
  verified_languages?: Array<{ language?: string; accent?: string; locale?: string }>;
};

export function configuredVoiceId(
  config: Record<string, unknown>,
  language: TTSLanguage,
): string | null {
  const key = language === "ar" ? "default_voice_ar_id" : "default_voice_en_id";
  const selected = config[key];
  if (typeof selected === "string" && selected.trim()) return selected.trim();
  if (language === "en") {
    const legacyDefault = config.default_voice_id;
    if (typeof legacyDefault === "string" && legacyDefault.trim()) return legacyDefault.trim();
  }
  return null;
}

function voiceLanguage(voice: ElevenLabsVoiceInfo): string {
  const label = voice.labels?.language ?? "";
  const verified = (voice.verified_languages ?? []).map((item) => item.language ?? "").join(" ");
  return `${label} ${verified}`.toLowerCase();
}

function voiceAccent(voice: ElevenLabsVoiceInfo): string {
  const label = voice.labels?.accent ?? "";
  const verified = (voice.verified_languages ?? [])
    .map((item) => `${item.accent ?? ""} ${item.locale ?? ""}`)
    .join(" ");
  return `${label} ${verified}`.toLowerCase();
}

export function isGulfArabicVoice(voice: ElevenLabsVoiceInfo): boolean {
  const language = voiceLanguage(voice);
  const accent = voiceAccent(voice);
  const isArabic = /(^|[^a-z])ar([^a-z]|$)|arabic/.test(language) || /(^|[^a-z])ar[-_]/.test(accent);
  const isGulf =
    /gulf|khaleeji|saudi|emirati|uae|arabian gulf|kuwait|qatari|bahrain|oman/.test(accent);
  return isArabic && isGulf;
}

export function isEnglishVoice(voice: ElevenLabsVoiceInfo): boolean {
  const language = voiceLanguage(voice);
  return /(^|[^a-z])en([^a-z]|$)|english/.test(language);
}

export function recommendedVoiceId(
  voices: ElevenLabsVoiceInfo[],
  language: TTSLanguage,
): string | null {
  const voice = voices.find(language === "ar" ? isGulfArabicVoice : isEnglishVoice);
  return voice?.voice_id ?? null;
}
