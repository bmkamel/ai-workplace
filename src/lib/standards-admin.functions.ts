import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type StandardRow = {
  id: string;
  standard_code: string;
  framework: string;
  name_ar: string;
  name_en: string;
  current_version: string;
  published_date: string | null;
  effective_date: string | null;
  status: string;
  official_source_url: string | null;
  summary_ar: string | null;
  summary_en: string | null;
  last_checked_at: string | null;
  updated_at: string;
};

export type SourceRow = {
  id: string;
  organization: string;
  url: string;
  source_type: string;
  country: string | null;
  framework: string | null;
  language: string;
  priority: number;
  is_active: boolean;
  last_checked_at: string | null;
  last_success_at: string | null;
};

export type QueueRow = {
  id: string;
  content_id: string | null;
  standard_code: string | null;
  target_ref: string | null;
  reason_ar: string;
  reason_en: string;
  priority: string;
  risk_level: string;
  source_url: string | null;
  ai_draft: string | null;
  confidence: number | null;
  status: string;
  created_at: string;
};

async function assertAdmin(supabase: {
  rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }>;
}) {
  const { data } = await supabase.rpc("am_i_admin");
  if (!data) throw new Error("Forbidden");
}

export const listStandards = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("standards_registry")
      .select("*")
      .order("framework")
      .order("standard_code");
    if (error) throw error;
    return (data ?? []) as unknown as StandardRow[];
  });

/** Admin: register a new version. Historical versions are kept and archived, never overwritten. */
export const addStandardVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: {
      standardId: string;
      version: string;
      effectiveDate?: string | null;
      changeSummaryAr?: string;
      changeSummaryEn?: string;
      sourceUrl: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    if (!/^https?:\/\//.test(data.sourceUrl)) throw new Error("An official source URL is required");
    const { supabase } = context;

    await supabase
      .from("standards_versions")
      .update({ is_current: false, archived_at: new Date().toISOString() } as never)
      .eq("standard_id", data.standardId)
      .eq("is_current", true);

    const { error } = await supabase.from("standards_versions").insert({
      standard_id: data.standardId,
      version: data.version,
      effective_date: data.effectiveDate ?? null,
      change_summary_ar: data.changeSummaryAr ?? null,
      change_summary_en: data.changeSummaryEn ?? null,
      source_url: data.sourceUrl,
      is_current: true,
    } as never);
    if (error) throw error;

    await supabase
      .from("standards_registry")
      .update({
        current_version: data.version,
        effective_date: data.effectiveDate ?? null,
        official_source_url: data.sourceUrl,
        last_checked_at: new Date().toISOString(),
      } as never)
      .eq("id", data.standardId);

    // Impact analysis: queue every content item that references this standard.
    const { data: std } = await supabase
      .from("standards_registry")
      .select("standard_code")
      .eq("id", data.standardId)
      .single();
    const code = (std as unknown as { standard_code: string } | null)?.standard_code;
    if (code) {
      const { data: affected } = await supabase
        .from("content_items")
        .select("id")
        .eq("standard_code", code)
        .neq("status", "archived")
        .limit(200);
      const rows = (affected ?? []) as unknown as { id: string }[];
      if (rows.length) {
        await supabase.from("update_queue").insert(
          rows.map((r) => ({
            content_id: r.id,
            standard_code: code,
            reason_ar: `تحديث ${code} إلى الإصدار ${data.version} — يلزم مراجعة المحتوى المرتبط.`,
            reason_en: `${code} updated to version ${data.version} — linked content needs review.`,
            priority: "high",
            risk_level: "material",
            source_url: data.sourceUrl,
            status: "pending",
          })) as never,
        );
      }
    }
    return { ok: true };
  });

export const listStandardVersions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { standardId: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { data: rows, error } = await context.supabase
      .from("standards_versions")
      .select("id, version, effective_date, change_summary_ar, change_summary_en, source_url, is_current, created_at")
      .eq("standard_id", data.standardId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (rows ?? []) as unknown as {
      id: string;
      version: string;
      effective_date: string | null;
      change_summary_ar: string | null;
      change_summary_en: string | null;
      source_url: string | null;
      is_current: boolean;
      created_at: string;
    }[];
  });

export const listSources = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("standards_sources")
      .select("*")
      .order("priority")
      .order("organization");
    if (error) throw error;
    return (data ?? []) as unknown as SourceRow[];
  });

export const saveSource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        // Only form-editable source fields; system fields such as last_success_at are stripped.
        patch: z
          .object({
            organization: z.string().trim().min(1).max(200),
            url: z.string().trim().max(1000),
            source_type: z.string().max(50),
            country: z.string().max(100).nullable(),
            framework: z.string().max(50).nullable(),
            language: z.string().max(10),
            priority: z.number().int().min(0).max(1000),
            is_active: z.boolean(),
          })
          .partial(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    if (data.patch.url && !/^https?:\/\//.test(data.patch.url)) throw new Error("Invalid URL");
    const { supabase } = context;
    if (data.id) {
      const { error } = await supabase.from("standards_sources").update(data.patch as never).eq("id", data.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("standards_sources").insert(data.patch as never);
      if (error) throw error;
    }
    return { ok: true };
  });

export const listUpdateQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("update_queue")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) throw error;
    return (data ?? []) as unknown as QueueRow[];
  });

/** Admin: approve / reject / apply a queued update. Material changes always land here first. */
export const reviewQueueItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; action: "approve" | "reject" | "publish"; editedDraft?: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase, userId } = context;
    const now = new Date().toISOString();

    if (data.action === "publish") {
      const { data: item, error } = await supabase
        .from("update_queue")
        .select("content_id, ai_draft, source_url")
        .eq("id", data.id)
        .single();
      if (error) throw error;
      const q = item as unknown as { content_id: string | null; ai_draft: string | null; source_url: string | null };
      const body = data.editedDraft ?? q.ai_draft;
      if (q.content_id && body) {
        const { data: cur } = await supabase.from("content_items").select("*").eq("id", q.content_id).single();
        const before = cur as unknown as { version: number };
        await supabase.from("content_versions").insert({
          content_id: q.content_id,
          version: before.version,
          snapshot: cur as never,
          note: "pre-standards-update",
          created_by: userId,
        } as never);
        await supabase
          .from("content_items")
          .update({
            body_ar: body,
            source_url: q.source_url,
            last_reviewed_at: now,
            freshness_score: 100,
            version: before.version + 1,
          } as never)
          .eq("id", q.content_id);
        await supabase.from("content_activity_log").insert({
          content_id: q.content_id,
          actor_id: userId,
          action: "standards_update_published",
        } as never);
      }
    }

    const status = data.action === "reject" ? "rejected" : data.action === "approve" ? "approved" : "published";
    const { error } = await supabase
      .from("update_queue")
      .update({ status, reviewed_by: userId, reviewed_at: now } as never)
      .eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });
