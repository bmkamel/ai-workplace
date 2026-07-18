import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const IssueInput = z.object({
  kind: z.enum(["workspace", "academy", "interview"]),
  academy_slug: z.string().min(1).max(64).optional(),
});

function generateRef(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `BMK-${ts}-${rand}`;
}

const WORKSPACE_MIN_APPROVED_TASKS = 3;
const ACADEMY_PASS_THRESHOLD = 0.7;

export const issueCertificate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => IssueInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Server-side eligibility gating + server-derived title/metadata.
    let title_en = "";
    let title_ar = "";
    let metadata: Record<string, unknown> = {};

    if (data.kind === "academy") {
      const slug = data.academy_slug;
      if (!slug) throw new Error("academy_slug required");
      const [{ data: lessons }, { data: progress }] = await Promise.all([
        supabase.from("academy_lessons").select("id").eq("academy_slug", slug),
        supabase.from("academy_progress").select("lesson_id,score,total").eq("user_id", userId),
      ]);
      const total = (lessons ?? []).length;
      if (total === 0) throw new Error("Academy not found");
      const progressByLesson = new Map<string, { score: number; total: number }>();
      (progress ?? []).forEach((p) => progressByLesson.set(p.lesson_id, { score: p.score, total: p.total }));
      const passed = (lessons ?? []).filter((l) => {
        const p = progressByLesson.get(l.id);
        return p && p.total > 0 && p.score / p.total >= ACADEMY_PASS_THRESHOLD;
      }).length;
      if (passed < total) throw new Error("Academy not fully completed");
      title_en = slug === "ifrs" ? "IFRS Academy Completion" : slug === "ipsas" ? "IPSAS Academy Completion" : `${slug} Academy Completion`;
      title_ar = slug === "ifrs" ? "إتمام أكاديمية IFRS" : slug === "ipsas" ? "إتمام أكاديمية IPSAS" : `إتمام أكاديمية ${slug}`;
      metadata = { academy_slug: slug, lessons_passed: passed, lessons_total: total };
    } else if (data.kind === "workspace") {
      const { count } = await supabase
        .from("work_tasks")
        .select("id, workspace_sessions!inner(user_id)", { count: "exact", head: true })
        .eq("workspace_sessions.user_id", userId)
        .eq("status", "approved" as never);
      const approved = count ?? 0;
      if (approved < WORKSPACE_MIN_APPROVED_TASKS) {
        throw new Error(`Need at least ${WORKSPACE_MIN_APPROVED_TASKS} approved tasks`);
      }
      title_en = `Virtual Workplace Experience — ${approved} tasks`;
      title_ar = `خبرة المكتب الافتراضي — ${approved} مهام`;
      metadata = { tasks: approved };
    } else if (data.kind === "interview") {
      const { data: iv } = await supabase
        .from("interviews")
        .select("id,overall_score,decision")
        .eq("user_id", userId)
        .eq("status", "completed")
        .eq("decision", "accepted")
        .order("completed_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!iv) throw new Error("No accepted interview on record");
      title_en = "Interview Excellence Certificate";
      title_ar = "شهادة تميّز في المقابلات";
      metadata = { interview_id: iv.id, overall_score: iv.overall_score };
    }

    // One certificate per kind+identity, avoid dupes.
    const dedupeKey =
      data.kind === "academy"
        ? `academy:${data.academy_slug}`
        : data.kind === "workspace"
          ? `workspace`
          : `interview:${(metadata as { interview_id?: string }).interview_id ?? ""}`;
    const { data: existing } = await supabase
      .from("certificates")
      .select("id")
      .eq("user_id", userId)
      .eq("kind", data.kind)
      .contains("metadata", { _dedupe: dedupeKey } as never)
      .maybeSingle();
    if (existing) throw new Error("Certificate already issued");
    metadata._dedupe = dedupeKey;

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
        title_en,
        title_ar,
        recipient_name: profile?.full_name || profile?.email || "Recipient",
        metadata: metadata as never,
      })
      .select()
      .single();
    if (error || !cert) throw new Error(error?.message ?? "Failed to issue certificate");

    return cert;
  });
