import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { EMAIL_SCENARIOS, scoreEmailReply } from "@/data/email-training";
import { EXCEL_TASKS, checkExcelTask, parseSubmittedValues } from "@/data/excel-tasks";
import { buildPressureEvent, pressureFeedback } from "@/lib/pressure-mechanics";
import { microsoftTaskById } from "@/data/microsoft-suite";
import { gradeMicrosoftTask } from "@/lib/microsoft-suite";
import { EXCEL_CURRICULUM } from "@/data/excel-curriculum";
import { EXCEL_COURSE_PREFIX, gradeExcelModule } from "@/lib/excel-course";
import {
  PRACTICE_PASS_THRESHOLD,
  practiceChallengeKey,
  type PracticeKind,
} from "@/lib/practice-evidence";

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
 */
const Input = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("email"),
    scenarioId: z.string().min(1).max(80),
    subject: z.string().max(300),
    body: z.string().min(1).max(8000),
  }),
  z.object({
    kind: z.literal("excel"),
    taskId: z.string().min(1).max(80),
    input: z.string().min(1).max(8000),
    formula: z.string().max(500).optional(),
  }),
  z.object({
    kind: z.literal("microsoft"),
    taskId: z.string().min(1).max(80),
    text: z.string().min(1).max(20000),
    fileName: z.string().max(200).optional(),
  }),
  z.object({
    kind: z.literal("pressure"),
    virtualDay: z.number().int().min(1).max(3650),
    checklist: z.array(z.boolean()).max(12),
  }),
]);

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
  payload: Record<string, unknown>;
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
      // Metadata only; submitted file content is not stored.
      payload: { detail: `${task.app} · ${task.level}`, level: task.level, app: task.app,
        file_name: (data.fileName ?? "").slice(0, 200), chars: data.text.length,
        checks: result.checks.map((c) => ({ id: c.id, passed: c.passed })) },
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

export const submitPracticeEvidence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const graded = grade(data);
    const passed = graded.score >= PRACTICE_PASS_THRESHOLD;

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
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
          title_ar: graded.title_ar,
          title_en: graded.title_en,
          source: "practice-evidence",
        } as never,
      })
      .select("id, created_at")
      .single();
    if (error) throw error;

    return {
      attemptId: attempt?.id as string,
      savedAt: attempt?.created_at as string,
      kind: graded.kind,
      itemId: graded.itemId,
      score: graded.score,
      passed,
    };
  });
