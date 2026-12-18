import { describe, it, expect } from "vitest";
import {
  effectiveVideoStage,
  isPublishableVideo,
  videoProductionCoverage,
  videoPublishGaps,
  type VideoProductionRecord,
} from "../../src/lib/video-production";
import {
  COUNTRY_VIDEO_LESSON_PLANS,
  getCountryVideoLessonPlans,
} from "../../src/data/country-video-lessons";
import { COUNTRY_TASKS } from "../../src/data/country-tasks";

const KNOWN = new Set(COUNTRY_TASKS.map((t) => t.id));

const complete: VideoProductionRecord = {
  id: "video-eg-vat",
  stage: "published",
  videoUrl: "https://example.org/eg-vat.mp4",
  durationSec: 480,
  source: "produced in-house",
  rights: "owned",
  transcriptAr: "نص عربي كامل",
  transcriptEn: "Full English transcript",
  captionsAr: "ترجمة عربية",
  captionsEn: "English captions",
  workedExample: "EGP 2,000,000 x 5% = EGP 100,000",
  closingTaskIds: ["country-eg-machinery-vat"],
  reviewer: "SME reviewer",
  reviewedAt: "2026-12-18",
  watermark: true,
};

describe("IR-13 video production gate", () => {
  it("publishes only a complete record", () => {
    expect(videoPublishGaps(complete, KNOWN)).toEqual([]);
    expect(isPublishableVideo(complete, KNOWN)).toBe(true);
    expect(effectiveVideoStage(complete, KNOWN)).toBe("published");
  });

  it("names every gap and never reports an incomplete claim as published", () => {
    for (const field of [
      "videoUrl",
      "durationSec",
      "source",
      "rights",
      "transcriptAr",
      "transcriptEn",
      "captionsAr",
      "captionsEn",
      "workedExample",
      "reviewer",
      "reviewedAt",
    ] as const) {
      const broken = { ...complete, [field]: null };
      expect(videoPublishGaps(broken, KNOWN)).toContain(field);
      expect(effectiveVideoStage(broken, KNOWN)).toBe("reviewed");
    }
    expect(
      videoPublishGaps({ ...complete, watermark: false }, KNOWN),
    ).toContain("watermark");
    expect(
      videoPublishGaps({ ...complete, closingTaskIds: [] }, KNOWN),
    ).toContain("closingTaskIds");
    expect(
      videoPublishGaps(
        { ...complete, closingTaskIds: ["country-xx-fake"] },
        KNOWN,
      ),
    ).toContain("unknown closing task country-xx-fake");
    expect(
      videoPublishGaps(
        { ...complete, videoUrl: "http://example.org/x.mp4" },
        KNOWN,
      ),
    ).toContain("videoUrl");
  });

  it("country plans are honest: planned, unpublished, tasks really linked", () => {
    const coverage = videoProductionCoverage(
      COUNTRY_VIDEO_LESSON_PLANS.map((p) => p.production),
      KNOWN,
    );
    expect(coverage.published).toBe(0);
    expect(coverage.publishedPct).toBe(0);
    expect(coverage.total).toBe(COUNTRY_VIDEO_LESSON_PLANS.length);
    expect(coverage.withClosingTask).toBeGreaterThan(0);
    expect(coverage.withClosingTask).toBeLessThan(coverage.total);
    for (const plan of COUNTRY_VIDEO_LESSON_PLANS) {
      expect(plan.production.stage).toBe("planned");
      expect(plan.production.videoUrl).toBeNull();
      expect(plan.closingTaskIds).toEqual(plan.production.closingTaskIds);
      for (const id of plan.closingTaskIds) {
        const task = COUNTRY_TASKS.find((t) => t.id === id)!;
        expect(task.countryCode).toBe(plan.countryCode);
        expect(task.sourceSectionId).toBe(plan.sectionId);
      }
    }
    // Egypt/UAE deep-focus sections close with real graded tasks.
    const egVat = getCountryVideoLessonPlans("EG").find(
      (p) => p.sectionId === "vat",
    )!;
    expect(egVat.closingTaskIds).toContain("country-eg-machinery-vat");
    const aePayroll = getCountryVideoLessonPlans("AE").find(
      (p) => p.sectionId === "payroll",
    )!;
    expect(aePayroll.closingTaskIds).toContain("country-ae-gpssa-gov-support");
    expect(aePayroll.production.workedExample).toContain("GPSSA");
  });
});
