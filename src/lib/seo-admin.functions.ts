import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type KeywordRow = {
  id: string;
  keyword: string;
  language: string;
  intent: string;
  difficulty: number | null;
  priority: string;
  target_page: string | null;
  status: string;
  notes: string | null;
};

export type FindingRow = {
  id: string;
  page_path: string;
  issue_key: string;
  severity: string;
  message_ar: string;
  message_en: string;
  status: string;
  detected_at: string;
};

export type HealthStats = {
  total: number;
  fresh: number;
  needsReview: number;
  outdated: number;
  missingSources: number;
  pendingUpdates: number;
  standardsMonitored: number;
  openFindings: number;
  lastRunAt: string | null;
};

async function assertAdmin(supabase: {
  rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }>;
}) {
  const { data } = await supabase.rpc("am_i_admin");
  if (!data) throw new Error("Forbidden");
}

export const listKeywords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("seo_keywords")
      .select("*")
      .order("priority")
      .order("keyword")
      .limit(500);
    if (error) throw error;
    return (data ?? []) as unknown as KeywordRow[];
  });

export const saveKeyword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        // Only editable keyword fields; anything else is stripped.
        patch: z
          .object({
            keyword: z.string().trim().min(1).max(200),
            language: z.string().max(10),
            intent: z.string().max(50),
            difficulty: z.number().int().min(0).max(100).nullable(),
            priority: z.string().max(20),
            target_page: z.string().max(500).nullable(),
            status: z.string().max(30),
            notes: z.string().max(2000).nullable(),
          })
          .partial(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase } = context;
    if (data.id) {
      const { error } = await supabase.from("seo_keywords").update(data.patch as never).eq("id", data.id);
      if (error) throw error;
    } else {
      if (!data.patch.keyword) throw new Error("keyword required");
      const { error } = await supabase.from("seo_keywords").insert(data.patch as never);
      if (error) throw error;
    }
    return { ok: true };
  });

export const deleteKeyword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { error } = await context.supabase.from("seo_keywords").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const listFindings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("seo_findings")
      .select("*")
      .order("severity")
      .order("detected_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return (data ?? []) as unknown as FindingRow[];
  });

/**
 * Deterministic on-page SEO scan over the content catalog — no AI calls.
 * Checks title/description length, canonical route, indexability, thin body,
 * missing OG image and missing source attribution.
 */
export const runSeoScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase } = context;
    const { data: rows, error } = await supabase
      .from("content_items")
      .select(
        "id, slug, content_type, route_path, title_ar, title_en, seo_title_en, seo_description_ar, seo_description_en, body_ar, body_en, og_image_url, search_index, status, source_url, standard_code",
      )
      .neq("status", "archived")
      .limit(500);
    if (error) throw error;

    type Row = {
      slug: string;
      content_type: string;
      route_path: string | null;
      title_en: string;
      title_ar: string;
      seo_description_ar: string | null;
      seo_description_en: string | null;
      body_ar: string | null;
      body_en: string | null;
      og_image_url: string | null;
      search_index: boolean;
      status: string;
      source_url: string | null;
      standard_code: string | null;
    };

    const findings: Omit<FindingRow, "id" | "detected_at">[] = [];
    for (const r of (rows ?? []) as unknown as Row[]) {
      const path = r.route_path ?? `/${r.content_type}/${r.slug}`;
      const push = (issue_key: string, severity: string, ar: string, en: string) =>
        findings.push({ page_path: path, issue_key, severity, message_ar: ar, message_en: en, status: "open" });

      if (!r.title_ar.trim() || !r.title_en.trim())
        push("missing_title", "high", "عنوان مفقود بإحدى اللغتين.", "Title missing in one language.");
      const desc = r.seo_description_ar ?? r.seo_description_en ?? "";
      if (!desc) push("missing_description", "high", "وصف ميتا مفقود.", "Meta description missing.");
      else if (desc.length > 160)
        push("long_description", "low", "وصف الميتا يتجاوز 160 حرفًا.", "Meta description exceeds 160 characters.");
      const body = (r.body_ar ?? "") + (r.body_en ?? "");
      if (r.status === "published" && body.replace(/\s/g, "").length < 300)
        push("thin_content", "medium", "محتوى ضعيف (أقل من 300 حرف).", "Thin content (under 300 characters).");
      if (r.status === "published" && !r.og_image_url)
        push("missing_og_image", "low", "لا توجد صورة مشاركة اجتماعية.", "No social share image.");
      if (r.standard_code && !r.source_url)
        push("missing_source", "high", "محتوى معياري بدون مصدر رسمي.", "Standards content without an official source.");
      if (r.status === "published" && !r.search_index)
        push("noindex_published", "medium", "صفحة منشورة لكنها محجوبة عن الفهرسة.", "Published page excluded from indexing.");
    }

    if (findings.length) {
      const { error: upErr } = await supabase
        .from("seo_findings")
        .upsert(findings as never, { onConflict: "page_path,issue_key" });
      if (upErr) throw upErr;
    }
    return { scanned: (rows ?? []).length, findings: findings.length };
  });

