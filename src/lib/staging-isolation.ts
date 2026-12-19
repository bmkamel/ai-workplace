/**
 * Staging isolation guard (Group 1 / IR-03).
 *
 * Preview and production historically shared one Lovable Cloud database, so a
 * "staging" run could silently write to production. This pure guard refuses
 * any staging target whose Supabase project ref equals production's, and
 * refuses missing/ambiguous targets instead of guessing.
 */
export type StagingVerdict =
  | { ok: true; stagingRef: string; productionRef: string }
  | { ok: false; reason: string };

/** Extract the project ref from a Supabase URL, or null if unrecognisable. */
export function supabaseProjectRef(url: string | undefined | null): string | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname;
    const match = host.match(/^([a-z0-9-]{16,})\.(?:supabase\.(?:co|in)|lovable\.cloud)$/i);
    return match ? match[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

export function verifyStagingIsolation(input: {
  stagingUrl?: string | null;
  productionUrl?: string | null;
  stagingOrigin?: string | null;
  productionOrigin?: string | null;
}): StagingVerdict {
  const stagingRef = supabaseProjectRef(input.stagingUrl);
  const productionRef = supabaseProjectRef(input.productionUrl);
  if (!stagingRef) return { ok: false, reason: "staging Supabase URL missing or unrecognisable" };
  if (!productionRef) return { ok: false, reason: "production Supabase URL missing or unrecognisable" };
  if (stagingRef === productionRef) {
    return { ok: false, reason: "staging and production share the same Supabase project" };
  }
  if (input.stagingOrigin && input.productionOrigin) {
    try {
      if (new URL(input.stagingOrigin).origin === new URL(input.productionOrigin).origin) {
        return { ok: false, reason: "staging and production share the same origin" };
      }
    } catch {
      return { ok: false, reason: "staging or production origin is not a valid URL" };
    }
  }
  return { ok: true, stagingRef, productionRef };
}
