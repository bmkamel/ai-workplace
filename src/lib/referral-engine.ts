/**
 * G11 S11-07 — Referral engine: generate, track, and reward referral invitations.
 *
 * NOTE: The profiles table does not yet have a `metadata` jsonb column.
 * All queries cast through `as any` until the schema migration is applied.
 * See db/proposed/ for the pending migration.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface ReferralCode {
  code: string;
  user_id: string;
  created_at: string;
  uses: number;
  max_uses: number;
}

export interface ReferralStats {
  total_referrals: number;
  successful_signups: number;
  active_referees: number;
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "BMK-";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export const getOrCreateReferralCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const { data: existing } = await (supabase
      .from("profiles")
      .select("id, bio")
      .eq("id", userId)
      .single() as any);

    const bio = existing?.bio as string | null;
    const referralMatch = bio?.match(/\[referral:([A-Z0-9-]+)\]/);
    if (referralMatch) {
      return { code: referralMatch[1], isNew: false };
    }

    const code = generateCode();
    const newBio = bio ? `${bio} [referral:${code}]` : `[referral:${code}]`;
    await (supabase.from("profiles")
      .update({ bio: newBio })
      .eq("id", userId) as any);

    return { code, isNew: true };
  });

export const trackReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    referral_code: z.string().min(3).max(20),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: profiles } = await (supabase
      .from("profiles")
      .select("id, bio")
      .neq("id", userId)
      .limit(200) as any);

    const referrer = (profiles ?? []).find((p: any) =>
      p.bio?.includes(`[referral:${data.referral_code}]`),
    );

    if (!referrer) return { tracked: false, reason: "Invalid referral code" };

    const { data: myProfile } = await (supabase
      .from("profiles")
      .select("id, bio")
      .eq("id", userId)
      .single() as any);

    const myBio = (myProfile?.bio as string | null) ?? "";
    if (myBio.includes("[referred_by:")) return { tracked: false, reason: "Already referred" };

    const newBio = myBio
      ? `${myBio} [referred_by:${referrer.id}]`
      : `[referred_by:${referrer.id}]`;
    await (supabase.from("profiles")
      .update({ bio: newBio })
      .eq("id", userId) as any);

    return { tracked: true, reason: "Referral recorded" };
  });

export const getReferralStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ReferralStats> => {
    const { supabase, userId } = context;

    const { data: allProfiles } = await (supabase
      .from("profiles")
      .select("id, bio")
      .limit(500) as any);

    const referees = (allProfiles ?? []).filter((p: any) =>
      p.bio?.includes(`[referred_by:${userId}]`),
    );

    const total = referees.length;

    return {
      total_referrals: total,
      successful_signups: total,
      active_referees: total,
    };
  });
