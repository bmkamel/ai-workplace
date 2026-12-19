import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { EMAIL_SCENARIOS, scoreEmailReply } from "@/data/email-training";
import { EXCEL_TASKS, checkExcelTask, parseSubmittedValues } from "@/data/excel-tasks";
import { buildPressureEvent, pressureFeedback } from "@/lib/pressure-mechanics";
import { MICROSOFT_APPS, MICROSOFT_TASKS, microsoftTaskById } from "@/data/microsoft-suite";
import { COUNTRY_TASKS, getCountryTasks, gradeCountryTask, type CountryTask } from "@/data/country-tasks";
import { getCountryVideoLessonPlans, COUNTRY_VIDEO_STATUS_NOTE } from "@/data/country-video-lessons";
import { gradeMicrosoftTask } from "@/lib/microsoft-suite";
import { gradePowerBiLab } from "@/lib/powerbi-lab-grader";
import { EXCEL_CURRICULUM } from "@/data/excel-curriculum";
import { EXCEL_SHEET_TASKS } from "@/data/excel-sheet-tasks";
import { tutorCheck } from "@/lib/spreadsheet-engine";
import {
  toPublicEmailScenario, toPublicExcelModule, toPublicExcelTask,
  toPublicMicrosoftTask, toPublicSheetTask,
  type PracticeCatalogue, type PracticeResultDetail,
} from "@/lib/practice-catalogue";
import { EXCEL_COURSE_PREFIX, gradeExcelModule } from "@/lib/excel-course";
import {
  PRACTICE_PASS_THRESHOLD,
  practiceChallengeKey,
  type PracticeKind,
} from "@/lib/practice-evidence";
import {
  attemptEvidencePayload,
  buildAttemptEvidence,
  decideAttemptReplay,
  parseAttemptEvidencePayload,
  type ExistingAttemptRef,
  type GraderKind,
} from "@/lib/attempt-evidence";
import {
  LEDGER_GRADER_ID, LEDGER_GRADER_VERSION, LEDGER_RUBRIC_VERSION,
  normalizeLedgerEvents, reproduceGrade, type LedgerEvent,
} from "@/lib/ledger-evidence";

/**
 * Persist practice evidence (email / Excel / pressure) so it appears on the
 * experience-certificate transcript.
 *
 * No new schema: rows go to the existing `mini_challenge_attempts` table
 * under `practice:<kind>:<itemId>` keys. The score is always recomputed
 * here from the learner's submission with the deterministic rubrics — a
 * client-supplied score is never accepted — and the insert uses the service
 * role because client INSERT on the table is revoked (anti self-grading).
 * Pressure checklists are learner-attested and stored as such.
 *
 * IR-07 evidence: every row also carries an attempt-evidence envelope
 * (attempt-evidence.ts) in its payload — owner from the session, scenario +
 * rubric + grader versions, SHA-256 fingerprint of the exact submission,
 * and `purpose: "practice"` with `credential_eligible: false`. Practice can
 * never mint a credential. A client `submissionId` (one UUID per submit
 * intent, reused on retry) makes submission idempotent: an exact retry
 * replays the original attempt, reusing the id for a different submission
 * conflicts. Proposed migration 0016 promotes the envelope to columns with
 * a unique index; until the owner approves it, the lookup below enforces
 * idempotency (concurrent duplicates remain possible in that window).
 */
