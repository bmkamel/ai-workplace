import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import {
  PUBLIC_AI_LIMITS,
  PUBLIC_AI_DAY_MS,
  publicAssistantLimitMessage,
  publicAssistantSystemPrompt,
  publicAssistantUnavailableMessage,
} from "@/lib/ai-access-policy";

/**
 * Public general-inquiry assistant (owner AI access policy, 2026-12-19).
 *
 * No account needed, strict limits, single question, nothing persisted:
 * - per-IP daily cap + burst guard + per-session daily cap (in-memory fixed
 *   windows per instance) PLUS a shared global daily ceiling reserved
 *   atomically (CAS) in ai_usage_daily under a fixed public-assistant
 *   identity before any provider call, fail-closed if the counter store is
 *   unreachable — a flood across instances cannot drain provider quota;
 * - message length capped, PII redacted by the gateway before any provider;
 * - system prompt forbids grading, answer leakage, certificates, personal
 *   data and invented prices/accreditation;
 * - no userId is passed, so no learner counter, conversation or evidence is
 *   created; honest unavailable message when no provider key is configured.
 */
export const askPublicAssistant = createServerFn({ method: "POST" })
  .inputValidator((d: { message: string; lang: "ar" | "en"; sessionId: string }) =>
    z
      .object({
        message: z.string().trim().min(2).max(PUBLIC_AI_LIMITS.maxMessageChars),
        lang: z.enum(["ar", "en"]),
        sessionId: z.string().uuid(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const ip = clientIp(getRequest().headers);

    const withinLimits =
      rateLimit(`public-ai:burst:${ip}`, PUBLIC_AI_LIMITS.burstPerIp, PUBLIC_AI_LIMITS.burstWindowMs) &&
      rateLimit(`public-ai:ip:${ip}`, PUBLIC_AI_LIMITS.perIpPerDay, PUBLIC_AI_DAY_MS) &&
      rateLimit(`public-ai:session:${data.sessionId}`, PUBLIC_AI_LIMITS.perSessionPerDay, PUBLIC_AI_DAY_MS);
    if (!withinLimits) {
      return { ok: false as const, reason: "limit" as const, answer: publicAssistantLimitMessage(data.lang) };
    }

    // Shared global ceiling across instances: reserve one call atomically in
    // ai_usage_daily (same CAS contract as the learner gateway) under a
    // fixed public identity. No FK on user_id; this row is not a learner.
    const PUBLIC_AI_COUNTER_ID = "00000000-0000-4000-8000-000000000001";
    try {
      const { checkDailyUsage } = await import("@/lib/ai-usage");
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const store = {
        async read(uid: string, day: string) {
          const { data: row, error } = await supabaseAdmin
            .from("ai_usage_daily").select("call_count").eq("user_id", uid).eq("day", day).maybeSingle();
          if (error) throw new Error("usage counter unavailable");
          return (row as { call_count?: number } | null)?.call_count ?? null;
        },
        async compareAndSwap(uid: string, day: string, expected: number | null, next: number) {
          const updated_at = new Date().toISOString();
          const { data: rows, error } = expected === null
            ? await supabaseAdmin.from("ai_usage_daily")
                .upsert({ user_id: uid, day, call_count: next, updated_at }, { onConflict: "user_id,day", ignoreDuplicates: true })
                .select("call_count")
            : await supabaseAdmin.from("ai_usage_daily")
                .update({ call_count: next, updated_at })
                .eq("user_id", uid).eq("day", day).eq("call_count", expected)
                .select("call_count");
          if (error) throw new Error("usage counter unavailable");
          return Array.isArray(rows) && rows.length === 1;
        },
      };
      const decision = await checkDailyUsage(
        store, PUBLIC_AI_COUNTER_ID, PUBLIC_AI_LIMITS.globalPerDayPerInstance, new Map(),
      );
      if (!decision.allowed) {
        return { ok: false as const, reason: "limit" as const, answer: publicAssistantLimitMessage(data.lang) };
      }
    } catch {
      // Counter store unreachable: fail closed with the honest unavailable
      // message rather than spending provider quota unbounded.
      return { ok: false as const, reason: "unavailable" as const, answer: publicAssistantUnavailableMessage(data.lang) };
    }

    try {
      const { aiChat } = await import("@/lib/ai-gateway.server");
      const result = await aiChat({
        messages: [
          { role: "system", content: publicAssistantSystemPrompt(data.lang) },
          { role: "user", content: data.message },
        ],
        temperature: 0.4,
        maxRetries: 0,
        agentCode: "public_assistant",
        operation: "public_general_inquiry",
      });
      return {
        ok: true as const,
        reason: "answered" as const,
        answer: result.content.slice(0, PUBLIC_AI_LIMITS.maxAnswerChars),
      };
    } catch {
      // Missing key, quota or upstream failure: honest fallback, never a
      // fabricated answer and never provider error text.
      return {
        ok: false as const,
        reason: "unavailable" as const,
        answer: publicAssistantUnavailableMessage(data.lang),
      };
    }
  });
