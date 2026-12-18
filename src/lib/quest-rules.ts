/**
 * Pure rules for quest rewards, shared by the server function and its tests.
 */

/** A daily reward can only be claimed for the current day (one day either side covers every time zone). */
export function isClaimableDay(dayKey: string, now: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return false;
  const day = Date.parse(`${dayKey}T00:00:00Z`);
  if (Number.isNaN(day)) return false;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.abs(day - today) <= 864e5;
}

/** A stage bonus needs every task of the stage recorded as done. */
export function stageComplete(taskKeys: readonly string[], doneKeys: Iterable<string>): boolean {
  const done = new Set(doneKeys);
  return taskKeys.length > 0 && taskKeys.every((k) => done.has(k));
}

/** A policy scenario pays only for the correct answer of a scenario that exists. */
export function scenarioAnswerIsCorrect(
  policies: ReadonlyArray<{ slug: string; scenarios: ReadonlyArray<{ key: string; correctKey: string }> }>,
  policySlug: string | undefined,
  scenarioKey: string | undefined,
  answerKey: string | undefined,
): boolean {
  if (!policySlug || !scenarioKey || !answerKey) return false;
  const scenario = policies.find((p) => p.slug === policySlug)?.scenarios.find((s) => s.key === scenarioKey);
  return !!scenario && scenario.correctKey === answerKey;
}
