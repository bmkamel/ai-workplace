import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";
import { aiChat, type AIMessage } from "@/lib/ai-gateway.server";

/** List the signed-in user's conversations. */
export const listConversations = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_conversations")
      .select("id,title,agent_id,updated_at,created_at")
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
    const { data: conv, error: ce } = await context.supabase
      .from("assistant_conversations")
      .select("id,title,agent_id,created_at,updated_at")
      .eq("id", data.conversationId)
      .maybeSingle();
    if (ce) throw new Error(ce.message);
    if (!conv) throw new Error("Conversation not found");
    const { data: msgs, error: me } = await context.supabase
      .from("assistant_messages")
      .select("id,role,content,created_at,model")
      .eq("conversation_id", data.conversationId)
      .order("created_at", { ascending: true });
    if (me) throw new Error(me.message);
    return { conversation: conv, messages: msgs ?? [] };
  });

/** Delete a conversation. */
export const deleteConversation = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((d: { conversationId: string }) => z.object({ conversationId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("assistant_conversations")
      .delete()
      .eq("id", data.conversationId);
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
      await supabase.from("assistant_conversations").update({ agent_id: agent.id }).eq("id", conversationId);
    }

    // Load prior messages (last 30) to keep token budget sane
    const { data: prior } = await supabase
      .from("assistant_messages")
      .select("role,content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(30);

    const systemPrompt =
      agent.system_prompt?.trim() ||
      `You are ${agent.name_en} (${agent.persona ?? "BMK expert"}). Answer concisely in the user's language. Stay strictly within your professional domain.`;

    const messages: AIMessage[] = [
      { role: "system", content: systemPrompt },
      ...((prior ?? []).map((m) => ({ role: m.role as AIMessage["role"], content: m.content }))),
      { role: "user", content: data.message },
    ];

    // Persist user message first
    await supabase.from("assistant_messages").insert({
      conversation_id: conversationId,
      user_id: userId,
      role: "user",
      content: data.message,
    });

    // Call gateway
    const result = await aiChat({
      provider: agent.provider ?? "lovable",
      model: agent.model ?? undefined,
      messages,
      temperature: 0.6,
    });

    // Persist assistant message
    const { data: saved, error: se } = await supabase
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
    await supabase.from("assistant_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);

    return {
      conversationId,
      message: { id: saved.id, role: "assistant" as const, content: result.content, created_at: saved.created_at, model: result.model },
    };
  });

/** Public list of enabled agents (slim) for the assistant picker. */
export const listAgents = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ai_agents")
      .select("id,slug,name_en,name_ar,description,persona")
      .eq("enabled", true)
      .order("name_en", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });
