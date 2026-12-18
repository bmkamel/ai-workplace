import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, THEMES } from "../../src/i18n/ThemeProvider";

describe("BMK main theme", () => {
  it("defaults to the owner-approved navy/gold main theme", () => {
    expect(DEFAULT_THEME).toBe("bmk-navy-gold");
    expect(THEMES[0]?.id).toBe("bmk-navy-gold");
    // Nexus main palette
    expect(THEMES[0]?.swatches).toEqual(["#0A234E", "#1B3A6B", "#C9A227", "#E8C96A", "#F6F8FC"]);
  });

  it("preserves every previous theme as selectable", () => {
    const ids = THEMES.map((t) => t.id);
    for (const id of [
      "sunrise-coral", "royal-navy", "midnight-indigo", "emerald-prestige",
      "noir-gold", "ocean-deep", "charcoal-ember", "sunset-blaze",
      "cloud-white", "warm-sand", "sage-cream", "paper-ink",
    ]) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
