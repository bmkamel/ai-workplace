import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  if (!(data ?? []).some((r: { role: string }) => r.role === "admin")) {
    throw new Error("Unauthorized");
  }
}

/** Admin: list all agents with full fields (including system_prompt + persona). */
export const adminListAgents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("ai_agents")
      .select("*")
      .order("name_en");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

/** Admin: update an agent's editable fields. */
export const adminUpdateAgent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: {
    id: string;
    description?: string | null;
    persona?: string | null;
    system_prompt?: string | null;
    version?: string;
    provider?: string;
    model?: string;
  }) => z.object({
    id: z.string().uuid(),
    description: z.string().nullable().optional(),
    persona: z.string().nullable().optional(),
    system_prompt: z.string().nullable().optional(),
    version: z.string().optional(),
    provider: z.string().optional(),
    model: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { id, ...rest } = data;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("ai_agents").update(rest).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
