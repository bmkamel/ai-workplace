import { describe, it, expect } from "vitest";
import {
  getLevel, getAllLevels, checkPrerequisites, calculateProgress, recommendNextLevel,
} from "../../src/lib/anfa-programme";
import type { ANFALevel } from "../../src/lib/anfa-programme";

describe("ANFA Programme", () => {
  describe("getLevel", () => {
    it("returns level 1 Foundation", () => {
      const l = getLevel(1);
      expect(l.title_en).toBe("Foundation");
      expect(l.prerequisites).toHaveLength(0);
    });
    it("returns level 10 Master Practitioner", () => {
      const l = getLevel(10);
      expect(l.title_en).toBe("Master Practitioner");
      expect(l.pass_threshold).toBe(85);
    });
  });

  describe("getAllLevels", () => {
    it("returns 10 levels", () => {
      expect(getAllLevels()).toHaveLength(10);
    });
  });

  describe("checkPrerequisites", () => {
    it("level 1 has no prerequisites", () => {
      const { eligible, missing } = checkPrerequisites(1, []);
      expect(eligible).toBe(true);
      expect(missing).toHaveLength(0);
    });
    it("level 2 requires level 1", () => {
      expect(checkPrerequisites(2, []).eligible).toBe(false);
      expect(checkPrerequisites(2, [1]).eligible).toBe(true);
    });
    it("level 9 requires levels 5 and 7", () => {
      const { missing } = checkPrerequisites(9, [1, 2, 3, 4, 5]);
      expect(missing).toContain(7);
    });
  });

  describe("calculateProgress", () => {
    it("returns zero progress with no completions", () => {
      const p = calculateProgress(1, [], {});
      expect(p.modulesComplete).toBe(0);
      expect(p.passed).toBe(false);
    });
    it("detects level completion", () => {
      const p = calculateProgress(1, ["ACC-101", "ACC-102"], { "ACC-101": 80, "ACC-102": 90 });
      expect(p.modulesComplete).toBe(2);
      expect(p.modulesTotal).toBe(2);
      expect(p.averageScore).toBe(85);
      expect(p.passed).toBe(true);
    });
    it("fails if score below threshold", () => {
      const p = calculateProgress(1, ["ACC-101", "ACC-102"], { "ACC-101": 40, "ACC-102": 50 });
      expect(p.passed).toBe(false);
    });
  });

  describe("recommendNextLevel", () => {
    it("recommends level 1 for new learner", () => {
      expect(recommendNextLevel([])).toBe(1);
    });
    it("recommends level 2 after completing 1", () => {
      expect(recommendNextLevel([1])).toBe(2);
    });
    it("skips to eligible level", () => {
      expect(recommendNextLevel([1, 2, 3] as ANFALevel[])).toBe(4);
    });
    it("returns null when all done", () => {
      const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as ANFALevel[];
      expect(recommendNextLevel(all)).toBeNull();
    });
  });
});
