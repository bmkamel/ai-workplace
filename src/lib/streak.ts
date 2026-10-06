/** Activity-streak helpers (pure, unit-tested). Days are UTC calendar days. */

export function toDayKey(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toISOString().slice(0, 10);
}

/**
 * Consecutive active days ending today — or ending yesterday, so a streak is
 * not lost before the learner has had a chance to act today.
 */
export function computeStreak(activityDates: (string | Date)[], now: Date = new Date()): number {
  const days = new Set(activityDates.map(toDayKey));
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (!days.has(toDayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (days.has(toDayKey(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function activeToday(activityDates: (string | Date)[], now: Date = new Date()): boolean {
  const today = toDayKey(now);
  return activityDates.some((d) => toDayKey(d) === today);
}
