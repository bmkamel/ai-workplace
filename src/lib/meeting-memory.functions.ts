import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  buildManagerFollowUp,
  buildMinutes,
  colleagueRecall,
  foldMeetingMemory,
  getMeetingTemplate,
  type MeetingKind,
  type StoredMeeting,
} from "@/lib/meeting-memory";
import { VIRTUAL_COLLEAGUES } from "@/data/virtual-colleagues";

/**
 * Meetings + colleague memory + manager follow-up — persistence.
 *
 * No new schema / live DDL: records reuse the existing
 * `mini_challenge_attempts` table (same pattern as practice evidence):
 *   meeting:<kind>:<instanceId>   challenge_type "meeting-minutes"
 *   meeting-action:<actionId>     challenge_type "meeting-action"
 * The score is always recomputed here from the deterministic templates in
 * meeting-memory.ts — a client-supplied score/minutes are never accepted —
 * and inserts use the service role because client INSERT on the table is
 * revoked (anti self-grading). Reads are scoped to the authenticated user.
 * The score measures decision quality in a simulation, not a credential.
 */

const MEETING_PREFIX = "meeting:";
const ACTION_PREFIX = "meeting-action:";

type Row = {
  challenge_key: string;
  payload: Record<string, unknown> | null;
  created_at: string;
};

function parseStored(rows: Row[]): { meetings: StoredMeeting[]; completed: Record<string, string> } {
  const meetings: StoredMeeting[] = [];
  const completed: Record<string, string> = {};
  for (const row of rows) {
    const p = row.payload ?? {};
    if (row.challenge_key.startsWith(ACTION_PREFIX)) {
      if (typeof p.actionId === "string" && p.status === "done") {
        completed[p.actionId] = row.created_at;
      }
      continue;
    }
    const m = p.meeting as StoredMeeting | undefined;
    if (
      m &&
      typeof m.instanceId === "string" &&
      getMeetingTemplate(m.kind) &&
      Array.isArray(m.decisions) &&
      Array.isArray(m.actionItems)
    ) {
      meetings.push(m);
    }
  }
  return { meetings, completed };
}

async function loadState(
  supabase: {
    from: (t: "mini_challenge_attempts") => {
      select: (c: string) => {
        eq: (c: string, v: string) => {
          like: (c: string, v: string) => {
            order: (c: string, o: { ascending: boolean }) => {
              limit: (n: number) => Promise<{ data: Row[] | null; error: { message: string } | null }>;
            };
          };
        };
      };
    };
  },
  userId: string,
) {
  const { data, error } = await supabase
    .from("mini_challenge_attempts")
    .select("challenge_key, payload, created_at")
    .eq("user_id", userId)
    .like("challenge_key", "meeting%")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  const { meetings, completed } = parseStored(data ?? []);
  return foldMeetingMemory(meetings, completed, new Date().toISOString());
}

export const getMeetingMemory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const state = await loadState(context.supabase as never, context.userId);
    const now = new Date().toISOString();
    return {
      meetings: state.meetings.slice(0, 10),
      openActions: state.openActions,
      memory: state.memory.slice(0, 60),
      followUp: buildManagerFollowUp(state, now),
      recalls: Object.fromEntries(
        VIRTUAL_COLLEAGUES.map((c) => [c.id, colleagueRecall(c.id, state)]),
      ),
    };
  });

const HoldInput = z.object({
  instanceId: z.string().uuid(),
  kind: z.enum(["standup", "weekly", "month-end", "audit-review"]),
  decisions: z
    .array(z.object({ itemId: z.string().min(1).max(60), optionId: z.string().min(1).max(60) }))
    .min(1)
    .max(6),
  confirmedItemIds: z.array(z.string().min(1).max(60)).max(6),
});

export const holdMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => HoldInput.parse(input))
  .handler(async ({ data, context }) => {
    const heldAt = new Date().toISOString();
    // Server rebuilds minutes/score from the templates; unknown item/option
    // ids or an incomplete agenda are rejected, never stored.
    const built = buildMinutes({
      instanceId: data.instanceId,
      kind: data.kind as MeetingKind,
      heldAt,
      decisions: data.decisions,
      confirmedItemIds: data.confirmedItemIds,
    });
    if (!built) throw new Error("Incomplete or invalid meeting decisions");
    const template = getMeetingTemplate(data.kind)!;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("mini_challenge_attempts").insert({
      user_id: context.userId,
      challenge_key: `${MEETING_PREFIX}${data.kind}:${data.instanceId}`,
      challenge_type: "meeting-minutes",
      stage_key: data.kind,
      score: built.meeting.score,
      max_score: 100,
      passed: built.meeting.score >= 60,
      strengths: built.meeting.decisions.filter((d) => d.quality === "good").map((d) => d.itemId),
      weak_areas: built.meeting.decisions.filter((d) => d.quality === "risky").map((d) => d.itemId),
      feedback: built.minutes.map((m) => m.en).join(" ").slice(0, 1000),
      payload: {
        source: "meeting-memory",
        title_ar: template.title.ar,
        title_en: template.title.en,
        meeting: built.meeting,
        minutes: built.minutes,
      } as never,
    });
    if (error) throw error;
    return { meeting: built.meeting, minutes: built.minutes };
  });

const CompleteInput = z.object({ actionId: z.string().min(3).max(120) });

export const completeMeetingAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => CompleteInput.parse(input))
  .handler(async ({ data, context }) => {
    // Ownership: the action must exist in this user's own stored meetings.
    const state = await loadState(context.supabase as never, context.userId);
    const known = state.meetings.some((m) =>
      m.actionItems.some((a) => a.actionId === data.actionId),
    );
    if (!known) throw new Error("Action item not found");
    if (state.completedActions[data.actionId]) return { ok: true, alreadyDone: true };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("mini_challenge_attempts").insert({
      user_id: context.userId,
      challenge_key: `${ACTION_PREFIX}${data.actionId}`,
      challenge_type: "meeting-action",
      stage_key: "action",
      score: 100,
      max_score: 100,
      passed: true,
      strengths: [],
      weak_areas: [],
      feedback: "Action item completed (learner-attested in simulation).",
      payload: { source: "meeting-memory", actionId: data.actionId, status: "done", self_reported: true } as never,
    });
    if (error) throw error;
    return { ok: true, alreadyDone: false };
  });