const Input = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("email"),
    scenarioId: z.string().min(1).max(80),
    subject: z.string().max(300),
    body: z.string().min(1).max(8000),
    submissionId: z.string().uuid().optional(),
  }),
  z.object({
    kind: z.literal("excel"),
    taskId: z.string().min(1).max(80),
    input: z.string().min(1).max(8000),
    formula: z.string().max(500).optional(),
    submissionId: z.string().uuid().optional(),
  }),
  z.object({
    kind: z.literal("microsoft"),
    taskId: z.string().min(1).max(80),
    text: z.string().min(1).max(20000),
    fileName: z.string().max(200).optional(),
    submissionId: z.string().uuid().optional(),
  }),
  z.object({
    kind: z.literal("country"),
    taskId: z.string().min(1).max(80),
    // The learner's numeric answer only; correctness/score are decided here.
    answer: z.number().finite(),
    submissionId: z.string().uuid().optional(),
  }),
  z.object({
    kind: z.literal("erp"),
    system: z.string().min(1).max(40),
    // Ledger events exactly as posted in the simulator; re-graded here.
    // A clientScore may be sent by old clients and is ignored by design.
    events: z.array(z.unknown()).min(1).max(50),
    clientScore: z.number().optional(),
    submissionId: z.string().uuid().optional(),
  }),
  z.object({
    kind: z.literal("powerbi-lab"),
    answers: z.object({
      querySteps: z.array(z.string().max(40)).max(12),
      factTable: z.string().max(40), relationship: z.string().max(40), dateTable: z.string().max(40),
      daxSales: z.string().max(300), daxMargin: z.string().max(300), daxYoy: z.string().max(300),
      totalSales: z.number().finite(), marginPct: z.number().finite(),
      visuals: z.array(z.string().max(40)).max(12), slicers: z.array(z.string().max(40)).max(12),
      governance: z.array(z.string().max(40)).max(12),
      transferTotal: z.number().finite(), transferStep: z.string().max(40),
    }),
    submissionId: z.string().uuid().optional(),
  }),
  z.object({
    kind: z.literal("pressure"),
    virtualDay: z.number().int().min(1).max(3650),
    checklist: z.array(z.boolean()).max(12),
    submissionId: z.string().uuid().optional(),
  }),
]);

/**
 * Scenario/rubric/grader versions recorded on every attempt (IR-07).
 * Bump the scenario version when scenario content or expected answers
 * change, and the rubric version when weights/thresholds change — otherwise
 * attempts graded under different rules are indistinguishable and grading
 * is not reproducible from the record.
 */
const PRACTICE_VERSIONS: Record<
  PracticeKind,
  { scenarioVersion: string; rubricVersion: string; graderId: string; graderKind: GraderKind }
> = {
  email: { scenarioVersion: "email-scenarios/v1", rubricVersion: "practice-rubric/v1", graderId: "practice-email", graderKind: "deterministic" },
  excel: { scenarioVersion: "excel-tasks/v1", rubricVersion: "practice-rubric/v1", graderId: "practice-excel", graderKind: "deterministic" },
  microsoft: { scenarioVersion: "microsoft-suite/v1", rubricVersion: "practice-rubric/v1", graderId: "practice-microsoft", graderKind: "deterministic" },
  pressure: { scenarioVersion: "pressure-events/v1", rubricVersion: "practice-rubric/v1", graderId: "practice-pressure", graderKind: "self_reported" },
  country: { scenarioVersion: "country-tasks/v1", rubricVersion: "practice-rubric/v1", graderId: "practice-country", graderKind: "deterministic" },
  interactive: { scenarioVersion: "interactive-learning/v1", rubricVersion: "practice-rubric/v1", graderId: "practice-interactive", graderKind: "deterministic" },
  erp: { scenarioVersion: "erp-simulators/v1", rubricVersion: LEDGER_RUBRIC_VERSION, graderId: LEDGER_GRADER_ID, graderKind: "deterministic" },
};
const GRADER_VERSION = "practice-grader/v1";

type Graded = {
  kind: PracticeKind;
  itemId: string;
  score: number;
  title_ar: string;
  title_en: string;
  detail: string;
  strengths: string[];
  weakAreas: string[];
  feedback: string;
  feedback_ar?: string;
  /** Bilingual grading detail for the panel, returned only after an attempt. */
  resultDetail?: PracticeResultDetail;
  payload: Record<string, unknown>;
  passedOverride?: boolean;
  ledgerEvents?: LedgerEvent[];
};

