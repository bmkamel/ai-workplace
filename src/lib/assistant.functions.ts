import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";
import { aiChat, type AIMessage } from "@/lib/ai-gateway.server";
import { requireOwnedConversation } from "@/lib/record-ownership";

/** List the signed-in user's conversations. */
export const listConversations = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_conversations")
      .select("id,title,agent_id,updated_at,created_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

/** Get one conversation with its messages. */
export const getConversation = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((d: { conversationId: string }) => z.object({ conversationId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const conv = await requireOwnedConversation(context.supabase, context.userId, data.conversationId);
    const { data: msgs, error: me } = await context.supabase
      .from("assistant_messages")
      .select("id,role,content,created_at,model")
      .eq("conversation_id", data.conversationId)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (me) throw new Error(me.message);
    return { conversation: conv, messages: msgs ?? [] };
  });

/** Delete a conversation. */
export const deleteConversation = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((d: { conversationId: string }) => z.object({ conversationId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireOwnedConversation(context.supabase, context.userId, data.conversationId);
    const { error } = await context.supabase
      .from("assistant_conversations")
      .delete()
      .eq("id", data.conversationId)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Send a message to an agent. Creates the conversation if needed; persists user + assistant turns. */
export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((d: { conversationId?: string; agentId: string; message: string }) =>
    z.object({
      conversationId: z.string().uuid().optional(),
      agentId: z.string().uuid(),
      message: z.string().trim().min(1).max(8000),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Verify supplied parent before privileged reads, writes or billed AI work.
    if (data.conversationId) await requireOwnedConversation(supabase, userId, data.conversationId);

    // Load agent config via admin client — system_prompt/persona are restricted columns
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: agent, error: ae } = await supabaseAdmin
      .from("ai_agents")
      .select("id,name_en,name_ar,system_prompt,persona,provider,model,enabled")
      .eq("id", data.agentId)
      .maybeSingle();
    if (ae) throw new Error(ae.message);
    if (!agent || !agent.enabled) throw new Error("Agent unavailable");

    // Create conversation if missing
    let conversationId = data.conversationId;
    if (!conversationId) {
      const title = data.message.slice(0, 60);
      const { data: created, error: ce } = await supabase
        .from("assistant_conversations")
        .insert({ user_id: userId, agent_id: agent.id, title })
        .select("id")
        .single();
      if (ce) throw new Error(ce.message);
      conversationId = created.id;
    } else {
      // bump updated_at
      const { error } = await supabase.from("assistant_conversations").update({ agent_id: agent.id }).eq("id", conversationId).eq("user_id", userId);
      if (error) throw new Error(error.message);
    }

    // Load prior messages (last 30) to keep token budget sane
    const { data: prior, error: historyError } = await supabase
      .from("assistant_messages")
      .select("role,content")
      .eq("conversation_id", conversationId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);

    if (historyError) throw new Error(historyError.message);

    const systemPrompt =
      agent.system_prompt?.trim() ||
      `You are ${agent.name_en} (${agent.persona ?? "BMK expert"}). Answer concisely in the user's language. Stay strictly within your professional domain.`;

    const messages: AIMessage[] = [
      { role: "system", content: systemPrompt },
      ...((prior ?? []).reverse().filter((m) => m.role === "user" || m.role === "assistant").map((m) => ({ role: m.role as AIMessage["role"], content: m.content }))),
      { role: "user", content: data.message },
    ];

    // Persist user message first
    const { error: userMessageError } = await supabase.from("assistant_messages").insert({
      conversation_id: conversationId,
      user_id: userId,
      role: "user",
      content: data.message,
    });

    if (userMessageError) throw new Error(userMessageError.message);

    // Call gateway
    const result = await aiChat({
      // No pinned provider → free-first fallback chain; a DB-pinned agent keeps its model.
      provider: agent.provider ?? undefined,
      model: agent.provider ? (agent.model ?? undefined) : undefined,
      messages,
      temperature: 0.6,
      userId, agentCode: agent.id, operation: "assistant_message",
    });

    // Persist assistant message
    // Assistant turns are server writes (0024: clients may insert only own user turns).
    const { data: saved, error: se } = await supabaseAdmin
      .from("assistant_messages")
      .insert({
        conversation_id: conversationId,
        user_id: userId,
        role: "assistant",
        content: result.content,
        model: result.model,
      })
      .select("id,created_at")
      .single();
    if (se) throw new Error(se.message);

    // Touch conversation
    const { error: touchError } = await supabase.from("assistant_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId).eq("user_id", userId);
    if (touchError) throw new Error(touchError.message);

    return {
      conversationId,
      message: { id: saved.id, role: "assistant" as const, content: result.content, created_at: saved.created_at, model: result.model },
    };
  });

/** Signed-in list of enabled agents (slim, no persona/system prompt) for the picker. */
export const listAgents = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ai_agents")
      .select("id,slug,name_en,name_ar,description")
      .eq("enabled", true)
      .order("name_en", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });
