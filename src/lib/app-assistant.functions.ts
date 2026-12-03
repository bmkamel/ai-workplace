import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";
import { aiErrorMessage, logGatewayCall, reserveAiCall } from "@/lib/ai-gateway.server";
import { APP_ASSISTANT_SYSTEM_PROMPT, APP_ASSISTANT_TITLE } from "@/lib/app-help-facts";
import type { Database } from "@/integrations/supabase/types";

/**
 * In-app help assistant: one database-backed conversation per signed-in user,
 * grounded in the app facts module. Persistence reuses the existing
 * assistant_conversations / assistant_messages tables (RLS already applies),
 * scoped by a fixed title with no agent, so no schema change is needed.
 */

const MODEL = "openai/gpt-6.1-sol";
const HISTORY_TURNS = 20;
const MAX_OUTPUT_TOKENS = 900;

const assistantMessages = (supabase: SupabaseClient<Database>, conversationId: string, userId: string) =>
  supabase
    .from("assistant_messages")
    .select("id,role,content,created_at")
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

async function findConversation(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("assistant_conversations")
    .select("id,title,created_at,updated_at")
    .eq("user_id", userId)
    .eq("title", APP_ASSISTANT_TITLE)
    .is("agent_id", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ?? null;
}

export type AppAssistantMessage = { id: string; role: "user" | "assistant"; content: string; created_at: string };
export type AppAssistantState = { conversationId: string | null; messages: AppAssistantMessage[] };

/** Read the learner's single help-assistant conversation, or an empty state. */
export const getAppAssistant = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .handler(async ({ context }): Promise<AppAssistantState> => {
    const conv = await findConversation(context.supabase, context.userId);
    if (!conv) return { conversationId: null, messages: [] };
    const { data, error } = await assistantMessages(context.supabase, conv.id, context.userId);
    if (error) throw new Error(error.message);
    return {
      conversationId: conv.id,
      messages: (data ?? []).map((m) => ({
        id: m.id,
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
        created_at: m.created_at,
      })),
    };
  });

const askSchema = z.object({
  message: z.string().trim().min(1).max(4000),
  lang: z.enum(["ar", "en"]).default("ar"),
});

/**
 * Ask one question. Reserves the daily AI budget first (fail-closed), then
 * streams the model to completion on the server and persists both turns.
 */
export const askAppAssistant = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((d: unknown) => askSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Daily budget is reserved before any billed work or persistence.
    await reserveAiCall(userId);

    const existing = await findConversation(supabase, userId);
    let conversationId = existing?.id;
    if (!conversationId) {
      const { data: created, error: ce } = await supabase
        .from("assistant_conversations")
        .insert({ user_id: userId, title: APP_ASSISTANT_TITLE, agent_id: null })
        .select("id")
        .single();
      if (ce) throw new Error(ce.message);
      conversationId = created.id;
    }

    const prior = await assistantMessages(supabase, conversationId, userId);
    if (prior.error) throw new Error(prior.error.message);
    const history = (prior.data ?? []).slice(-HISTORY_TURNS);

    // Persist the user turn before calling the model so nothing is lost on failure.
    const { error: ue } = await supabase
      .from("assistant_messages")
      .insert({ conversation_id: conversationId, user_id: userId, role: "user", content: data.message });
    if (ue) throw new Error(ue.message);

    const input = [
      ...history
        .filter((m: { role: string }) => m.role === "user" || m.role === "assistant")
        .map((m: { role: string; content: string }) => ({
          role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: m.content,
        })),
      { role: "user" as const, content: data.message },
    ];

    const startedAt = Date.now();
    let answer = "";
    try {
      const stream = await streamResponse({
        model: MODEL,
        instructions: APP_ASSISTANT_SYSTEM_PROMPT,
        input,
        max_output_tokens: MAX_OUTPUT_TOKENS,
      });
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") answer += event.delta;
      }
    } catch (err) {
      void logGatewayCall({
        user_id: userId,
        agent_code: "app-help",
        provider: "lovable-gateway",
        model: MODEL,
        operation: "app_assistant",
        latency_ms: Date.now() - startedAt,
        status: "error",
        error_message: err instanceof Error ? err.message.slice(0, 500) : String(err).slice(0, 500),
        metadata: { lang: data.lang },
      });
      return { ok: false as const, reply: "", message: gatewayErrorMessage(err, data.lang) };
    }

    const reply = answer.trim();
    if (!reply) {
      return { ok: false as const, reply: "", message: data.lang === "ar" ? "لم يصل رد من المساعد. حاول مرة أخرى." : "The assistant returned no answer. Please try again." };
    }

    const { data: saved, error: se } = await supabase
      .from("assistant_messages")
      .insert({ conversation_id: conversationId, user_id: userId, role: "assistant", content: reply, model: MODEL })
      .select("id,created_at")
      .single();
    if (se) throw new Error(se.message);

    await supabase.from("assistant_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId).eq("user_id", userId);

    void logGatewayCall({
      user_id: userId,
      agent_code: "app-help",
      provider: "lovable-gateway",
      model: MODEL,
      operation: "app_assistant",
      latency_ms: Date.now() - startedAt,
      status: "success",
      metadata: { lang: data.lang, chars: reply.length },
    });

    return {
      ok: true as const,
      reply,
      message: "",
      userMessageId: `user-${Date.now()}`,
      assistantMessage: { id: saved.id, role: "assistant" as const, content: reply, created_at: saved.created_at },
    };
  });

/** Clear the learner's help-assistant conversation (messages first, then the row). */
export const clearAppAssistant = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const conv = await findConversation(supabase, userId);
    if (!conv) return { ok: true as const };
    const { error: me } = await supabase.from("assistant_messages").delete().eq("conversation_id", conv.id).eq("user_id", userId);
    if (me) throw new Error(me.message);
    const { error: ce } = await supabase.from("assistant_conversations").delete().eq("id", conv.id).eq("user_id", userId);
    if (ce) throw new Error(ce.message);
    return { ok: true as const };
  });

/** Map a gateway failure to a short bilingual message; never leaks internals. */
export function gatewayErrorMessage(err: unknown, lang: "ar" | "en"): string {
  if (err instanceof GatewayError) {
    const code = err.code;
    const ar: Record<string, string> = {
      rate_limited: "تم تجاوز حد الطلبات اليوم. حاول لاحقًا.",
      payment_required: "رصيد الذكاء الاصطناعي غير كافٍ حاليًا.",
      authentication_error: "تعذّر الاتصال بخدمة الذكاء الاصطناعي.",
      permission_denied: "هذه الخدمة غير متاحة لهذا الحساب.",
      network_error: "تعذّر الوصول إلى خدمة الذكاء الاصطناعي.",
      timeout: "انتهت مهلة الرد. حاول مرة أخرى.",
    };
    const en: Record<string, string> = {
      rate_limited: "Daily AI limit reached. Try again later.",
      payment_required: "AI credits are insufficient right now.",
      authentication_error: "Could not reach the AI service.",
      permission_denied: "This AI service is not available for this account.",
      network_error: "Could not reach the AI service.",
      timeout: "The AI service timed out. Please retry.",
    };
    if (ar[code]) return lang === "ar" ? ar[code] : en[code];
  }
  return aiErrorMessage(err, lang);
}
