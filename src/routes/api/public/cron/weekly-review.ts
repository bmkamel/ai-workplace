import { createFileRoute } from "@tanstack/react-router";
import { requireCronSecret } from "@/lib/cron-auth.server";

/**
 * Weekly content + standards review job.
 * Bounded batch, single-flight DB lease, idempotent progress marking,
 * paused-state guard and a persisted run report. Deterministic only — no AI calls.
 */
export const Route = createFileRoute("/api/public/cron/weekly-review")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const unauthorized = requireCronSecret(request);
        if (unauthorized) return unauthorized;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const now = new Date();
        const nowIso = now.toISOString();

        const { data: settingsRow } = await supabaseAdmin
          .from("automation_settings")
          .select("*")
          .eq("id", 1)
          .single();
        const s = settingsRow as unknown as {
          weekly_content_review: boolean;
          standards_monitoring: boolean;
          seo_improvements: boolean;
          is_paused: boolean;
          lease_until: string | null;
        } | null;

        if (!s || s.is_paused || !s.weekly_content_review) {
          return Response.json({ ok: true, skipped: "paused_or_disabled" });
        }
        if (s.lease_until && new Date(s.lease_until) > now) {
          return Response.json({ ok: true, skipped: "locked" });
        }

        // Acquire a 15 minute single-flight lease.
        const leaseUntil = new Date(now.getTime() + 15 * 60_000).toISOString();
        const { error: leaseErr } = await supabaseAdmin
          .from("automation_settings")
          .update({ lease_until: leaseUntil } as never)
          .eq("id", 1)
          .or(`lease_until.is.null,lease_until.lt.${nowIso}`);
        if (leaseErr) return Response.json({ ok: false, error: "lease_failed" }, { status: 500 });

        const { data: runRow } = await supabaseAdmin
          .from("automation_runs")
          .insert({ job_key: "weekly_review", status: "running" } as never)
          .select("id")
          .single();
        const runId = (runRow as unknown as { id: string } | null)?.id;

        const report: Record<string, number | string> = {};
        try {
          const BATCH = 200;
          const { data: items } = await supabaseAdmin
            .from("content_items")
            .select("id, status, standard_code, source_url, last_reviewed_at, updated_at, body_ar, body_en, seo_description_ar, seo_description_en, title_ar, title_en, route_path, content_type, slug, og_image_url, search_index")
            .neq("status", "archived")
            .limit(BATCH);
          const rows = (items ?? []) as unknown as {
            id: string;
            status: string;
            standard_code: string | null;
            source_url: string | null;
            last_reviewed_at: string | null;
            updated_at: string;
            body_ar: string | null;
            body_en: string | null;
            seo_description_ar: string | null;
            seo_description_en: string | null;
            title_ar: string;
            title_en: string;
            route_path: string | null;
            content_type: string;
            slug: string;
            og_image_url: string | null;
            search_index: boolean;
          }[];

          // 1. Freshness scoring (deterministic).
          let stale = 0;
          for (const r of rows) {
            const base = r.last_reviewed_at ?? r.updated_at;
            const days = (now.getTime() - new Date(base).getTime()) / 86400000;
            let score = 100;
            if (days > 30) score -= 10;
            if (days > 90) score -= 25;
            if (days > 180) score -= 30;
            if (r.standard_code && !r.source_url) score -= 20;
            score = Math.max(0, Math.min(100, score));
            if (score < 60) stale++;
            await supabaseAdmin.from("content_items").update({ freshness_score: score } as never).eq("id", r.id);
          }
          report["scanned"] = rows.length;
          report["stale"] = stale;

          // 2. SEO findings (deterministic, upserted so re-runs are idempotent).
          const findings: Record<string, unknown>[] = [];
          for (const r of rows) {
            const path = r.route_path ?? `/${r.content_type}/${r.slug}`;
            const add = (issue_key: string, severity: string, ar: string, en: string) =>
              findings.push({ page_path: path, issue_key, severity, message_ar: ar, message_en: en, status: "open" });
            if (!r.title_ar.trim() || !r.title_en.trim())
              add("missing_title", "high", "عنوان مفقود بإحدى اللغتين.", "Title missing in one language.");
            if (!(r.seo_description_ar ?? r.seo_description_en))
              add("missing_description", "high", "وصف ميتا مفقود.", "Meta description missing.");
            if (r.status === "published" && ((r.body_ar ?? "") + (r.body_en ?? "")).replace(/\s/g, "").length < 300)
              add("thin_content", "medium", "محتوى ضعيف.", "Thin content.");
            if (r.standard_code && !r.source_url)
              add("missing_source", "high", "مصدر رسمي مفقود.", "Official source missing.");
            if (!r.body_en || !r.title_en.trim())
              add("missing_translation", "medium", "ترجمة إنجليزية ناقصة.", "English translation incomplete.");
          }
          if (s.seo_improvements && findings.length) {
            await supabaseAdmin.from("seo_findings").upsert(findings as never, { onConflict: "page_path,issue_key" });
          }
          report["findings"] = findings.length;

          // 3. Standards monitoring: flag standards not verified in 90+ days.
          let flagged = 0;
          if (s.standards_monitoring) {
            const cutoff = new Date(now.getTime() - 90 * 86400000).toISOString();
            const { data: stds } = await supabaseAdmin
              .from("standards_registry")
              .select("id, standard_code, official_source_url, last_checked_at")
              .eq("status", "active")
              .or(`last_checked_at.is.null,last_checked_at.lt.${cutoff}`)
              .limit(50);
            for (const std of ((stds ?? []) as unknown as {
              standard_code: string;
              official_source_url: string | null;
            }[])) {
              const { data: exists } = await supabaseAdmin
                .from("update_queue")
                .select("id")
                .eq("standard_code", std.standard_code)
                .eq("target_ref", "source_verification")
                .eq("status", "pending")
                .maybeSingle();
              if (exists) continue;
              await supabaseAdmin.from("update_queue").insert({
                standard_code: std.standard_code,
                target_ref: "source_verification",
                reason_ar: `لم يتم التحقق من ${std.standard_code} مقابل المصدر الرسمي منذ أكثر من 90 يومًا.`,
                reason_en: `${std.standard_code} has not been verified against its official source for over 90 days.`,
                priority: "medium",
                risk_level: "material",
                source_url: std.official_source_url,
                status: "pending",
              } as never);
              flagged++;
            }
          }
          report["standards_flagged"] = flagged;

          await supabaseAdmin
            .from("automation_runs")
            .update({
              status: "success",
              finished_at: new Date().toISOString(),
              items_processed: rows.length,
              report: report as never,
            } as never)
            .eq("id", runId!);
          await supabaseAdmin
            .from("automation_settings")
            .update({ last_run_at: nowIso, lease_until: null } as never)
            .eq("id", 1);

          return Response.json({ ok: true, report });
        } catch (e) {
          const message = e instanceof Error ? e.message : String(e);
          if (runId) {
            await supabaseAdmin
              .from("automation_runs")
              .update({ status: "failed", finished_at: new Date().toISOString(), error: message } as never)
              .eq("id", runId);
          }
          await supabaseAdmin.from("automation_settings").update({ lease_until: null } as never).eq("id", 1);
          return Response.json({ ok: false, error: message }, { status: 500 });
        }
      },
    },
  },
});
