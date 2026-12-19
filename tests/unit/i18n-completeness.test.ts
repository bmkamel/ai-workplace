import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { OFFICE_LESSONS } from "@/data/office-lessons";
import { OFFICE_LESSONS_EN } from "@/data/office-lessons-en";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("Arabic/English completeness", () => {
  it("every office lesson has English objectives, body, example and pitfalls", () => {
    for (const lesson of OFFICE_LESSONS) {
      const en = OFFICE_LESSONS_EN[lesson.id];
      expect(en, lesson.id).toBeTruthy();
      expect(en.objectives.length).toBeGreaterThanOrEqual(3);
      expect(en.body.length).toBeGreaterThan(200);
      expect(en.example.length).toBeGreaterThan(20);
      expect(en.pitfalls.length).toBeGreaterThanOrEqual(2);
      expect(lesson.title_en.length).toBeGreaterThan(3);
      for (const q of lesson.quiz) {
        expect(q.q_en.length).toBeGreaterThan(3);
        expect(q.options_en.length).toBe(q.options_ar.length);
        expect(q.explain_en.length).toBeGreaterThan(10);
        expect(q.explain_ar.length).toBeGreaterThan(3);
      }
    }
  });

  it("translations dictionary has equal ar/en key counts", () => {
    const s = readFileSync("src/i18n/translations.ts", "utf8");
    const idx = s.indexOf("\n  en: {");
    const count = (part: string) => (part.match(/^\s+\w+:/gm) ?? []).length;
    expect(count(s.slice(0, idx))).toBe(count(s.slice(idx)));
  });

  it("bilingual data objects keep ar/en pairs in src/data", () => {
    let ar = 0, en = 0;
    for (const p of walk("src/data").filter((f) => f.endsWith(".ts"))) {
      const s = readFileSync(p, "utf8");
      ar += (s.match(/\bar\s*:/g) ?? []).length;
      en += (s.match(/\ben\s*:/g) ?? []).length;
    }
    // Small tolerance for type declarations / language maps; a growing gap fails.
    expect(Math.abs(ar - en)).toBeLessThanOrEqual(12);
  });
});
