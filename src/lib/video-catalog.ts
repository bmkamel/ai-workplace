/**
 * Video-per-standard/module catalog (pure, unit-tested).
 *
 * Honest state (2026-12-16 audit): 0 embedded educational videos in code;
 * standard_videos rows are admin-entered and their live count is unverified.
 * This module is the plan + data structure: every standard/module gets a plan
 * entry with source/rights fields, and only entries that are `published` with
 * a real URL and documented rights may be shown as available. Everything else
 * renders as an honest "in production" state — never a fake player/placeholder.
 */

export type VideoStatus = "planned" | "in_production" | "published";
export type VideoLanguage = "ar" | "en";

export interface VideoEntry {
  /** Academy slug (e.g. "ifrs") or module scope (e.g. "erp", "office"). */
  scope: string;
  /** Standard code (e.g. "IFRS 16") or module/lesson id. */
  code: string;
  titleAr: string;
  titleEn: string;
  language: VideoLanguage;
  status: VideoStatus;
  /** Real watch/embed URL. Required when published. */
  url?: string;
  provider?: "youtube" | "vimeo" | "mp4" | "other";
  durationSec?: number;
  transcriptAr?: string;
  transcriptEn?: string;
  /** Where the video came from (produced in-house, licensed, official channel…). */
  source?: string;
  /** Rights basis: "owned" | "licensed:<licence>" | "official-embed" … Required when published. */
  rights?: string;
  sortOrder?: number;
}

export interface StandardRef {
  scope: string;
  code: string;
  titleAr: string;
  titleEn: string;
}

/** One planned Arabic-first entry per standard/module (English added later). */
export function buildVideoPlan(standards: readonly StandardRef[], language: VideoLanguage = "ar"): VideoEntry[] {
  return standards.map((s, i) => ({
    scope: s.scope,
    code: s.code,
    titleAr: `شرح ${s.code} — ${s.titleAr}`,
    titleEn: `${s.code} explained — ${s.titleEn}`,
    language,
    status: "planned" as const,
    sortOrder: i,
  }));
}

/** Merge plan with real entries: a real entry (same scope+code+language) wins. */
export function mergeVideoPlan(plan: readonly VideoEntry[], actual: readonly VideoEntry[]): VideoEntry[] {
  const key = (v: VideoEntry) => `${v.scope}|${v.code}|${v.language}`;
  const byKey = new Map(actual.map((v) => [key(v), v]));
  const merged = plan.map((p) => byKey.get(key(p)) ?? p);
  for (const v of actual) if (!plan.some((p) => key(p) === key(v))) merged.push(v);
  return merged;
}

export function validateVideoEntry(v: VideoEntry): string[] {
  const errors: string[] = [];
  if (!v.scope.trim() || !v.code.trim()) errors.push("scope/code required");
  if (v.status === "published") {
    if (!v.url || !/^https:\/\//.test(v.url)) errors.push("published video needs an https url");
    if (!v.source?.trim()) errors.push("published video needs a documented source");
    if (!v.rights?.trim()) errors.push("published video needs a documented rights basis");
    if (!v.durationSec || v.durationSec <= 0) errors.push("published video needs durationSec");
  }
  return errors;
}

export interface VideoCoverage {
  total: number;
  published: number;
  inProduction: number;
  planned: number;
  /** Honest published share, 0–100, one decimal. */
  publishedPct: number;
}

export function videoCoverage(entries: readonly VideoEntry[]): VideoCoverage {
  const published = entries.filter((v) => v.status === "published" && validateVideoEntry(v).length === 0).length;
  const inProduction = entries.filter((v) => v.status === "in_production").length;
  const total = entries.length;
  return {
    total,
    published,
    inProduction,
    planned: total - published - inProduction,
    publishedPct: total === 0 ? 0 : Math.round((published / total) * 1000) / 10,
  };
}

/** UI-language filter: prefer the interface language, fall back to any language. */
export function filterVideosForLanguage<T extends { language?: string | null }>(
  videos: readonly T[],
  isAr: boolean,
): T[] {
  const want = isAr ? "ar" : "en";
  const match = videos.filter((v) => (v.language ?? "ar") === want);
  return match.length > 0 ? match : [...videos];
}

export function formatDuration(durationSec?: number | null): string | null {
  if (!durationSec || durationSec <= 0) return null;
  const m = Math.floor(durationSec / 60);
  const s = Math.round(durationSec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
