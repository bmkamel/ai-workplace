import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Server-only marketplace acquisition: price/owner/published checks live in
 * the acquire_marketplace_listing RPC; the client never inserts purchases. */
export const acquireMarketplaceListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ listingId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase.rpc(
      "acquire_marketplace_listing" as never,
      { _listing_id: data.listingId } as never,
    );
    if (error) throw new Error(error.message);
    return result as { ok: boolean; already_owned: boolean; price_credits: number };
  });
