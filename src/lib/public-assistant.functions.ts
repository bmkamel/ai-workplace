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
 * - per-IP daily cap + burst guard + per-session daily cap + instance ceiling
 *   (in-memory fixed windows: per server instance, so they blunt abuse and
 *   bound cost; they are not a distributed quota — a shared counter needs a
 *   table, which needs owner-approved DDL, so it is not claimed here);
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
      rateLimit(`public-ai:session:${data.sessionId}`, PUBLIC_AI_LIMITS.perSessionPerDay, PUBLIC_AI_DAY_MS) &&
      rateLimit("public-ai:global", PUBLIC_AI_LIMITS.globalPerDayPerInstance, PUBLIC_AI_DAY_MS);
    if (!withinLimits) {
      return { ok: false as const, reason: "limit" as const, answer: publicAssistantLimitMessage(data.lang) };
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
