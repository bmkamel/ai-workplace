import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { EMAIL_SCENARIOS } from "@/data/email-training";
import { EXCEL_TASKS, checkExcelTask } from "@/data/excel-tasks";
import { MICROSOFT_TASKS } from "@/data/microsoft-suite";
import { EXCEL_CURRICULUM } from "@/data/excel-curriculum";
import { EXCEL_SHEET_TASKS } from "@/data/excel-sheet-tasks";
import {
  toPublicEmailScenario,
  toPublicExcelModule,
  toPublicExcelTask,
  toPublicMicrosoftTask,
  toPublicSheetTask,
} from "@/lib/practice-catalogue";

/**
 * IR-07 completion: training answers must not ship to the browser.
 * The public catalogue carries prompts/starter data only; grading material
 * (required-fact forms, expected values, rubric terms, solutions, model
 * outlines) stays server-side and feedback returns only after an attempt.
 */
describe("practice catalogue public shapes", () => {
  const catalogue = {
    emailScenarios: EMAIL_SCENARIOS.map(toPublicEmailScenario),
    excelTasks: EXCEL_TASKS.map(toPublicExcelTask),
    microsoftTasks: MICROSOFT_TASKS.map(toPublicMicrosoftTask),
    excelModules: EXCEL_CURRICULUM.map(toPublicExcelModule),
    sheetTasks: EXCEL_SHEET_TASKS.map(toPublicSheetTask),
  };

  it("covers every training catalogue", () => {
    expect(catalogue.emailScenarios.length).toBe(EMAIL_SCENARIOS.length);
    expect(catalogue.excelTasks.length).toBe(EXCEL_TASKS.length);
    expect(catalogue.microsoftTasks.length).toBe(24);
    expect(catalogue.excelModules.length).toBe(EXCEL_CURRICULUM.length);
    expect(catalogue.sheetTasks.length).toBe(EXCEL_SHEET_TASKS.length);
  });

  it("contains no grading material anywhere in the public payload", () => {
    const json = JSON.stringify(catalogue);
    for (const forbidden of [
      "requiredFacts",
      "anyOf",
      "modelOutline",
      "mustIncludeNumber",
      "formulaHints",
      "formulaPatterns",
      "\"solution\":",
      "\"checks\"",
      "\"terms\"",
      "\"expected\"",
      "\"tolerance\"",
      "\"weight\"",
    ]) {
      expect(json, forbidden).not.toContain(forbidden);
    }
  });

  it("excel tasks expose required keys/labels but no values", () => {
    for (const t of catalogue.excelTasks) {
      expect(t.required.length).toBeGreaterThan(0);
      for (const r of t.required) expect(Object.keys(r).sort()).toEqual(["key", "label"]);
    }
    for (const m of catalogue.excelModules) {
      expect(m.requiredKeys.length).toBeGreaterThan(0);
      expect(m.requiredKeys.every((k) => typeof k === "string")).toBe(true);
    }
  });

  it("excel feedback never states the expected value", () => {
    for (const task of EXCEL_TASKS) {
      const check = checkExcelTask(task, "0");
      const text = check.feedback.map((f) => `${f.ar} ${f.en}`).join(" ");
      for (const e of task.expected) {
        expect(text).not.toContain(e.value.toLocaleString("en-US"));
      }
    }
  });

  it("panels do not import catalogue data or graders into the client", () => {
    const panels = [
      "src/components/PracticePanels.tsx",
      "src/components/MicrosoftSuitePanel.tsx",
      "src/components/ExcelCoursePanel.tsx",
      "src/components/ExcelSheetPracticePanel.tsx",
      "src/components/EmbeddedSpreadsheet.tsx",
    ];
    for (const path of panels) {
      const src = readFileSync(path, "utf8");
      for (const forbidden of [
        "@/data/email-training",
        "@/data/excel-tasks",
        "@/data/microsoft-suite",
        "@/data/excel-curriculum",
        "@/data/excel-sheet-tasks",
        "scoreEmailReply",
        "checkExcelTask",
        "gradeMicrosoftTask",
        "gradeExcelModule",
        "tutorCheck",
      ]) {
        expect(src, `${path} must not reference ${forbidden}`).not.toContain(forbidden);
      }
    }
  });
});
