/**
 * IR-13 video production gate (pure, unit-tested).
 *
 * A lesson plan is not a video. Stages are distinct and never collapsed:
 * planned (script outline) -> scripted -> rendered -> reviewed -> published.
 * `published` is only reachable when every acceptance item below is present:
 * a real https URL, documented source and rights, duration, Arabic and
 * English transcripts, Arabic and English captions, a worked example, at
 * least one linked graded task, and a named reviewer with a review date.
 * Anything missing keeps the lesson unpublished and the gap is named, so
 * coverage reporting can never count a plan as a watchable video.
 */

export type VideoProductionStage =
  | "planned"
  | "scripted"
  | "rendered"
  | "reviewed"
  | "published";

export interface VideoProductionRecord {
  id: string;
  stage: VideoProductionStage;
  /** Real watch/embed URL. Required only at published. */
  videoUrl?: string | null;
  durationSec?: number | null;
  /** Where the video came from (produced in-house, licensed, official…). */
  source?: string | null;
  /** Rights basis: "owned" | "licensed:<licence>" | "official-embed" … */
  rights?: string | null;
  transcriptAr?: string | null;
  transcriptEn?: string | null;
  captionsAr?: string | null;
  captionsEn?: string | null;
  /** Scripted numeric worked example shown in the lesson. */
  workedExample?: string | null;
  /** Graded task ids the lesson closes with; must exist in the task bank. */
  closingTaskIds: string[];
  reviewer?: string | null;
  reviewedAt?: string | null;
  /** BMK watermark burned into every frame (owner production standard). */
  watermark?: boolean;
}

const present = (v?: string | null): boolean => !!v && v.trim().length > 0;

/** Named gaps that block publication; empty array means publishable. */
export function videoPublishGaps(
  record: VideoProductionRecord,
  knownTaskIds: ReadonlySet<string>,
): string[] {
  const gaps: string[] = [];
  if (!record.videoUrl || !/^https:\/\//.test(record.videoUrl))
    gaps.push("videoUrl");
  if (!record.durationSec || record.durationSec <= 0) gaps.push("durationSec");
  if (!present(record.source)) gaps.push("source");
  if (!present(record.rights)) gaps.push("rights");
  if (!present(record.transcriptAr)) gaps.push("transcriptAr");
  if (!present(record.transcriptEn)) gaps.push("transcriptEn");
  if (!present(record.captionsAr)) gaps.push("captionsAr");
  if (!present(record.captionsEn)) gaps.push("captionsEn");
  if (!present(record.workedExample)) gaps.push("workedExample");
  if (record.closingTaskIds.length === 0) gaps.push("closingTaskIds");
  for (const id of record.closingTaskIds)
    if (!knownTaskIds.has(id)) gaps.push(`unknown closing task ${id}`);
  if (!present(record.reviewer)) gaps.push("reviewer");
  if (!present(record.reviewedAt)) gaps.push("reviewedAt");
  if (record.watermark !== true) gaps.push("watermark");
  return gaps;
}

export function isPublishableVideo(
  record: VideoProductionRecord,
  knownTaskIds: ReadonlySet<string>,
): boolean {
  return videoPublishGaps(record, knownTaskIds).length === 0;
}

/**
 * Honest stage: a record claiming `published` without passing the gate is
 * reported at the highest stage its evidence actually supports, never as
 * published.
 */
export function effectiveVideoStage(
  record: VideoProductionRecord,
  knownTaskIds: ReadonlySet<string>,
): VideoProductionStage {
  if (record.stage !== "published") return record.stage;
  return isPublishableVideo(record, knownTaskIds) ? "published" : "reviewed";
}

export interface VideoProductionCoverage {
  total: number;
  published: number;
  /** Lessons with at least one real linked graded closing task. */
  withClosingTask: number;
  /** Honest published share, 0–100, one decimal. */
  publishedPct: number;
}

export function videoProductionCoverage(
  records: readonly VideoProductionRecord[],
  knownTaskIds: ReadonlySet<string>,
): VideoProductionCoverage {
  const published = records.filter(
    (r) => effectiveVideoStage(r, knownTaskIds) === "published",
  ).length;
  const withClosingTask = records.filter((r) =>
    r.closingTaskIds.some((id) => knownTaskIds.has(id)),
  ).length;
  return {
    total: records.length,
    published,
    withClosingTask,
    publishedPct:
      records.length === 0
        ? 0
        : Math.round((published / records.length) * 1000) / 10,
  };
}
