import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { signJobDetailToken, verifyJobDetailToken } from "@/lib/job-detail-token";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("contact / dev-studio / job-details / training answers", () => {
  test("anonymous contact path never reads admin roles or notifications", () => {
    const s = readFileSync("src/lib/contact.functions.ts", "utf8");
    expect(s).not.toContain('from("user_roles")');
    expect(s).not.toContain('from("notifications")');
    expect(s).toContain("requireSupabaseAuth");
    expect(s).toContain('context.supabase.rpc("am_i_admin")');
  });

  test("dev-studio AI surfaces require the exact admin role row", () => {
    const s = readFileSync("src/lib/dev-studio.functions.ts", "utf8");
    expect(s).not.toContain("am_i_admin");
    expect(s).toContain('.eq("user_id", context.userId)');
    expect(s).toContain('.eq("role", "admin")');
    expect(s.split('.eq("user_id", context.userId)').length - 1).toBeGreaterThanOrEqual(17);
  });

  test("paid job detail token binds the issued id and expires", async () => {
    const token = await signJobDetailToken("secret", "job-123", 1_000);
    await expect(verifyJobDetailToken("secret", "job-123", token, 2_000)).resolves.toBe(true);
    await expect(verifyJobDetailToken("secret", "job-999", token, 2_000)).resolves.toBe(false);
    await expect(verifyJobDetailToken("secret", "job-123", token, Number.MAX_SAFE_INTEGER)).resolves.toBe(false);
    await expect(verifyJobDetailToken("secret", "job-123", undefined, 2_000)).resolves.toBe(false);
  });

  test("job-details verifies the server-issued token before the paid call", () => {
    const s = readFileSync("src/lib/job-details.functions.ts", "utf8");
    expect(s.indexOf("verifyJobDetailToken")).toBeLessThan(s.indexOf("jsearch.p.rapidapi.com/job-details"));
  });

  test("no client component imports answer catalogs", () => {
    const banned = [
      "@/data/mini-challenges",
      "@/data/country-tasks",
      "@/data/company-policies",
      "@/data/country-video-lessons",
    ];
    for (const f of [...walk("src/routes"), ...walk("src/components")]) {
      if (!f.endsWith(".tsx")) continue;
      const s = readFileSync(f, "utf8");
      for (const b of banned) expect(s, `${f} imports ${b}`).not.toContain(b);
    }
  });

  test("public catalogs strip answer fields server-side", () => {
    expect(readFileSync("src/lib/mini-challenges.functions.ts", "utf8")).toContain("getChallengeCatalog");
    expect(readFileSync("src/lib/practice-evidence.functions.ts", "utf8")).toContain("getCountryTasksPublic");
    expect(readFileSync("src/lib/quests.functions.ts", "utf8")).toContain("gradePolicyScenario");
  });
});
