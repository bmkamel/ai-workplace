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

  it("keeps light-theme cards and heroes light so dark text stays readable", () => {
    const css = readFileSync(new URL("../../src/styles.css", import.meta.url), "utf8");
    for (const id of ["bmk-nexus-light", "cloud-white", "warm-sand", "sage-cream", "paper-ink"]) {
      expect(css).toContain(`:root[data-theme="${id}"] .card-elevated`);
      expect(css).toContain(`:root[data-theme="${id}"] .hero-gradient`);
    }
    const lightBlock = css.split("Light themes: card-elevated")[1] ?? "";
    expect(lightBlock).toContain("background: linear-gradient(180deg, var(--card), var(--background));");
    expect(lightBlock).not.toContain("oklch(0.28");
    expect(lightBlock).not.toContain("oklch(0.20");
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

describe("theme first paint and gold contrast", () => {
  it("applies saved/default theme before first paint, no dark flash", () => {
    const root = readFileSync(new URL("../../src/routes/__root.tsx", import.meta.url), "utf8");
    expect(root).toContain('data-theme="bmk-nexus-light"');
    expect(root).toContain("bmk-theme-v3");
    expect(root).toContain("cloud-white");
    expect(root).not.toContain('"#0c2340"');
  });
  it("uses deep readable gold on light themes incl cloud-white", () => {
    const css = readFileSync(new URL("../../src/styles.css", import.meta.url), "utf8");
    const block = css.split("pale shimmer gold")[1] ?? "";
    expect(block).toContain(':root[data-theme="cloud-white"] .text-shimmer-gold');
    expect(block).toContain("#7a5c0e");
    expect(block).not.toContain("#fff5d1");
  });

  it("keeps the Google sign-in button readable on every theme", () => {
    const auth = readFileSync(new URL("../../src/routes/auth.tsx", import.meta.url), "utf8");
    // Light themes redefine --navy-deep to a near-white surface colour, so
    // the white Google button must use fixed colours, never text-navy-deep.
    expect(auth).toContain("bg-white text-[#0A234E]");
    expect(auth).not.toContain("bg-white text-navy-deep");
  });
});

describe("theme switcher on every device + personal settings", () => {
  it("is never hidden by viewport size in the header", () => {
    const header = readFileSync(new URL("../../src/components/site/SiteHeader.tsx", import.meta.url), "utf8");
    expect(header).not.toContain('hidden sm:inline-flex"><ThemeSwitcher');
    expect(header).toContain("<ThemeSwitcher />");
    // also inside the mobile/tablet menu with personal settings link
    expect(header).toContain("إعدادات المظهر والثيم");
    expect(header).toContain("إعداداتي الشخصية");
  });
  it("panel fits a phone viewport with touch targets", () => {
    const sw = readFileSync(new URL("../../src/components/site/ThemeSwitcher.tsx", import.meta.url), "utf8");
    expect(sw).toContain("fixed inset-x-3");
    expect(sw).toContain("sm:w-72");
    expect(sw).toContain("min-h-11");
    expect(sw).toContain("end-0");
  });
  it("saves to account metadata for cross-device personal settings, no DDL", () => {
    const provider = readFileSync(new URL("../../src/i18n/ThemeProvider.tsx", import.meta.url), "utf8");
    expect(provider).toContain("supabase.auth.updateUser");
    expect(provider).toContain('"bmk_theme"');
    expect(provider).toContain("onAuthStateChange");
    const profile = readFileSync(new URL("../../src/routes/_authenticated/profile.tsx", import.meta.url), "utf8");
    expect(profile).toContain("إعدادات المظهر والثيم");
    expect(profile).toContain("جهاز لوحي");
  });
});
