export type TTSLanguage = "ar" | "en";
export type PanelSpeakerKey = "hr" | "technical" | "finance";

export type ElevenLabsVoiceInfo = {
  voice_id: string;
  name: string;
  category?: string;
  labels?: Record<string, string> | null;
  verified_languages?: Array<{ language?: string; accent?: string; locale?: string }>;
};

const PANEL_SPEAKERS: PanelSpeakerKey[] = ["hr", "technical", "finance"];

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

export function configuredPanelVoiceId(
  config: Record<string, unknown>,
  language: TTSLanguage,
  speaker: PanelSpeakerKey,
): string | null {
  const raw = config.panel_voice_ids;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const localeMap = (raw as Record<string, unknown>)[language];
  if (!localeMap || typeof localeMap !== "object" || Array.isArray(localeMap)) return null;

  const voices = localeMap as Record<string, unknown>;
  const ids = PANEL_SPEAKERS.map((key) => voices[key]).filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
  if (ids.length !== PANEL_SPEAKERS.length || new Set(ids).size !== PANEL_SPEAKERS.length) return null;
  const selected = voices[speaker];
  return typeof selected === "string" && selected.trim() ? selected.trim() : null;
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

function voiceGender(voice: ElevenLabsVoiceInfo): "male" | "female" | null {
  const gender = (voice.labels?.gender ?? "").toLowerCase();
  if (/female|woman|feminine/.test(gender)) return "female";
  if (/male|man|masculine/.test(gender)) return "male";
  return null;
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
  const matches = voices
    .filter(language === "ar" ? isGulfArabicVoice : isEnglishVoice)
    .sort((a, b) => a.voice_id.localeCompare(b.voice_id));
  return matches[0]?.voice_id ?? null;
}

/** Selects one female HR voice and two distinct male voices for a panel. */
export function recommendedPanelVoiceId(
  voices: ElevenLabsVoiceInfo[],
  language: TTSLanguage,
  speaker: PanelSpeakerKey,
): string | null {
  const matches = voices
    .filter(language === "ar" ? isGulfArabicVoice : isEnglishVoice)
    .filter((voice) => voiceGender(voice) === (speaker === "hr" ? "female" : "male"))
    .sort((a, b) => a.voice_id.localeCompare(b.voice_id));

  const index = speaker === "finance" ? 1 : 0;
  return matches[index]?.voice_id ?? null;
}

export function recommendedPanelVoiceIds(
  voices: ElevenLabsVoiceInfo[],
  language: TTSLanguage,
): Record<PanelSpeakerKey, string> | null {
  const selected = {
    hr: recommendedPanelVoiceId(voices, language, "hr"),
    technical: recommendedPanelVoiceId(voices, language, "technical"),
    finance: recommendedPanelVoiceId(voices, language, "finance"),
  };
  const values = Object.values(selected);
  if (values.some((value) => value === null) || new Set(values).size !== PANEL_SPEAKERS.length) {
    return null;
  }
  return selected as Record<PanelSpeakerKey, string>;
}