function grade(data: z.infer<typeof Input>): Graded {
  if (data.kind === "email") {
    const scenario = EMAIL_SCENARIOS.find((s) => s.id === data.scenarioId);
    if (!scenario) throw new Error("Unknown email scenario");
    const result = scoreEmailReply(scenario, data.subject, data.body);
    return {
      kind: "email",
      itemId: scenario.id,
      score: result.score,
      title_ar: scenario.subject.ar,
      title_en: scenario.subject.en,
      detail: scenario.level,
      strengths: result.checks.filter((c) => c.passed).map((c) => c.label.en),
      weakAreas: result.checks.filter((c) => !c.passed).map((c) => c.label.en),
      feedback: result.feedback.map((f) => f.en).join(" "),
      resultDetail: {
        checks: result.checks.map((c) => ({ id: c.id, label: c.label, passed: c.passed })),
        feedback: result.feedback,
        modelOutline: scenario.modelOutline,
      },
      // Evidence metadata only — the email body itself is not stored.
      payload: {
        detail: scenario.level,
        level: scenario.level,
        subject: data.subject.slice(0, 300),
        body_chars: data.body.length,
        checks: result.checks.map((c) => ({ id: c.id, passed: c.passed })),
      },
    };
  }
  if (data.kind === "excel" && data.taskId.startsWith(EXCEL_COURSE_PREFIX)) {
    // Graded Excel/Sheets course module: values + formula, re-scored here.
    const mod = EXCEL_CURRICULUM.find((m) => `${EXCEL_COURSE_PREFIX}${m.id}` === data.taskId);
    if (!mod) throw new Error("Unknown Excel course module");
    const result = gradeExcelModule(mod, data.input, data.formula ?? "");
    return {
      kind: "excel",
      itemId: data.taskId,
      score: result.score,
      title_ar: mod.title.ar,
      title_en: mod.title.en,
      detail: `Excel/Sheets course · ${mod.level}`,
      strengths: [...result.values.filter((v) => v.passed).map((v) => v.key), ...(result.formulaOk ? ["formula"] : [])],
      weakAreas: [...result.values.filter((v) => !v.passed).map((v) => v.key), ...(result.formulaOk ? [] : ["formula"])],
      feedback: result.feedback.map((f) => f.en).join(" "),
      resultDetail: { values: result.values, formulaOk: result.formulaOk, feedback: result.feedback },
      payload: {
        detail: `Excel/Sheets course · ${mod.level}`,
        level: mod.level,
        app: "excel-course",
        formula: (data.formula ?? "").slice(0, 500),
        formula_ok: result.formulaOk,
        results: result.values,
      },
    };
  }
  if (data.kind === "excel") {
    const task = EXCEL_TASKS.find((t) => t.id === data.taskId);
    if (!task) throw new Error("Unknown Excel task");
    const result = checkExcelTask(task, data.input);
    return {
      kind: "excel",
      itemId: task.id,
      score: result.score,
      title_ar: task.title.ar,
      title_en: task.title.en,
      detail: `${task.app} · ${task.level}`,
      strengths: result.results.filter((r) => r.passed).map((r) => r.label.en),
      weakAreas: result.results.filter((r) => !r.passed).map((r) => r.label.en),
      feedback: result.feedback.map((f) => f.en).join(" "),
      resultDetail: {
        results: result.results.map((r) => ({ key: r.key, label: r.label, submitted: r.submitted, passed: r.passed })),
        feedback: result.feedback,
      },
      payload: {
        detail: `${task.app} · ${task.level}`,
        level: task.level,
        app: task.app,
        submitted_values: parseSubmittedValues(data.input, task),
        results: result.results.map((r) => ({
          key: r.key,
          submitted: r.submitted,
          passed: r.passed,
        })),
      },
    };
  }
  if (data.kind === "microsoft") {
    const task = microsoftTaskById(data.taskId);
    if (!task) throw new Error("Unknown Microsoft task");
    const result = gradeMicrosoftTask(task, { text: data.text, fileName: data.fileName });
    return {
      kind: "microsoft", itemId: task.id, score: result.score,
      title_ar: task.title.ar, title_en: task.title.en,
      detail: `${task.app} · ${task.level}`,
      strengths: result.checks.filter((c) => c.passed).map((c) => c.label.en),
      weakAreas: result.checks.filter((c) => !c.passed).map((c) => c.label.en),
      feedback: result.feedback.map((f) => f.en).join(" "),
      resultDetail: {
        checks: result.checks.map((c) => ({ id: c.id, label: c.label, passed: c.passed })),
        feedback: result.feedback,
      },
      // Metadata only; submitted file content is not stored.
      payload: { detail: `${task.app} · ${task.level}`, level: task.level, app: task.app,
        file_name: (data.fileName ?? "").slice(0, 200), chars: data.text.length,
        checks: result.checks.map((c) => ({ id: c.id, passed: c.passed })) },
    };
  }
  if (data.kind === "powerbi-lab") {
    const result = gradePowerBiLab(data.answers);
    return {
      kind: "interactive", itemId: "powerbi-powerquery-lab", score: result.score,
      title_ar: "مختبر Power BI وPower Query التفاعلي", title_en: "Interactive Power BI & Power Query lab",
      detail: "Power Query ETL · star schema · DAX · dashboard · governance",
      strengths: result.checks.filter((c) => c.passed).map((c) => c.label.en),
      weakAreas: result.checks.filter((c) => !c.passed).map((c) => c.label.en),
      feedback: result.passed ? "Power BI/Power Query lab passed." : "Review the failed checks and retry.",
      feedback_ar: result.passed ? "نجحت في مختبر Power BI وPower Query." : "راجع العناصر غير الناجحة ثم أعد المحاولة.",
      resultDetail: { checks: result.checks, feedback: [{ ar: "تصحيح حتمي على الخادم.", en: "Deterministic server grading." }] },
      payload: { detail: "powerbi-powerquery-lab", level: "advanced", app: "powerbi",
        checks: result.checks.map((c) => ({ id: c.id, passed: c.passed })) },
    };
  }
  if (data.kind === "country") {
    const task = COUNTRY_TASKS.find((t) => t.id === data.taskId);
    const result = task ? gradeCountryTask(task.id, data.answer) : null;
    if (!task || !result) throw new Error("Unknown country task");
    // The explanation (which states the expected answer) is feedback only
    // after a correct attempt; a wrong attempt never receives it.
    const wrongEn = "Not correct. Review the related pack section, then retry.";
    const wrongAr = "الإجابة غير صحيحة. راجع قسم الحزمة المرتبط بالمهمة ثم أعد المحاولة.";
    return {
      kind: "country",
      itemId: task.id,
      score: result.correct ? 100 : 0,
      title_ar: task.title.ar,
      title_en: task.title.en,
      detail: `${task.countryCode} · ${task.kind}`,
      strengths: result.correct ? [task.sourceSectionId] : [],
      weakAreas: result.correct ? [] : [task.sourceSectionId],
      feedback: result.correct ? result.explanation.en : wrongEn,
      feedback_ar: result.correct ? result.explanation.ar : wrongAr,
      payload: {
        detail: `${task.countryCode} · ${task.kind}`,
        country_code: task.countryCode,
        task_kind: task.kind,
        source_section: task.sourceSectionId,
        submitted_answer: data.answer,
        unit_en: task.unit.en,
        correct: result.correct,
      },
    };
  }
  if (data.kind === "erp") {
    // Server re-grades journal balance / VAT account rules from the
    // submitted lines; data.clientScore is never read (IR-07).
    const events = normalizeLedgerEvents(data.events);
    if (events.some((e) => e.system !== data.system)) {
      throw new Error("Ledger events do not match the submitted system");
    }
    const result = reproduceGrade(events);
    return {
      kind: "erp",
      itemId: data.system,
      score: result.score,
      passedOverride: result.passed,
      ledgerEvents: events,
      title_ar: `محاكي ERP: ${data.system}`,
      title_en: `ERP simulator: ${data.system}`,
      detail: `${events.length} ledger events · ${events[0].countryPackId} pack ${events[0].countryPackVersion}`,
      strengths: result.checks.filter((c) => c.passed).map((c) => c.rule),
      weakAreas: result.hardFailures.slice(0, 12),
      feedback: result.passed
        ? "Ledger events re-graded server-side: balanced journals, VAT accounts and amounts verified from stored events."
        : `Ledger evidence did not pass server re-grading: ${result.hardFailures.join("; ")}`,
      payload: {
        detail: `${events.length} ledger events`,
        system: data.system,
        event_count: events.length,
        country_pack_id: events[0].countryPackId,
        country_pack_version: events[0].countryPackVersion,
        hard_failures: result.hardFailures,
      },
    };
  }
  // Pressure: rebuild the same deterministic event the panel showed.
  const task = buildPressureEvent({
    completedTasks: 10,
    journalEntries: 20,
    openTasks: 3,
    virtualDay: data.virtualDay,
  });
  const checklist = task.checklist.map((_, i) => data.checklist[i] === true);
  const completed = checklist.filter(Boolean).length;
  const fb = pressureFeedback(task, completed);
  return {
    kind: "pressure",
    itemId: task.id,
    score: fb.score,
    title_ar: task.title.ar,
    title_en: task.title.en,
    detail: task.kind,
    strengths: task.checklist.filter((_, i) => checklist[i]).map((c) => c.en),
    weakAreas: task.checklist.filter((_, i) => !checklist[i]).map((c) => c.en),
    feedback: fb.message.en,
    payload: {
      detail: task.kind,
      pressure_kind: task.kind,
      virtual_day: data.virtualDay,
      checklist,
      completed,
      checklist_total: task.checklist.length,
      // Honest provenance: checklist completion is learner-attested.
      self_reported: true,
    },
  };
}


