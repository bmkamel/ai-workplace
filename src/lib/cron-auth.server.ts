import { timingSafeEqual } from "crypto";

/**
 * Validate the shared cron secret from a request's `x-cron-secret` header
 * against the server-only `CRON_SECRET` env var using a timing-safe compare.
 *
 * Returns a 401 Response when the header is missing or mismatched, otherwise
 * `null` (caller may proceed).
 */
export function requireCronSecret(request: Request): Response | null {
  const provided = request.headers.get("x-cron-secret") ?? "";
  const expected = process.env.CRON_SECRET ?? "";
  if (!provided || !expected) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  let ok = false;
  if (a.length === b.length) {
    try {
      ok = timingSafeEqual(a, b);
    } catch {
      ok = false;
    }
  }
  if (!ok) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}
