/**
 * Video language resolution (owner rule): default follows the platform UI
 * language (Arabic UI -> Arabic video, English UI -> English video); the user
 * may override per video with the AR/EN toggle regardless of UI language.
 * Dialect for Arabic follows the chosen country pack.
 */
import type { VideoLanguage } from "@/lib/video-catalog";
export type { VideoLanguage };

export function resolveVideoLanguage(
  uiIsAr: boolean,
  override: VideoLanguage | null,
  available: readonly VideoLanguage[],
): VideoLanguage {
  const wanted = override ?? (uiIsAr ? "ar" : "en");
  if (available.includes(wanted)) return wanted;
  return available[0] ?? wanted;
}
export function toggleVideoLanguage(current: VideoLanguage): VideoLanguage {
  return current === "ar" ? "en" : "ar";
}
/** Voice routing per language + country dialect (see tools/video/LICENCES.md). */
export function voiceFor(lang: VideoLanguage, countryCode?: string | null): { engine: string; voice: string; licence: string } {
  if (lang === "en") return { engine: "kokoro", voice: "af_heart", licence: "Apache-2.0" };
  if (countryCode === "SA") return { engine: "nabra", voice: "Nabra-Saudi-82M", licence: "Apache-2.0" };
  if (countryCode === "EG") return { engine: "nabra", voice: "Nabra-Egyptian (experimental, data licence unclear)", licence: "Apache-2.0 code; data unclear" };
  return { engine: "nabra", voice: "Nabra-82M (MSA, needs tashkeel)", licence: "Apache-2.0" };
}
