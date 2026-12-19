/**
 * Pure abuse caps for the anonymous contact endpoint, decided from
 * database counts (not per-instance memory) so distributed callers and
 * serverless replicas cannot multiply the allowance.
 *
 * Submission refusal is keyed to the SENDER (authenticated user id, or an
 * HMAC hash of the edge-observed client IP), never to the email address
 * typed into the form: that address is unverified, so capping by it let
 * anyone block a victim's address by submitting it repeatedly (panel
 * 2026-12-19 15:34). The typed email and the global volume only suppress
 * the email alert, because every accepted message is already saved and
 * listed for admins.
 */
export const CONTACT_MAX_PER_SENDER_24H = 5;
export const CONTACT_EMAIL_MAX_PER_EMAIL_24H = 1;
export const CONTACT_EMAIL_MAX_GLOBAL_1H = 10;

export type ContactCounts = {
  /** Prior submissions from this sender (user id / IP hash) in 24 hours. */
  sameSender24h: number;
  /** Prior submissions naming this email address in the last 24 hours. */
  sameEmail24h: number;
  /** Prior submissions from anyone in the last hour. */
  global1h: number;
};

export function contactSubmissionAllowed(counts: ContactCounts): boolean {
  return counts.sameSender24h < CONTACT_MAX_PER_SENDER_24H;
}

export function contactEmailAlertAllowed(counts: ContactCounts): boolean {
  return (
    counts.sameEmail24h < CONTACT_EMAIL_MAX_PER_EMAIL_24H &&
    counts.global1h < CONTACT_EMAIL_MAX_GLOBAL_1H
  );
}
