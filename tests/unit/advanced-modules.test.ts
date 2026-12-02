import { describe, it, expect } from "vitest";
import { getAllModules, getModule, getAvailableModules, getModulesByLevel } from "@/lib/advanced-modules";

describe("advanced modules G12", () => {
  it("has 13 advanced modules", () => {
    expect(getAllModules()).toHaveLength(13);
  });

  it("islamic_finance requires ANFA level 6", () => {
    const m = getModule("islamic_finance");
    expect(m).toBeDefined();
    expect(m!.anfa_level_required).toBe(6);
  });

  it("filters by prerequisites and level", () => {
    const available = getAvailableModules(["IFRS-501"], 6);
    expect(available.some((m) => m.id === "islamic_finance")).toBe(true);
    expect(available.some((m) => m.id === "mergers_acquisitions")).toBe(false);
  });

  it("getModulesByLevel returns correct modules", () => {
    const level9 = getModulesByLevel(9);
    expect(level9.every((m) => m.anfa_level_required === 9)).toBe(true);
  });

  it("all modules have bilingual titles", () => {
    for (const m of getAllModules()) {
      expect(m.title_en.length).toBeGreaterThan(0);
      expect(m.title_ar.length).toBeGreaterThan(0);
    }
  });
});
