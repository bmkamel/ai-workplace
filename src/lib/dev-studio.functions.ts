import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  assertStudioAdmin,
  burstAllowed,
  checkPrompt,
  STUDIO_SYSTEM_PROMPT,
  validateProposal,
  type StudioCapabilities,
  type StudioProposal,
} from "./dev-studio";

const lastCall = new Map<string, number>();

/** Which adapters are really connected. Only AI planning can be live today. */
export const getStudioCapabilities = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StudioCapabilities> => {
    await assertStudioAdmin(context.supabase as never);
    return {
      ai: Boolean(process.env.LOVABLE_API_KEY),
      repoRead: false,
      applyPatch: false,
      sandboxTests: false,
      deploy: false,
      rollback: false,
    };
  });

export type ProposalResult =
  | { ok: true; proposal: StudioProposal; blockedFiles: string[]; injectionFlags: string[]; model: string }
  | { ok: false; error: string };

/** Ask the AI for a plan + proposed diff. Nothing is written, applied or deployed. */
export const generateDevProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { prompt: unknown; lang?: unknown }) => d)
  .handler(async ({ data, context }): Promise<ProposalResult> => {
    await assertStudioAdmin(context.supabase as never);
    const lang = data.lang === "en" ? "en" : "ar";
    const check = checkPrompt(data.prompt);
    if (!check.ok) return { ok: false, error: check.error };
    const now = Date.now();
    if (!burstAllowed(lastCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastCall.set(context.userId, now);
    const { aiJSON, aiErrorMessage } = await import("./ai-gateway.server");
    try {
      const { data: raw, result } = await aiJSON({
        provider: "lovable",
        userId: context.userId,
        agentCode: "dev_studio",
        operation: "dev_studio_proposal",
        metadata: { injection_flags: check.injectionFlags },
        messages: [
          { role: "system", content: STUDIO_SYSTEM_PROMPT },
          { role: "user", content: `<admin_request lang="${lang}">\n${check.prompt}\n</admin_request>` },
        ],
      });
      const v = validateProposal(raw);
      if (!v.ok) return { ok: false, error: v.error };
      return { ok: true, proposal: v.proposal, blockedFiles: v.blockedFiles, injectionFlags: check.injectionFlags, model: result.model };
    } catch (e) {
      return { ok: false, error: aiErrorMessage(e, lang) };
    }
  });
