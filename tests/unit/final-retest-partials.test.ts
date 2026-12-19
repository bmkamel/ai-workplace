import { describe, expect, it } from "vitest";
import { createSeedState, parties, type Party } from "@/lib/sap-posting";
import { countJourneyChecklist, countPassedLessons } from "@/lib/learning-rules";
import { JOURNEY_QUESTS } from "@/data/journey-quests";

describe("dashboard top stats agree with checklist/transcript", () => {
  it("counts distinct valid stored+derived checklist tasks only", () => {
    const stored = [
      { stage_key: "discover", task_key: "fill_country" },
      { stage_key: "discover", task_key: "fill_country" },
      { stage_key: "discover", task_key: "bogus" },
      { stage_key: "jobs", task_key: "apply" },
    ];
    const derived = { discover: ["fill_country", "pick_level"], interview: ["pick_mode"] };
    expect(countJourneyChecklist(JOURNEY_QUESTS, stored, derived)).toBe(4);
  });
  it("passed lessons = academy passes + distinct passed practice items", () => {
    const academy = [{ score: 8, total: 10 }, { score: 2, total: 10 }];
    const practice = [
      { challenge_key: "practice:excel:a", passed: true },
      { challenge_key: "practice:excel:a", passed: true },
      { challenge_key: "practice:country:eg", passed: true },
      { challenge_key: "practice:erp:sap", passed: false },
      { challenge_key: "meeting:morning:1", passed: true },
    ];
    expect(countPassedLessons(academy, practice)).toBe(3);
  });
});

describe("FB60 stale merged ledger before reset", () => {
  it("seed-local fallback when DB merge erased every party country", () => {
    const eg = createSeedState("2026-12-19", "EG");
    // Simulate mergeParties overwriting seed codes with country-less DB rows
    // plus foreign rows, as in the live pre-reset ledger.
    const erased: Party[] = parties(eg, "vendor").map((v) => ({ ...v, country: undefined }));
    eg.vendors = [
      ...erased,
      { id: "V100008", code: "V100008", name: "SABIC" },
      { id: "V100001", code: "V100001", name: "Siemens AG" },
    ];
    const list = parties(eg, "vendor");
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((v) => v.country === "EG")).toBe(true);
    expect(list.some((v) => v.name === "SABIC" || v.name === "Siemens AG")).toBe(false);
  });
});
