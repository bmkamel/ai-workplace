import { describe, it, expect } from "vitest";
import { COUNTRY_PACKS } from "../../src/data/country-packs";
import {
  COUNTRY_VIDEO_LESSON_PLANS,
  getCountryVideoLessonPlans,
} from "../../src/data/country-video-lessons";

// Every section of every country pack has a detailed video lesson
// plan, with honest status: planned, no fake published video.
describe("country video lesson plans", () => {
  it("covers every section of every pack exactly once", () => {
    const expected = COUNTRY_PACKS.reduce((n, p) => n + p.sections.length, 0);
    expect(COUNTRY_VIDEO_LESSON_PLANS).toHaveLength(expected);
    const ids = new Set(COUNTRY_VIDEO_LESSON_PLANS.map((v) => v.id));
    expect(ids.size).toBe(expected);
    for (const pack of COUNTRY_PACKS) {
      expect(getCountryVideoLessonPlans(pack.code)).toHaveLength(pack.sections.length);
    }
  });

  it("is honest: planned status, no video URL, detailed scenes/objectives", () => {
    for (const plan of COUNTRY_VIDEO_LESSON_PLANS) {
      expect(plan.status).toBe("planned");
      expect(plan.videoUrl).toBeNull();
      expect(plan.objectives.length).toBeGreaterThan(0);
      expect(plan.scenes.length).toBeGreaterThanOrEqual(4);
      expect(plan.targetDurationMinutes).toBeGreaterThanOrEqual(4);
      expect(plan.title.ar.length).toBeGreaterThan(0);
      expect(plan.title.en.length).toBeGreaterThan(0);
    }
    // Arab/Gulf first packs are covered like every other pack.
    expect(getCountryVideoLessonPlans("EG")).toHaveLength(6);
    expect(getCountryVideoLessonPlans("AE")).toHaveLength(6);
  });

  it("scripts a worked example into every Egypt/Saudi/UAE section (equal focus)", () => {
    for (const code of ["EG", "SA", "AE"]) {
      const plans = getCountryVideoLessonPlans(code);
      expect(plans).toHaveLength(6);
      for (const plan of plans) {
        // Production record carries the example; the scene narrates it.
        expect(plan.production.workedExample, plan.id).toBeTruthy();
        expect(
          plan.scenes.some((s) => s.en === plan.production.workedExample),
          plan.id,
        ).toBe(true);
        expect(plan.scenes.some((s) => s.ar.includes("مثال النص")), plan.id).toBe(true);
        // Still a plan, never a published video claim.
        expect(plan.production.stage).toBe("planned");
        expect(plan.production.videoUrl).toBeNull();
      }
    }
  });
});