/** Public country task: expected answer and explanation stay server-side. */
export type PublicCountryTask = Omit<CountryTask, "expectedAnswer" | "explanation" | "tolerance">;

function toPublicCountryTask(t: CountryTask): PublicCountryTask {
  const { expectedAnswer: _a, explanation: _e, tolerance: _t, ...pub } = t;
  return pub;
}

export const getCountryTasksPublic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ countryCode: z.string().min(2).max(8) }).parse(d))
  .handler(async ({ data }): Promise<PublicCountryTask[]> =>
    getCountryTasks(data.countryCode).map(toPublicCountryTask),
  );

export const getCountryTaskCount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<{ count: number }> => ({ count: COUNTRY_TASKS.length }));

/** Training panel data for one pack: public tasks + video plans (no answers). */
export const getCountryPackTraining = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ countryCode: z.string().min(2).max(8) }).parse(d))
  .handler(async ({ data }) => ({
    tasks: getCountryTasks(data.countryCode).map(toPublicCountryTask),
    videoPlans: getCountryVideoLessonPlans(data.countryCode),
    videoStatusNote: COUNTRY_VIDEO_STATUS_NOTE,
  }));

/**
 * Authenticated practice catalogue: prompts and starter data only.
 * Expected values, rubric terms, model outlines and solutions never leave
 * the server before an attempt (see practice-catalogue.ts).
 */