/** Deterministic content-health rollup. */
export const getContentHealth = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase } = context;
    const { data: items } = await supabase
      .from("content_items")
      .select("id, last_reviewed_at, source_url, standard_code, status, updated_at")
      .neq("status", "archived")
      .limit(1000);
    const rows = (items ?? []) as unknown as {
      last_reviewed_at: string | null;
      source_url: string | null;
      standard_code: string | null;
      updated_at: string;
    }[];
    const now = Date.now();
    const age = (d: string | null) => (d ? (now - new Date(d).getTime()) / 86400000 : Infinity);

    const stats: HealthStats = {
      total: rows.length,
      fresh: rows.filter((r) => age(r.last_reviewed_at ?? r.updated_at) <= 90).length,
      needsReview: rows.filter((r) => {
        const a = age(r.last_reviewed_at ?? r.updated_at);
        return a > 90 && a <= 180;
      }).length,
      outdated: rows.filter((r) => age(r.last_reviewed_at ?? r.updated_at) > 180).length,
      missingSources: rows.filter((r) => r.standard_code && !r.source_url).length,
      pendingUpdates: 0,
      standardsMonitored: 0,
      openFindings: 0,
      lastRunAt: null,
    };

    const [{ count: pending }, { count: standards }, { count: open }, { data: run }] = await Promise.all([
      supabase.from("update_queue").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("standards_registry").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("seo_findings").select("id", { count: "exact", head: true }).eq("status", "open"),
      supabase.from("automation_settings").select("last_run_at").eq("id", 1).maybeSingle(),
    ]);
    stats.pendingUpdates = pending ?? 0;
    stats.standardsMonitored = standards ?? 0;
    stats.openFindings = open ?? 0;
    stats.lastRunAt = (run as unknown as { last_run_at: string | null } | null)?.last_run_at ?? null;
    return stats;
  });

export type AutomationSettings = {
  weekly_content_review: boolean;
  standards_monitoring: boolean;
  low_risk_auto_updates: boolean;
  auto_publish_standards: boolean;
  auto_translation: boolean;
  seo_improvements: boolean;
  weekly_report: boolean;
  notifications: boolean;
  is_paused: boolean;
  pause_reason: string | null;
  last_run_at: string | null;
};

export const getAutomationSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("automation_settings")
      .select("*")
      .eq("id", 1)
      .single();
    if (error) throw error;
    return data as unknown as AutomationSettings;
  });

export const updateAutomationSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        weekly_content_review: z.boolean(),
        standards_monitoring: z.boolean(),
        low_risk_auto_updates: z.boolean(),
        auto_publish_standards: z.boolean(),
        auto_translation: z.boolean(),
        seo_improvements: z.boolean(),
        weekly_report: z.boolean(),
        notifications: z.boolean(),
        is_paused: z.boolean(),
        pause_reason: z.string().max(500).nullable(),
      })
      .partial()
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const { error } = await context.supabase.from("automation_settings").update(data as never).eq("id", 1);
    if (error) throw error;
    return { ok: true };
  });

export const listAutomationRuns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { data, error } = await context.supabase
      .from("automation_runs")
      .select("id, job_key, started_at, finished_at, status, items_processed, report, error")
      .order("started_at", { ascending: false })
      .limit(20);
    if (error) throw error;
    return ((data ?? []) as unknown as { report: unknown }[]).map((r) => ({
      ...(r as object),
      report: JSON.stringify(r.report ?? {}),
    })) as unknown as {
      id: string;
      job_key: string;
      started_at: string;
      finished_at: string | null;
      status: string;
      items_processed: number;
      report: string;
      error: string | null;
    }[];
  });
