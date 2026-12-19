/**
 * Reusable interactive-learning engine (pure, deterministic).
 *
 * This is the learning "brain" layer added on top of the task-first MVP:
 * explainable mastery (Bayesian Knowledge Tracing with published-style
 * parameters, never a black-box percentage), adaptive next-activity
 * selection with interleaving, a branching-scenario state machine with
 * persistent consequences, interactive-video checkpoints, a maker /
 * checker / approver workflow that enforces segregation of duties,
 * xAPI-shaped learning statements for institutional export, and an
 * offline attempt queue. Grading content (correct answers, rubric
 * concepts) lives server-side in interactive-learning.functions.ts;
 * nothing here can mint a credential.
 */

export type Bilingual = { ar: string; en: string };

export interface SkillNode {
  id: string;
  title: Bilingual;
  prerequisiteIds: string[];
}

export const INTERACTIVE_SKILLS: SkillNode[] = [
  { id: "journal", title: { ar: "القيود اليومية", en: "Journal entries" }, prerequisiteIds: [] },
  {
    id: "vat",
    title: { ar: "ضريبة القيمة المضافة", en: "VAT treatment" },
    prerequisiteIds: ["journal"],
  },
  {
    id: "reconciliation",
    title: { ar: "التسويات", en: "Reconciliations" },
    prerequisiteIds: ["journal"],
  },
  {
    id: "excel",
    title: { ar: "Excel القابل للتدقيق", en: "Auditable Excel" },
    prerequisiteIds: [],
  },
  {
    id: "controls",
    title: { ar: "الضوابط وفصل الواجبات", en: "Controls and segregation of duties" },
    prerequisiteIds: ["journal"],
  },
  {
    id: "judgment",
    title: { ar: "الحكم المهني والأخلاقيات", en: "Professional judgment and ethics" },
    prerequisiteIds: ["controls"],
  },
  {
    id: "communication",
    title: { ar: "التواصل المهني", en: "Professional communication" },
    prerequisiteIds: [],
  },
];

// ------------------------------------------------------------ mastery (BKT)

export interface BktParams {
  /** P(known before any evidence). */
  prior: number;
  /** P(learn on each opportunity). */
  learn: number;
  /** P(correct while not knowing) — guessing. */
  guess: number;
  /** P(wrong while knowing) — slip. */
  slip: number;
}

export const DEFAULT_BKT: BktParams = { prior: 0.25, learn: 0.18, guess: 0.2, slip: 0.08 };

const clamp01 = (n: number) => Math.min(0.999, Math.max(0.001, n));

/** One BKT update. Assisted success is discounted: it is weaker evidence. */
export function bktUpdate(
  pKnown: number,
  correct: boolean,
  opts: { assisted?: boolean; params?: BktParams } = {},
): number {
  const { learn, guess, slip } = opts.params ?? DEFAULT_BKT;
  const p = clamp01(pKnown);
  const posterior = correct
    ? (p * (1 - slip)) / (p * (1 - slip) + (1 - p) * guess)
    : (p * slip) / (p * slip + (1 - p) * (1 - guess));
  const learned = posterior + (1 - posterior) * learn;
  // Help inflates observed performance; move only halfway toward it.
  return clamp01(opts.assisted && correct ? p + (learned - p) / 2 : learned);
}

export type MasteryBand = "not_started" | "emerging" | "developing" | "proficient" | "mastered";

export function masteryBand(pKnown: number, attempts: number): MasteryBand {
  if (attempts === 0) return "not_started";
  if (pKnown < 0.45) return "emerging";
  if (pKnown < 0.7) return "developing";
  if (pKnown < 0.9) return "proficient";
  return "mastered";
}

// ------------------------------------------------- adaptive next activity

export interface ActivityCandidate {
  id: string;
  skillId: string;
  kind: "adaptive" | "branching" | "video" | "voice" | "collaboration" | "task_first";
  difficulty: number; // 1..5
  /** ISO time a spaced review becomes due, if any. */
  dueAt?: string | null;
}

export interface SkillState {
  skillId: string;
  pKnown: number;
  attempts: number;
  lastKind?: string | null;
}

/**
 * Next activity: due spaced review first, then the weakest skill whose
 * prerequisites are at least developing, interleaving kinds so the same
 * format never repeats back-to-back when an alternative exists.
 */
