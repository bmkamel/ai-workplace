// Server-only helper to credit points_ledger.
// public.points_ledger has no INSERT policy for users — only service_role
// can write. Import dynamically from inside server function handlers:
//   const { awardPoints } = await import("@/lib/points.server");
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { POINTS_SYSTEM_ENABLED } from "@/lib/feature-flags";


export async function awardPoints(
  userId: string,
  delta: number,
  reason: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  if (!POINTS_SYSTEM_ENABLED) return;
  if (!userId || !delta) return;


  const { error } = await supabaseAdmin.from("points_ledger").insert({
    user_id: userId,
    delta,
    reason,
    metadata: (metadata ?? {}) as never,
  });
  if (error) console.warn("[awardPoints] failed:", error.message);
}

/**
 * Idempotent variant — won't credit twice for the same (user, reason).
 */
export async function awardPointsOnce(
  userId: string,
  delta: number,
  reason: string,
  metadata?: Record<string, unknown>,
): Promise<{ awarded: boolean }> {
  if (!POINTS_SYSTEM_ENABLED) return { awarded: false };
  if (!userId || !delta) return { awarded: false };

  const { data: existing } = await supabaseAdmin
    .from("points_ledger")
    .select("id")
    .eq("user_id", userId)
    .eq("reason", reason)
    .limit(1);
  if (existing && existing.length > 0) return { awarded: false };
  const { error } = await supabaseAdmin.from("points_ledger").insert({
    user_id: userId,
    delta,
    reason,
    metadata: (metadata ?? {}) as never,
  });
  if (error) {
    console.warn("[awardPointsOnce] failed:", error.message);
    return { awarded: false };
  }
  return { awarded: true };
}
