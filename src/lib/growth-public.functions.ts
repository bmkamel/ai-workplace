import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PublicProfile = {
  id: string;
  full_name: string;
  professional_title: string | null;
  bio: string | null;
  country: string | null;
  points: number;
  certificates: { reference_no: string; title_en: string; title_ar: string; issued_at: string }[];
};

/** Public: only returns profiles whose owner opted in (is_public). Safe columns only. */
export const getPublicProfile = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }): Promise<PublicProfile | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: p } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, professional_title, bio, country, is_public")
      .eq("id", data.id)
      .maybeSingle();
    if (!p || !p.is_public) return null;
    const [{ data: certs }, { data: pts }] = await Promise.all([
      supabaseAdmin.from("certificates").select("reference_no, title_en, title_ar, issued_at").eq("user_id", p.id).order("issued_at", { ascending: false }),
      supabaseAdmin.from("points_ledger").select("delta").eq("user_id", p.id),
    ]);
    return {
      id: p.id,
      full_name: p.full_name || "BMK Learner",
      professional_title: p.professional_title,
      bio: p.bio,
      country: p.country,
      points: (pts ?? []).reduce((s, r) => s + (r.delta ?? 0), 0),
      certificates: certs ?? [],
    };
  });

export type LeaderRow = { rank: number; name: string; points: number; profileId: string | null };

/** Public monthly challenge leaderboard. Names shown only for public profiles. */
export const getMonthlyLeaderboard = createServerFn({ method: "GET" }).handler(async (): Promise<LeaderRow[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const { data } = await supabaseAdmin
    .from("points_ledger")
    .select("user_id, delta")
    .gte("created_at", start.toISOString())
    .gt("delta", 0)
    .limit(5000);
  const totals = new Map<string, number>();
  for (const r of data ?? []) totals.set(r.user_id, (totals.get(r.user_id) ?? 0) + r.delta);
  const top = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  if (!top.length) return [];
  const { data: profs } = await supabaseAdmin
    .from("profiles")
    .select("id, full_name, is_public")
    .in("id", top.map(([id]) => id));
  const byId = new Map((profs ?? []).map((p) => [p.id, p]));
  return top.map(([id, points], i) => {
    const p = byId.get(id);
    const pub = !!p?.is_public;
    return { rank: i + 1, points, name: pub ? p!.full_name || "BMK Learner" : "", profileId: pub ? id : null };
  });
});

export const getMyGrowth = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: p }, { count }] = await Promise.all([
      context.supabase.from("profiles").select("is_public").eq("id", context.userId).maybeSingle(),
      context.supabase.from("referrals").select("id", { count: "exact", head: true }).eq("referrer_id", context.userId),
    ]);
    const { referralCodeFor } = await import("@/lib/referral-code.server");
    return {
      userId: context.userId,
      isPublic: !!p?.is_public,
      referrals: count ?? 0,
      referralCode: await referralCodeFor(context.userId),
    };
  });

export const setProfilePublic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ isPublic: z.boolean() }).parse(d))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("profiles").update({ is_public: data.isPublic }).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const REFERRAL_POINTS = 100;
const MAX_REFERRALS_PER_30_DAYS = 5;

/** Records a referral once per new user (accounts younger than 7 days) and rewards both sides. */
export const claimReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ code: z.string().trim().min(40).max(120) }).parse(d))
  .handler(async ({ context, data: input }) => {
    // The invite code is signed by the server, so the reward can only go to
    // the person whose invite link was actually shared, never to any account id.
    const { referrerFromCode } = await import("@/lib/referral-code.server");
    const referrerId = await referrerFromCode(input.code);
    if (!referrerId) return { ok: false, reason: "invalid" };
    const data = { referrerId };
    if (data.referrerId === context.userId) return { ok: false, reason: "self" };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: u } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    const created = u?.user?.created_at ? new Date(u.user.created_at).getTime() : 0;
    if (!created || Date.now() - created > 7 * 864e5) return { ok: false, reason: "not_new" };
    // Throwaway accounts must not mint points: require a confirmed email and cap rewards per referrer.
    if (!u?.user?.email_confirmed_at) return { ok: false, reason: "unverified" };
    // Referral points require a real, completed onboarding — a throwaway
    // verified mailbox alone must not mint points for either side.
    const { data: ob } = await supabaseAdmin.from("user_onboarding")
      .select("completed").eq("user_id", context.userId).maybeSingle();
    if (!ob?.completed) return { ok: false, reason: "onboarding_incomplete" };
    const { data: ref } = await supabaseAdmin.from("profiles").select("id").eq("id", data.referrerId).maybeSingle();
    if (!ref) return { ok: false, reason: "unknown" };
    const { count: recent } = await supabaseAdmin
      .from("referrals")
      .select("referred_id", { count: "exact", head: true })
      .eq("referrer_id", data.referrerId)
      .gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString());
    if ((recent ?? 0) >= MAX_REFERRALS_PER_30_DAYS) return { ok: false, reason: "limit" };
    const { error } = await supabaseAdmin.from("referrals").insert({ referrer_id: data.referrerId, referred_id: context.userId });
    if (error) return { ok: false, reason: "exists" };
    const { awardPoints } = await import("@/lib/points.server");
    await awardPoints(data.referrerId, REFERRAL_POINTS, "referral_reward", { referred: context.userId });
    await awardPoints(context.userId, REFERRAL_POINTS, "referral_welcome", { referrer: data.referrerId });
    return { ok: true };
  });

/** Previous calendar month [start, end) in UTC as ISO strings + YYYY-MM label. */
export function previousMonthRange(now = new Date()) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return { start: start.toISOString(), end: end.toISOString(), label: start.toISOString().slice(0, 7) };
}

/** Issues a distinction certificate once if the caller finished top 3 last month. */
export const claimMonthlyDistinction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { start, end, label } = previousMonthRange();
    const dedupe = `monthly_top3:${label}`;
    const { data: existing } = await supabaseAdmin
      .from("certificates").select("id").eq("user_id", context.userId)
      .contains("metadata", { _dedupe: dedupe } as never).maybeSingle();
    if (existing) return { issued: false };
    const { data } = await supabaseAdmin
      .from("points_ledger").select("user_id, delta")
      .gte("created_at", start).lt("created_at", end).gt("delta", 0).limit(20000);
    const totals = new Map<string, number>();
    for (const r of data ?? []) totals.set(r.user_id, (totals.get(r.user_id) ?? 0) + r.delta);
    const top = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
    const rank = top.findIndex(([id]) => id === context.userId) + 1;
    if (!rank) return { issued: false };
    const { data: prof } = await supabaseAdmin.from("profiles").select("full_name, email").eq("id", context.userId).maybeSingle();
    const ref = `BMK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const { error } = await supabaseAdmin.from("certificates").insert({
      user_id: context.userId,
      reference_no: ref,
      kind: "distinction",
      title_en: `Monthly Challenge Distinction — #${rank} (${label})`,
      title_ar: `شهادة تميّز التحدي الشهري — المركز ${rank} (${label})`,
      recipient_name: prof?.full_name || prof?.email || "Recipient",
      metadata: { _dedupe: dedupe, rank, points: top[rank - 1][1] } as never,
    });
    if (error) return { issued: false };
    return { issued: true, rank };
  });