export const getPracticeCatalogue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<PracticeCatalogue> => ({
    emailScenarios: EMAIL_SCENARIOS.map(toPublicEmailScenario),
    excelTasks: EXCEL_TASKS.map(toPublicExcelTask),
    microsoftApps: MICROSOFT_APPS,
    microsoftTasks: MICROSOFT_TASKS.map(toPublicMicrosoftTask),
    excelModules: EXCEL_CURRICULUM.map(toPublicExcelModule),
    sheetTasks: EXCEL_SHEET_TASKS.map(toPublicSheetTask),
  }));

/**
 * Embedded-sheet check: the expected value stays on the server; the learner
 * receives only the tutor feedback (which never states the expected value).
 */
export const checkExcelSheetTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      moduleId: z.string().min(1).max(80),
      sheet: z.record(z.string().max(8), z.string().max(500))
        .refine((v) => Object.keys(v).length <= 64, "sheet too large"),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const task = EXCEL_SHEET_TASKS.find((t) => t.module.id === data.moduleId);
    if (!task) throw new Error("Unknown Excel sheet task");
    return tutorCheck(data.sheet, task.targetRef, task.expected, task.formulaPattern);
  });

export const submitPracticeEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data, context }) => {
    // Ownership comes from the authenticated session only; the client can
    // neither name another learner nor supply a score/purpose.
    const { userId } = context;
    const graded = grade(data);
    const passed = graded.passedOverride ?? graded.score >= PRACTICE_PASS_THRESHOLD;
    const versions = PRACTICE_VERSIONS[graded.kind];
    const { submissionId, ...submission } = data;
    const envelope = await buildAttemptEvidence({
      ownerUserId: userId,
      purpose: "practice",
      scenarioKey: practiceChallengeKey(graded.kind, graded.itemId),
      scenarioVersion: versions.scenarioVersion,
      rubricVersion: versions.rubricVersion,
      graderId: versions.graderId,
      graderVersion: graded.kind === "erp" ? LEDGER_GRADER_VERSION : GRADER_VERSION,
      graderKind: versions.graderKind,
      submissionId: submissionId ?? null,
      submission,
      score: graded.score,
      maxScore: 100,
      passed,
      selfReported: graded.kind === "pressure",
      ledgerEvents: graded.ledgerEvents,
    });

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const findExisting = async (): Promise<{
      ref: ExistingAttemptRef;
      score: number;
      passed: boolean;
      createdAt: string;
      feedback: string;
    } | null> => {
      if (!envelope.submissionId) return null;
      const { data: row, error } = await supabaseAdmin
        .from("mini_challenge_attempts")
        .select("id, user_id, challenge_key, score, passed, feedback, payload, created_at")
        .eq("user_id", userId)
        .contains("payload", { submission_id: envelope.submissionId } as never)
        .maybeSingle();
      if (error) throw error;
      if (!row) return null;
      const stored = parseAttemptEvidencePayload(
        row.payload as Record<string, unknown> | null,
        row.passed,
      );
      return {
        ref: {
          id: row.id,
          ownerUserId: row.user_id,
          purpose: stored?.purpose ?? "",
          scenarioKey: stored?.scenarioKey ?? row.challenge_key,
          scenarioVersion: stored?.scenarioVersion ?? "",
          submissionId: stored?.submissionId ?? null,
          submissionHash: stored?.submissionHash ?? "",
        },
        score: row.score,
        passed: row.passed,
        createdAt: row.created_at,
        feedback: row.feedback ?? "",
      };
    };

    const replayOrConflict = async () => {
      const existing = await findExisting();
      const decision = decideAttemptReplay(existing?.ref ?? null, envelope);
      if (decision.action === "conflict") {
        throw new Error(
          `Submission id conflict (${decision.reason}); start a new submission instead of reusing the id`,
        );
      }
      if (decision.action === "replay" && existing) {
        return {
          attemptId: existing.ref.id,
          savedAt: existing.createdAt,
          kind: graded.kind,
          itemId: graded.itemId,
          score: existing.score,
          passed: existing.passed,
          replayed: true,
          purpose: envelope.purpose,
          credentialEligible: false,
          scenarioVersion: envelope.scenarioVersion,
          rubricVersion: envelope.rubricVersion,
          submissionId: envelope.submissionId,
          submissionHash: envelope.submissionHash,
          feedback: existing.feedback,
          feedbackAr: graded.feedback_ar ?? "",
          detail: graded.resultDetail ?? null,
        };
      }
      return null;
    };

    const replayed = await replayOrConflict();
    if (replayed) return replayed;

    const { data: attempt, error } = await supabaseAdmin
      .from("mini_challenge_attempts")
      .insert({
        user_id: userId,
        challenge_key: practiceChallengeKey(graded.kind, graded.itemId),
        challenge_type: `practice-${graded.kind}`,
        stage_key: graded.kind,
        score: graded.score,
        max_score: 100,
        passed,
        strengths: graded.strengths.slice(0, 12),
        weak_areas: graded.weakAreas.slice(0, 12),
        feedback: graded.feedback.slice(0, 1000),
        payload: {
          ...graded.payload,
          ...attemptEvidencePayload(envelope),
          title_ar: graded.title_ar,
          title_en: graded.title_en,
          source: "practice-evidence",
        } as never,
      })
      .select("id, created_at")
      .single();
    if (error) {
      // Once proposed migration 0016's unique index exists, a concurrent
      // duplicate lands here; replay/conflict against the winning row.
      if ((error as { code?: string }).code === "23505") {
        const raced = await replayOrConflict();
        if (raced) return raced;
      }
      throw error;
    }

    return {
      attemptId: attempt?.id as string,
      savedAt: attempt?.created_at as string,
      kind: graded.kind,
      itemId: graded.itemId,
      score: graded.score,
      passed,
      replayed: false,
      purpose: envelope.purpose,
      credentialEligible: false,
      scenarioVersion: envelope.scenarioVersion,
      rubricVersion: envelope.rubricVersion,
      submissionId: envelope.submissionId,
      submissionHash: envelope.submissionHash,
      feedback: graded.feedback,
      feedbackAr: graded.feedback_ar ?? "",
      detail: graded.resultDetail ?? null,
    };
  });
