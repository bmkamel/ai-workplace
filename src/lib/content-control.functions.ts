import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ContentStatus = "draft" | "published" | "hidden" | "scheduled" | "archived";

export type ContentItem = {
  id: string;
  content_type: string;
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string | null;
  summary_en: string | null;
  body_ar: string | null;
  body_en: string | null;
  status: ContentStatus;
  is_visible: boolean;
  is_featured: boolean;
  show_in_nav: boolean;
  show_on_homepage: boolean;
  search_index: boolean;
  ar_enabled: boolean;
  en_enabled: boolean;
  publish_at: string | null;
  unpublish_at: string | null;
  display_order: number;
  route_path: string | null;
  seo_title_ar: string | null;
  seo_title_en: string | null;
  seo_description_ar: string | null;
  seo_description_en: string | null;
  og_image_url: string | null;
  standard_code: string | null;
  source_url: string | null;
  last_reviewed_at: string | null;
  freshness_score: number;
  version: number;
  created_at: string;
  updated_at: string;
};

export const CONTENT_TYPES = [
  "page",
  "course",
  "learning_path",
  "lesson",
  "simulation",
  "assessment",
  "quiz",
  "question",
  "article",
  "blog_post",
  "case_study",
  "video",
  "resource",
  "career_profile",
  "skill",
  "certificate_program",
  "faq",
  "announcement",
  "homepage_section",
  "testimonial",
  "marketing_block",
] as const;

async function assertAdmin(supabase: {
  rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }>;
}) {
  const { data } = await supabase.rpc("am_i_admin");
  if (!data) throw new Error("Forbidden");
}

/** Admin: full catalog (all statuses). */
export const listContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("content_items")
      .select("*")
      .order("content_type")
      .order("display_order")
      .order("updated_at", { ascending: false })
      .limit(1000);
    if (error) throw error;
    return (data ?? []) as unknown as ContentItem[];
  });

/** Admin: create or update an item, snapshotting the previous version. */
export const saveContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id?: string; patch: Partial<ContentItem> }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase, userId } = context;

    if (!data.id) {
      const patch = data.patch;
      if (!patch.content_type || !patch.slug) throw new Error("content_type and slug are required");
      const { data: row, error } = await supabase
        .from("content_items")
        .insert({ ...patch, created_by: userId } as never)
        .select("*")
        .single();
      if (error) throw error;
      const created = row as unknown as ContentItem;
      await supabase.from("content_activity_log").insert({
        content_id: created.id,
        actor_id: userId,
        action: "create",
        new_status: created.status,
      } as never);
      return created;
    }

    const { data: prev, error: prevErr } = await supabase
      .from("content_items")
      .select("*")
      .eq("id", data.id)
      .single();
    if (prevErr) throw prevErr;
    const before = prev as unknown as ContentItem;

    await supabase.from("content_versions").insert({
      content_id: before.id,
      version: before.version,
      snapshot: before as never,
      created_by: userId,
    } as never);

    const { data: row, error } = await supabase
      .from("content_items")
      .update({ ...data.patch, version: before.version + 1 } as never)
      .eq("id", data.id)
      .select("*")
      .single();
    if (error) throw error;
    const after = row as unknown as ContentItem;

    await supabase.from("content_activity_log").insert({
      content_id: after.id,
      actor_id: userId,
      action: "update",
      old_status: before.status,
      new_status: after.status,
      details: { fields: Object.keys(data.patch) } as never,
    } as never);
    return after;
  });

/** Admin: bulk status / flag actions. Never deletes. */
export const bulkContentAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: {
      ids: string[];
      action: "publish" | "hide" | "archive" | "draft" | "feature" | "unfeature" | "index" | "noindex";
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase, userId } = context;
    const ids = data.ids.slice(0, 200);
    if (ids.length === 0) return { updated: 0 };

    const patch: Record<string, unknown> = {};
    switch (data.action) {
      case "publish":
        patch["status"] = "published";
        patch["is_visible"] = true;
        break;
      case "hide":
        patch["status"] = "hidden";
        patch["is_visible"] = false;
        break;
      case "archive":
        patch["status"] = "archived";
        break;
      case "draft":
        patch["status"] = "draft";
        break;
      case "feature":
        patch["is_featured"] = true;
        break;
      case "unfeature":
        patch["is_featured"] = false;
        break;
      case "index":
        patch["search_index"] = true;
        break;
      case "noindex":
        patch["search_index"] = false;
        break;
    }

    const { error } = await supabase.from("content_items").update(patch as never).in("id", ids);
    if (error) throw error;

    await supabase.from("content_activity_log").insert(
      ids.map((id) => ({
        content_id: id,
        actor_id: userId,
        action: `bulk_${data.action}`,
        new_status: (patch["status"] as string) ?? null,
      })) as never,
    );
    return { updated: ids.length };
  });

/** Admin: version history for one item. */
export const listContentVersions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { contentId: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { data: rows, error } = await context.supabase
      .from("content_versions")
      .select("id, version, snapshot, note, created_at")
      .eq("content_id", data.contentId)
      .order("version", { ascending: false })
      .limit(50);
    if (error) throw error;
    return (rows ?? []) as unknown as {
      id: string;
      version: number;
      snapshot: ContentItem;
      note: string | null;
      created_at: string;
    }[];
  });

/** Admin: restore a previous version (creates a new version, never destroys). */
export const restoreContentVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { contentId: string; versionId: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase, userId } = context;
    const { data: ver, error } = await supabase
      .from("content_versions")
      .select("snapshot, version")
      .eq("id", data.versionId)
      .single();
    if (error) throw error;
    const snap = (ver as unknown as { snapshot: ContentItem }).snapshot;

    const { data: cur } = await supabase
      .from("content_items")
      .select("*")
      .eq("id", data.contentId)
      .single();
    const before = cur as unknown as ContentItem;
    await supabase.from("content_versions").insert({
      content_id: data.contentId,
      version: before.version,
      snapshot: before as never,
      note: "pre-restore",
      created_by: userId,
    } as never);

    const {
      id: _id,
      created_at: _c,
      updated_at: _u,
      version: _v,
      ...restorable
    } = snap as ContentItem & Record<string, unknown>;
    const { error: upErr } = await supabase
      .from("content_items")
      .update({ ...restorable, version: before.version + 1 } as never)
      .eq("id", data.contentId);
    if (upErr) throw upErr;

    await supabase.from("content_activity_log").insert({
      content_id: data.contentId,
      actor_id: userId,
      action: "restore_version",
      details: { restored_from: snap.version } as never,
    } as never);
    return { ok: true };
  });

/** Admin: recent activity log. */
export const listContentActivity = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("content_activity_log")
      .select("id, content_id, actor_id, action, old_status, new_status, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return (data ?? []) as unknown as {
      id: string;
      content_id: string | null;
      actor_id: string | null;
      action: string;
      old_status: string | null;
      new_status: string | null;
      created_at: string;
    }[];
  });