export function selectNextActivity(input: {
  candidates: ActivityCandidate[];
  skills: SkillState[];
  now: Date;
  lastKind?: string | null;
}): { activity: ActivityCandidate; reason: "due_review" | "weakest_skill" | "interleave" } | null {
  const state = new Map(input.skills.map((s) => [s.skillId, s]));
  const prereqOk = (skillId: string) => {
    const node = INTERACTIVE_SKILLS.find((s) => s.id === skillId);
    if (!node) return true;
    return node.prerequisiteIds.every((id) => (state.get(id)?.pKnown ?? 0) >= 0.45);
  };
  const eligible = input.candidates.filter((c) => prereqOk(c.skillId));
  if (eligible.length === 0) return null;

  const due = eligible
    .filter((c) => c.dueAt && new Date(c.dueAt).getTime() <= input.now.getTime())
    .sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt)));
  if (due.length > 0) return { activity: due[0], reason: "due_review" };

  const scored = eligible
    .map((c) => {
      const p = state.get(c.skillId)?.pKnown ?? DEFAULT_BKT.prior;
      // Zone of proximal development: difficulty near current mastery.
      const target = 1 + p * 4;
      const score = p + Math.abs(c.difficulty - target) * 0.08;
      return { c, score };
    })
    .sort((a, b) => a.score - b.score || a.c.id.localeCompare(b.c.id));

  const first = scored[0].c;
  if (input.lastKind && first.kind === input.lastKind) {
    const alt = scored.find(
      (s) => s.c.kind !== input.lastKind && s.score <= scored[0].score + 0.15,
    );
    if (alt) return { activity: alt.c, reason: "interleave" };
  }
  return { activity: first, reason: "weakest_skill" };
}

// ---------------------------------------------------- branching scenarios

export interface ScenarioEffects {
  cash: number;
  trust: number;
  risk: number;
  deadlineDays: number;
}

export interface ScenarioChoice {
  id: string;
  label: Bilingual;
  nextNodeId: string | null;
  effects: ScenarioEffects;
  /** Deterministic professional-quality points, server-scored. */
  quality: number;
  feedback: Bilingual;
}

export interface ScenarioNode {
  id: string;
  prompt: Bilingual;
  choices: ScenarioChoice[];
}

export interface ScenarioRun {
  nodeId: string | null;
  state: ScenarioEffects;
  path: string[];
  quality: number;
  maxQuality: number;
  finished: boolean;
}

export const SCENARIO_START: ScenarioEffects = {
  cash: 100_000,
  trust: 70,
  risk: 30,
  deadlineDays: 5,
};

export function runScenario(nodes: ScenarioNode[], choiceIds: string[]): ScenarioRun {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  let node: ScenarioNode | undefined = nodes[0];
  const state = { ...SCENARIO_START };
  let quality = 0;
  let maxQuality = 0;
  const path: string[] = [];
  for (const choiceId of choiceIds) {
    if (!node) throw new Error("Scenario already finished");
    const choice: ScenarioChoice | undefined = node.choices.find((c) => c.id === choiceId);
    if (!choice) throw new Error(`Unknown choice ${choiceId} at node ${node.id}`);
    maxQuality += Math.max(...node.choices.map((c) => c.quality));
    quality += choice.quality;
    state.cash += choice.effects.cash;
    state.trust = Math.min(100, Math.max(0, state.trust + choice.effects.trust));
    state.risk = Math.min(100, Math.max(0, state.risk + choice.effects.risk));
    state.deadlineDays += choice.effects.deadlineDays;
    path.push(choiceId);
    node = choice.nextNodeId ? byId.get(choice.nextNodeId) : undefined;
    if (choice.nextNodeId && !node) throw new Error(`Missing node ${choice.nextNodeId}`);
  }
  return { nodeId: node?.id ?? null, state, path, quality, maxQuality, finished: !node };
}

export function scenarioScore(run: ScenarioRun): number {
  if (run.maxQuality === 0) return 0;
  return Math.round((run.quality / run.maxQuality) * 100);
}

// ------------------------------------------------ interactive video cues

export interface VideoCheckpoint {
  id: string;
  /** Seconds into the video where playback pauses for retrieval. */
  atSeconds: number;
  question: Bilingual;
  options: Bilingual[];
}

/** Checkpoints due at or before a playback position, in order. */
export function checkpointsDue(
  checkpoints: VideoCheckpoint[],
  positionSeconds: number,
  answeredIds: string[],
): VideoCheckpoint[] {
  const answered = new Set(answeredIds);
  return checkpoints
    .filter((c) => c.atSeconds <= positionSeconds && !answered.has(c.id))
    .sort((a, b) => a.atSeconds - b.atSeconds);
}

// ------------------------------------------- maker / checker / approver

export type WorkflowRole = "maker" | "checker" | "approver";
export type WorkflowStep = "draft" | "prepared" | "checked" | "approved" | "returned";

