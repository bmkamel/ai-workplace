import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const IssueInput = z.object({
  kind: z.enum(["workspace", "academy", "interview"]),
  title_en: z.string().min(2),
  title_ar: z.string().min(2),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

function generateRef(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `BMK-${ts}-${rand}`;
}

export const issueCertificate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => IssueInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", userId)
      .maybeSingle();

    const ref = generateRef();
    const { data: cert, error } = await supabase
      .from("certificates")
      .insert({
        user_id: userId,
        reference_no: ref,
        kind: data.kind,
        title_en: data.title_en,
        title_ar: data.title_ar,
        recipient_name: profile?.full_name || profile?.email || "Recipient",
        metadata: (data.metadata ?? {}) as never,
      })
      .select()
      .single();
    if (error || !cert) throw new Error(error?.message ?? "Failed to issue certificate");

    return cert;
  });
