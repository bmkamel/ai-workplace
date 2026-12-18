import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, THEMES } from "../../src/i18n/ThemeProvider";

describe("BMK main theme", () => {
  it("defaults to the owner-approved light Nexus main theme", () => {
    expect(DEFAULT_THEME).toBe("bmk-nexus-light");
    expect(THEMES[0]?.id).toBe("bmk-nexus-light");
    expect(THEMES[0]?.name_ar).toContain("الفاتح");
    // Nexus palette on a light background
    expect(THEMES[0]?.swatches).toEqual(["#F6F8FC", "#FFFFFF", "#0A234E", "#1B3A6B", "#C9A227", "#E8C96A"]);
  });

  it("uses the light Nexus background with navy text", () => {
    const css = readFileSync(new URL("../../src/styles.css", import.meta.url), "utf8");
    const block = css.split(':root[data-theme="bmk-nexus-light"] {')[1]?.split("}")[0] ?? "";
    expect(block).toContain("--background: #F6F8FC;");
    expect(block).toContain("--foreground: #0A234E;");
    expect(block).toContain("--card: #FFFFFF;");
  });

  it("preserves every previous theme as selectable", () => {
    const ids = THEMES.map((t) => t.id);
    for (const id of [
      "bmk-navy-gold",
      "sunrise-coral", "royal-navy", "midnight-indigo", "emerald-prestige",
      "noir-gold", "ocean-deep", "charcoal-ember", "sunset-blaze",
      "cloud-white", "warm-sand", "sage-cream", "paper-ink",
    ]) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
