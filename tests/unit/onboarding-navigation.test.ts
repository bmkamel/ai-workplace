import { describe, expect, it, vi } from "vitest";
import { saveOnboardingStep } from "@/lib/onboarding-navigation";

describe("onboarding save before advancing", () => {
  it("saves the clicked country rather than the previous empty selection", async () => {
    const save = vi.fn().mockResolvedValue({ error: null });
    expect(await saveOnboardingStep({ countryId: "country-eg", industryId: null, levelId: null }, 1, save)).toBe(1);
    expect(save).toHaveBeenCalledWith({ countryId: "country-eg", industryId: null, levelId: null }, 1);
  });
  it("preserves country and level when selecting an industry", async () => {
    const save = vi.fn().mockResolvedValue({ error: null });
    await saveOnboardingStep({ countryId: "country-eg", industryId: "industry-services", levelId: "junior" }, 3, save);
    expect(save).toHaveBeenCalledWith({ countryId: "country-eg", industryId: "industry-services", levelId: "junior" }, 3);
  });
  it("does not return an advanced step when persistence fails", async () => {
    const save = vi.fn().mockResolvedValue({ error: { message: "local failure" } });
    await expect(saveOnboardingStep({ countryId: "country-eg", industryId: null, levelId: null }, 1, save)).rejects.toThrow("save failed");
  });
  it("waits for persistence before returning the next step", async () => {
    let resolveSave: ((value: { error: null }) => void) | undefined;
    const save = () => new Promise<{ error: null }>((resolve) => { resolveSave = resolve; });
    let advanced = false;
    const pending = saveOnboardingStep({ countryId: "country-eg", industryId: null, levelId: null }, 1, save).then(() => { advanced = true; });
    await Promise.resolve();
    expect(advanced).toBe(false);
    if (!resolveSave) throw new Error("Save did not start");
    resolveSave({ error: null });
    await pending;
    expect(advanced).toBe(true);
  });
});