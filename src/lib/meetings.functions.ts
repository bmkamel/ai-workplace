import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Schedules a corporate "meeting" or "workshop" event tied to a workspace session.
 * Reuses public.corporate_events (no new table).
 */
const ScheduleInput = z.object({
  sessionId: z.string().uuid(),
  kind: z.enum(["meeting", "workshop"]),
  in_hours: z.number().int().min(1).max(72).default(3),
});

const TEMPLATES = {
  meeting: {
    title_ar: "اجتماع أسبوعي مع الفريق المالي",
    title_en: "Weekly finance team stand-up",
    body_ar: "اجتماع 20 دقيقة لاستعراض المهام المفتوحة، مؤشرات السيولة، والأولويات لهذا الأسبوع.",
    body_en: "20-min meeting: open tasks, liquidity indicators, weekly priorities.",
    xp: 30,
  },
  workshop: {
    title_ar: "ورشة عمل: تسوية الحسابات الشهرية",
    title_en: "Workshop: monthly account reconciliations",
    body_ar: "ورشة تطبيقية لممارسة تسوية 3 حسابات نقدية والإجراءات المصححة.",
    body_en: "Hands-on workshop reconciling 3 cash accounts + posting adjustments.",
    xp: 50,
  },
} as const;

export const scheduleWorkspaceMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ScheduleInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const tpl = TEMPLATES[data.kind];
    const due = new Date(Date.now() + data.in_hours * 3600 * 1000).toISOString();
    const { data: ev, error } = await supabase.from("corporate_events").insert({
      user_id: userId,
      session_id: data.sessionId,
      event_type: data.kind,
      severity: data.kind === "workshop" ? "medium" : "low",
      title_ar: tpl.title_ar,
      title_en: tpl.title_en,
      body_ar: tpl.body_ar,
      body_en: tpl.body_en,
      xp_reward: tpl.xp,
      due_at: due,
      status: "open",
    }).select().single();
    if (error) throw new Error(error.message);
    return ev;
  });

export const listSessionMeetings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("corporate_events")
      .select("*")
      .eq("session_id", data.sessionId)
      .in("event_type", ["meeting", "workshop"])
      .order("due_at", { ascending: true });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

/**
 * Attend a meeting/workshop: mark resolved (XP awarded via existing resolveCorporateEvent
 * behaviour would still work, but we keep a dedicated path here to also skip absence deduction).
 */
export const attendMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: ev } = await supabase
      .from("corporate_events")
      .select("xp_reward,status,event_type")
      .eq("id", data.id)
      .maybeSingle();
    if (!ev) throw new Error("Meeting not found");
    if (ev.status !== "open") return { ok: true };
    await supabase.from("corporate_events").update({
      status: "resolved",
      resolved_at: new Date().toISOString(),
    }).eq("id", data.id);
    const { awardPoints } = await import("@/lib/points.server");
    await awardPoints(userId, ev.xp_reward, `${ev.event_type}_attended`, { event_id: data.id });
    return { ok: true };
  });
