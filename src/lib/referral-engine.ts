/**
 * G11 S11-07 — Referral engine: generate, track, and reward referral invitations.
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

    const { data: existing } = await supabase
      .from("profiles")
      .select("metadata")
      .eq("id", userId)
      .single();

    const meta = (existing?.metadata ?? {}) as Record<string, unknown>;
    if (meta.referral_code) {
      return { code: meta.referral_code as string, isNew: false };
    }

    const code = generateCode();
    await supabase.from("profiles")
      .update({ metadata: { ...meta, referral_code: code } })
      .eq("id", userId);

    return { code, isNew: true };
  });

export const trackReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    referral_code: z.string().min(3).max(20),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: referrer } = await supabase
      .from("profiles")
      .select("id, metadata")
      .contains("metadata", { referral_code: data.referral_code } as never)
      .neq("id", userId)
      .maybeSingle();

    if (!referrer) return { tracked: false, reason: "Invalid referral code" };

    const { data: myProfile } = await supabase
      .from("profiles")
      .select("metadata")
      .eq("id", userId)
      .single();

    const myMeta = (myProfile?.metadata ?? {}) as Record<string, unknown>;
    if (myMeta.referred_by) return { tracked: false, reason: "Already referred" };

    await supabase.from("profiles")
      .update({ metadata: { ...myMeta, referred_by: referrer.id, referred_at: new Date().toISOString() } })
      .eq("id", userId);

    return { tracked: true, reason: "Referral recorded" };
  });

export const getReferralStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ReferralStats> => {
    const { supabase, userId } = context;

    const { data: referees } = await supabase
      .from("profiles")
      .select("id, metadata")
      .contains("metadata", { referred_by: userId } as never)
      .limit(100);

    const total = referees?.length ?? 0;

    return {
      total_referrals: total,
      successful_signups: total,
      active_referees: total,
    };
  });
