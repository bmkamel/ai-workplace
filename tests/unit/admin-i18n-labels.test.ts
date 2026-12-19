import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Proper nouns / standard names that stay in English in both UIs.
const ALLOWED_TEXT = new Set([
  "IFRS",
  "IPSAS",
  "GAAP",
  "IFRS for SMEs",
  "IFRS / IPSAS",
  "GitHub",
  "BMK AI Development Studio",
]);

describe("admin pages bilingual labels", () => {
  it("no hardcoded English JSX text or placeholder in admin routes", () => {
    const dir = "src/routes/_authenticated";
    const offenders: string[] = [];
    for (const f of readdirSync(dir).filter((x) => x.startsWith("admin.") && x.endsWith(".tsx"))) {
      const s = readFileSync(join(dir, f), "utf8");
      for (const m of s.matchAll(/>([A-Z][A-Za-z][A-Za-z /&()\-]{1,40})</g)) {
        if (!ALLOWED_TEXT.has(m[1].trim())) offenders.push(`${f}: text "${m[1].trim()}"`);
      }
      for (const m of s.matchAll(/placeholder="([A-Z][^"]*)"/g)) {
        // Currency-code examples (e.g. SAR) are not labels.
        if (/^[A-Z]{3}$/.test(m[1])) continue;
        offenders.push(`${f}: placeholder "${m[1]}"`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
