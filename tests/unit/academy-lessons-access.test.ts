import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("academy_lessons access", () => {
  test("no client route reads academy_lessons directly", () => {
    for (const f of walk("src/routes")) {
      expect(readFileSync(f, "utf8"), f).not.toContain('from("academy_lessons")');
    }
  });
  test("lessons served via authenticated server functions", () => {
    const s = readFileSync("src/lib/academy.functions.ts", "utf8");
    expect(s).toContain("getAcademyLessons");
    expect(s).toContain("getAcademyLessonIndex");
    expect(s).toContain("requireSupabaseAuth");
  });
  test("proposed migration revokes direct read from anon and authenticated", () => {
    const sql = readFileSync("db/proposed/0018_lovable_security_findings.sql", "utf8");
    expect(sql).toContain("REVOKE SELECT ON public.academy_lessons FROM anon, authenticated;");
    expect(sql).not.toContain('CREATE POLICY "lessons readable authenticated"');
  });
});
