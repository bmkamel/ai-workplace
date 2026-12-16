import { describe, expect, it } from "vitest";
import { applyPronunciation, segmentNarration } from "@/lib/pronunciation";
import { resolveVideoLanguage, toggleVideoLanguage, voiceFor } from "@/lib/video-language";

describe("pronunciation", () => {
  it("FB60 is spoken FB Sixty, screen text unchanged", () => {
    expect(applyPronunciation("افتح FB60 في SAP")).toBe("افتح F B sixty في S A P");
  });
  it("segments English terms to the English voice", () => {
    const segs = segmentNarration("سجل فاتورة في FB60 مع VAT");
    expect(segs.filter((s) => s.lang === "en").map((s) => s.spoken)).toEqual(["F B sixty", "V A T"]);
    expect(segs.map((s) => s.text).join("")).toBe("سجل فاتورة في FB60 مع VAT");
  });
});
describe("video language", () => {
  it("defaults to UI language, override wins, falls back to available", () => {
    expect(resolveVideoLanguage(true, null, ["ar", "en"])).toBe("ar");
    expect(resolveVideoLanguage(false, null, ["ar", "en"])).toBe("en");
    expect(resolveVideoLanguage(true, "en", ["ar", "en"])).toBe("en");
    expect(resolveVideoLanguage(true, "en", ["ar"])).toBe("ar");
    expect(toggleVideoLanguage("ar")).toBe("en");
  });
  it("voice routing by country dialect", () => {
    expect(voiceFor("ar", "SA").voice).toContain("Saudi");
    expect(voiceFor("en").engine).toBe("kokoro");
  });
});
