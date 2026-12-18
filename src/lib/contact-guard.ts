/**
 * Pure abuse caps for the anonymous contact endpoint, decided from
 * database counts (not per-instance memory) so distributed callers and
 * serverless replicas cannot multiply the allowance. Submissions beyond
 * the caps are refused; email alerts are suppressed earlier than that,
 * because every accepted message is already saved and listed for admins.
 */
export const CONTACT_MAX_PER_EMAIL_24H = 3;
export const CONTACT_MAX_GLOBAL_1H = 30;
export const CONTACT_EMAIL_MAX_PER_EMAIL_24H = 1;
export const CONTACT_EMAIL_MAX_GLOBAL_1H = 10;

export type ContactCounts = {
  /** Prior submissions from this email address in the last 24 hours. */
  sameEmail24h: number;
  /** Prior submissions from anyone in the last hour. */
  global1h: number;
};

export function contactSubmissionAllowed(counts: ContactCounts): boolean {
  return (
    counts.sameEmail24h < CONTACT_MAX_PER_EMAIL_24H &&
    counts.global1h < CONTACT_MAX_GLOBAL_1H
  );
}

export function contactEmailAlertAllowed(counts: ContactCounts): boolean {
  return (
    counts.sameEmail24h < CONTACT_EMAIL_MAX_PER_EMAIL_24H &&
    counts.global1h < CONTACT_EMAIL_MAX_GLOBAL_1H
  );
}
