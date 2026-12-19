/**
 * Public practice catalogue shapes (IR-07 completion).
 *
 * The email / Excel / Microsoft / Excel-course / embedded-sheet training
 * catalogues used to ship to the browser with their grading material:
 * required-fact surface forms, expected values, rubric keyword terms and
 * reference solutions were all readable in the client bundle, so a learner
 * could extract the answers before attempting the task (the saved score was
 * already re-graded server-side, but the learning value was undermined).
 *
 * These mappers produce the only shapes that may leave the server before an
 * attempt: prompts, starter data and the keys/labels the learner must
 * submit — never expected values, tolerances, keyword terms, model
 * outlines or solutions. Grading detail (checks, feedback, model outline)
 * is returned by `submitPracticeEvidence` only after an attempt.
 *
 * Panels import these types with `import type` only, so no catalogue data
 * or grader code is pulled into the client bundle through this module.
 */
import type { EmailScenario } from "@/data/email-training";
import type { ExcelTask } from "@/data/excel-tasks";
import type { MicrosoftApp, MicrosoftTask } from "@/data/microsoft-suite";
import type { ExcelModule } from "@/data/excel-curriculum";
import type { ExcelSheetTask } from "@/data/excel-sheet-tasks";

export type Bilingual = { ar: string; en: string };

export type PublicEmailScenario = {
  id: string;
  level: EmailScenario["level"];
  from: Bilingual;
  subject: Bilingual;
  inbox: Bilingual;
  task: Bilingual;
};

export type PublicExcelTask = {
  id: string;
  app: ExcelTask["app"];
  level: ExcelTask["level"];
  title: Bilingual;
  brief: Bilingual;
  starterCsv: string;
  instructions: Bilingual[];
  /** Keys/labels to submit — values and tolerances stay on the server. */
  required: { key: string; label: Bilingual }[];
};

export type PublicMicrosoftTask = {
  id: string;
  app: MicrosoftApp;
  level: MicrosoftTask["level"];
  minutes: number;
  fileExt: string;
  title: Bilingual;
  brief: Bilingual;
  managerAsk: Bilingual;
  starter: string;
};

export type PublicExcelModule = {
  id: string;
  level: ExcelModule["level"];
  title: Bilingual;
  skills: string[];
  sheetsEquivalent: string;
  brief: Bilingual;
  /** Keys to submit — expected values and formula patterns stay server-side. */
  requiredKeys: string[];
};

export type PublicSheetTask = {
  module: PublicExcelModule & {
    certificateEvidence: string;
    video: { minutes: number; screens: string };
  };
  starter: Record<string, string>;
  targetRef: string;
  /** Teaching hint shown to the learner; the expected value stays server-side. */
  formulaPattern: string;
  note: Bilingual;
};

export type PracticeCatalogue = {
  emailScenarios: PublicEmailScenario[];
  excelTasks: PublicExcelTask[];
  microsoftApps: { id: MicrosoftApp; label: string }[];
  microsoftTasks: PublicMicrosoftTask[];
  excelModules: PublicExcelModule[];
  sheetTasks: PublicSheetTask[];
};

/**
 * Grading detail returned by the server after an attempt. Bilingual so the
 * panel renders it in the learner's language without local grading.
 */
export type PracticeResultDetail = {
  checks?: { id: string; label: Bilingual; passed: boolean }[];
  results?: { key: string; label: Bilingual; submitted: number | null; passed: boolean }[];
  values?: { key: string; submitted: number | null; passed: boolean }[];
  formulaOk?: boolean;
  feedback: Bilingual[];
  modelOutline?: Bilingual[];
};

export const toPublicEmailScenario = (s: EmailScenario): PublicEmailScenario => ({
  id: s.id,
  level: s.level,
  from: s.from,
  subject: s.subject,
  inbox: s.inbox,
  task: s.task,
});

export const toPublicExcelTask = (t: ExcelTask): PublicExcelTask => ({
  id: t.id,
  app: t.app,
  level: t.level,
  title: t.title,
  brief: t.brief,
  starterCsv: t.starterCsv,
  instructions: t.instructions,
  required: t.expected.map((e) => ({ key: e.key, label: e.label })),
});

export const toPublicMicrosoftTask = (t: MicrosoftTask): PublicMicrosoftTask => ({
  id: t.id,
  app: t.app,
  level: t.level,
  minutes: t.minutes,
  fileExt: t.fileExt,
  title: t.title,
  brief: t.brief,
  managerAsk: t.managerAsk,
  starter: t.starter,
});

export const toPublicExcelModule = (m: ExcelModule): PublicExcelModule => ({
  id: m.id,
  level: m.level,
  title: m.title,
  skills: m.skills,
  sheetsEquivalent: m.sheetsEquivalent,
  brief: m.task.brief,
  requiredKeys: m.task.expected.map((e) => e.key),
});

export const toPublicSheetTask = (t: ExcelSheetTask): PublicSheetTask => ({
  module: {
    ...toPublicExcelModule(t.module),
    certificateEvidence: t.module.certificateEvidence,
    video: t.module.video,
  },
  starter: t.starter,
  targetRef: t.targetRef,
  formulaPattern: t.formulaPattern,
  note: t.note,
});
