import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  message: string;
  plan_code: string | null;
  locale: string;
  status: string;
  source_path: string | null;
  user_id: string | null;
  created_at: string;
  handled_at: string | null;
  handled_by: string | null;
};

async function assertAdmin(supabase: {
  rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }>;
}) {
  const { data } = await supabase.rpc("am_i_admin");
  if (!data) throw new Error("Forbidden");
}

/** Admin: list contact submissions with optional status / plan / date filters. */
export const listContactSubmissions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        status: z.string().max(40).optional().nullable(),
        planCode: z.string().max(60).optional().nullable(),
        from: z.string().max(30).optional().nullable(),
        to: z.string().max(30).optional().nullable(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    let q = context.supabase
      .from("contact_submissions")
      .select("id,name,email,organization,message,plan_code,locale,status,source_path,user_id,created_at,handled_at,handled_by")
      .order("created_at", { ascending: false })
      .limit(500);

    if (data.status) q = q.eq("status", data.status);
    if (data.planCode) q = q.eq("plan_code", data.planCode);
    if (data.from) q = q.gte("created_at", new Date(data.from).toISOString());
    if (data.to) {
      const end = new Date(data.to);
      end.setHours(23, 59, 59, 999);
      q = q.lte("created_at", end.toISOString());
    }

    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return (rows ?? []) as unknown as ContactSubmission[];
  });

/** Admin: mark a submission handled (or reopen it). */
export const setContactSubmissionStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["new", "handled"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const handled = data.status === "handled";
    const { error } = await context.supabase
      .from("contact_submissions")
      .update({
        status: data.status,
        handled_at: handled ? new Date().toISOString() : null,
        handled_by: handled ? context.userId : null,
      } as never)
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
