/**
 * Server-issued binding for paid external job lookups.
 *
 * searchExternalJobs signs every job id it returns; getJobDetails only
 * spends a paid JSearch call for an id carrying a valid, unexpired
 * signature. A signed-in caller therefore cannot choose arbitrary
 * external job ids to bill against the platform account — only ids the
 * server itself issued from a search result.
 */
const enc = new TextEncoder();

async function macHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const JOB_DETAIL_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export async function signJobDetailToken(
  secret: string,
  jobId: string,
  nowMs: number = Date.now(),
): Promise<string> {
  const expiry = nowMs + JOB_DETAIL_TOKEN_TTL_MS;
  const mac = await macHex(secret, `bmk-job-detail:${jobId}:${expiry}`);
  return `${expiry}.${mac}`;
}

export async function verifyJobDetailToken(
  secret: string,
  jobId: string,
  token: string | null | undefined,
  nowMs: number = Date.now(),
): Promise<boolean> {
  if (!secret || !token) return false;
  const [expiryRaw, mac, ...rest] = token.split(".");
  if (rest.length > 0 || !expiryRaw || !mac) return false;
  const expiry = Number(expiryRaw);
  if (!Number.isFinite(expiry) || expiry < nowMs) return false;
  const expected = await macHex(secret, `bmk-job-detail:${jobId}:${expiry}`);
  if (expected.length !== mac.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ mac.charCodeAt(i);
  return diff === 0;
}