export interface WorkflowAction {
  role: WorkflowRole;
  actorId: string;
  action: "prepare" | "check" | "approve" | "return";
  note?: string;
}

/**
 * Segregation of duties as a state machine: the preparer cannot check
 * their own work, and the approver must differ from both. This is the
 * collaborative-learning core — roles rotate between learners, but one
 * person can never complete the chain alone.
 */
export function applyWorkflow(actions: WorkflowAction[]): {
  step: WorkflowStep;
  actors: Partial<Record<WorkflowRole, string>>;
  violations: string[];
} {
  let step: WorkflowStep = "draft";
  const actors: Partial<Record<WorkflowRole, string>> = {};
  const violations: string[] = [];
  for (const a of actions) {
    if (a.action === "prepare") {
      if (step !== "draft" && step !== "returned") violations.push("prepare_out_of_order");
      else {
        step = "prepared";
        actors.maker = a.actorId;
      }
    } else if (a.action === "check") {
      if (step !== "prepared") violations.push("check_out_of_order");
      else if (a.actorId === actors.maker) violations.push("maker_cannot_check_own_work");
      else {
        step = "checked";
        actors.checker = a.actorId;
      }
    } else if (a.action === "approve") {
      if (step !== "checked") violations.push("approve_out_of_order");
      else if (a.actorId === actors.maker || a.actorId === actors.checker)
        violations.push("approver_must_be_independent");
      else {
        step = "approved";
        actors.approver = a.actorId;
      }
    } else if (a.action === "return") {
      if (step !== "prepared" && step !== "checked") violations.push("return_out_of_order");
      else if (a.actorId === actors.maker) violations.push("maker_cannot_return_own_work");
      else step = "returned";
    }
  }
  return { step, actors, violations };
}

// ------------------------------------------------------------------ xAPI

export interface XapiStatement {
  actor: { objectType: "Agent"; account: { homePage: string; name: string } };
  verb: { id: string; display: Bilingual };
  object: { objectType: "Activity"; id: string; definition: { name: Bilingual } };
  result?: { success?: boolean; score?: { scaled: number; raw: number; min: 0; max: 100 } };
  context: { platform: string; language: string; extensions: Record<string, unknown> };
  timestamp: string;
}

const VERBS: Record<string, { id: string; display: Bilingual }> = {
  attempted: {
    id: "http://adlnet.gov/expapi/verbs/attempted",
    display: { ar: "حاول", en: "attempted" },
  },
  completed: {
    id: "http://adlnet.gov/expapi/verbs/completed",
    display: { ar: "أكمل", en: "completed" },
  },
  passed: { id: "http://adlnet.gov/expapi/verbs/passed", display: { ar: "اجتاز", en: "passed" } },
  failed: { id: "http://adlnet.gov/expapi/verbs/failed", display: { ar: "لم يجتز", en: "failed" } },
};

/** xAPI-shaped statement; stored/exported, not yet sent to an LRS. */
export function buildXapiStatement(input: {
  learnerId: string;
  verb: keyof typeof VERBS;
  activityId: string;
  activityName: Bilingual;
  score?: number;
  passed?: boolean;
  skillIds: string[];
  lang: "ar" | "en";
  timestamp: string;
}): XapiStatement {
  return {
    actor: {
      objectType: "Agent",
      account: { homePage: "https://careersimulation.org", name: input.learnerId },
    },
    verb: VERBS[input.verb],
    object: {
      objectType: "Activity",
      id: `https://careersimulation.org/activities/${input.activityId}`,
      definition: { name: input.activityName },
    },
    result:
      input.score === undefined
        ? undefined
        : {
            success: input.passed,
            score: {
              scaled: Math.round(input.score) / 100,
              raw: Math.round(input.score),
              min: 0,
              max: 100,
            },
          },
    context: {
      platform: "BMK Career Simulation",
      language: input.lang,
      extensions: { "https://careersimulation.org/xapi/skills": input.skillIds },
    },
    timestamp: input.timestamp,
  };
}

// ------------------------------------------------------------ offline queue

export interface QueuedAttempt {
  clientId: string;
  kind: string;
  payload: Record<string, unknown>;
  queuedAt: string;
}

/** Dedupe by clientId (first wins) and cap the queue; oldest drop first. */
export function mergeOfflineQueue(
  existing: QueuedAttempt[],
  incoming: QueuedAttempt[],
  cap = 50,
): QueuedAttempt[] {
  const seen = new Set<string>();
  const merged: QueuedAttempt[] = [];
  for (const item of [...existing, ...incoming]) {
    if (seen.has(item.clientId)) continue;
    seen.add(item.clientId);
    merged.push(item);
  }
  return merged.slice(-cap);
}
