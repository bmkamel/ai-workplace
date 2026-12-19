import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { CountryPack } from "@/data/country-packs";

/**
 * Full gated country-pack content is served only to signed-in learners.
 * The pack bodies (sections, filing calendar, COA notes, sources) never
 * ship in the client bundle; the client carries metadata only
 * (src/data/country-pack-meta.ts). Security finding 2026-12-19.
 */
export const getCountryPackContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ countryCode: z.string().min(2).max(8) }).strict().parse(d),
  )
  .handler(async ({ data }): Promise<{ pack: CountryPack | null }> => {
    const { getCountryPack } = await import("@/data/country-packs");
    return { pack: getCountryPack(data.countryCode) };
  });
