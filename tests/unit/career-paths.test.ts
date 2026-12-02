import { describe, it, expect } from "vitest";
import { recommendTrack, getCareerPath, CAREER_PATHS } from "@/lib/career-paths";

describe("career paths", () => {
  it("recommends audit track for audit competencies", () => {
    expect(recommendTrack(["audit_basics", "sampling", "risk_assessment"])).toBe("audit");
  });

  it("recommends accounting by default for empty competencies", () => {
    expect(recommendTrack([])).toBe("accounting");
  });

  it("all career paths have at least 3 milestones", () => {
    for (const path of CAREER_PATHS) {
      expect(path.milestones.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("getCareerPath returns undefined for unknown track", () => {
    expect(getCareerPath("unknown" as any)).toBeUndefined();
  });
});
