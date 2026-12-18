import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";


export type UpcomingCertificate = {
  kind: "academy" | "workspace" | "interview";
  slug?: string;
  title_en: string;
  title_ar: string;
  completed: number;
  required: number;
  percent: number;
  nextStep: { label_en: string; label_ar: string; href: string };
};

export const listUpcomingCertificates = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<UpcomingCertificate[]> => {
    const { supabase, userId } = context;
    const { supabaseAdmin: lessonsAdmin } = await import("@/integrations/supabase/client.server");
    const [
      { data: lessons },
      { data: progress },
      { data: issued },
      { data: tasks },
      { data: acceptedInterview },
    ] = await Promise.all([
      lessonsAdmin.from("academy_lessons").select("id, academy_slug"),
      supabase.from("academy_progress").select("lesson_id, score, total").eq("user_id", userId),
      supabase.from("certificates").select("kind, metadata").eq("user_id", userId),
      supabase
        .from("work_tasks")
        .select("id, workspace_sessions!inner(user_id)")
        .eq("workspace_sessions.user_id", userId)
        .eq("status", "approved" as never),
      supabase
        .from("interviews")
        .select("id, decision, status")
        .eq("user_id", userId)
        .eq("status", "completed")
        .eq("decision", "accepted")
        .limit(1),
    ]);

    const upcoming: UpcomingCertificate[] = [];
    const issuedAcademySlugs = new Set(
      (issued ?? [])
        .filter((c: any) => c.kind === "academy")
        .map((c: any) => (c.metadata as any)?.academy_slug)
        .filter(Boolean) as string[],
    );
    const workspaceIssued = (issued ?? []).some((c: any) => c.kind === "workspace");
    const interviewIssued = (issued ?? []).some((c: any) => c.kind === "interview");

    const byAcademy = new Map<string, { total: number; passed: number; nextLesson?: string }>();
    (lessons ?? []).forEach((l: any) => {
      const cur = byAcademy.get(l.academy_slug) ?? { total: 0, passed: 0 };
      cur.total++;
      byAcademy.set(l.academy_slug, cur);
    });
    const progByLesson = new Map<string, { score: number; total: number }>();
    (progress ?? []).forEach((p: any) => progByLesson.set(p.lesson_id, p));
    (lessons ?? []).forEach((l: any) => {
      const p = progByLesson.get(l.id);
      const cur = byAcademy.get(l.academy_slug)!;
      if (p && p.total > 0 && p.score / p.total >= 0.7) cur.passed++;
      else if (!cur.nextLesson) cur.nextLesson = l.id;
    });

    byAcademy.forEach((v, slug) => {
      if (issuedAcademySlugs.has(slug)) return;
      if (v.total === 0) return;
      // Only surface academies the user has at least enrolled in
      const enrolledInThis = (progress ?? []).some((p: any) => {
        const lesson = (lessons ?? []).find((l: any) => l.id === p.lesson_id);
        return lesson?.academy_slug === slug;
      });
      if (!enrolledInThis && v.passed === 0) return;
      const percent = Math.round((v.passed / v.total) * 100);
      upcoming.push({
        kind: "academy",
        slug,
        title_en: slug === "ifrs" ? "IFRS Academy Certificate" : slug === "ipsas" ? "IPSAS Academy Certificate" : `${slug.toUpperCase()} Academy Certificate`,
        title_ar: slug === "ifrs" ? "شهادة أكاديمية IFRS" : slug === "ipsas" ? "شهادة أكاديمية IPSAS" : `شهادة أكاديمية ${slug}`,
        completed: v.passed,
        required: v.total,
        percent,
        nextStep: {
          label_en: `Continue ${slug.toUpperCase()} Academy`,
          label_ar: `تابع أكاديمية ${slug.toUpperCase()}`,
          href: `/academies/${slug}`,
        },
      });
    });

    if (!workspaceIssued) {
      const approved = (tasks ?? []).length;
      const need = 3;
      upcoming.push({
        kind: "workspace",
        title_en: "Virtual Workplace Experience Certificate",
        title_ar: "شهادة خبرة المكتب الافتراضي",
        completed: Math.min(approved, need),
        required: need,
        percent: Math.min(100, Math.round((approved / need) * 100)),
        nextStep: {
          label_en: approved === 0 ? "Start a workday" : "Complete more tasks",
          label_ar: approved === 0 ? "ابدأ يوم عمل" : "أكمل مهام إضافية",
          href: "/workspace",
        },
      });
    }

    if (!interviewIssued && !(acceptedInterview ?? []).length) {
      upcoming.push({
        kind: "interview",
        title_en: "Interview Excellence Certificate",
        title_ar: "شهادة تميّز في المقابلات",
        completed: 0,
        required: 1,
        percent: 0,
        nextStep: {
          label_en: "Take an AI interview",
          label_ar: "أجرِ مقابلة بالذكاء الاصطناعي",
          href: "/virtual-jobs",
        },
      });
    }

    return upcoming.sort((a, b) => b.percent - a.percent);
  });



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
    const { supabaseAdmin: lessonsAdmin } = await import("@/integrations/supabase/client.server");

    // Server-side eligibility gating + server-derived title/metadata.
    let title_en = "";
    let title_ar = "";
    let metadata: Record<string, unknown> = {};

    if (data.kind === "academy") {
      const slug = data.academy_slug;
      if (!slug) throw new Error("academy_slug required");
      const [{ data: lessons }, { data: progress }] = await Promise.all([
        lessonsAdmin.from("academy_lessons").select("id").eq("academy_slug", slug),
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
    // Certificates are server-issued only (no learner INSERT policy); eligibility verified above.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: cert, error } = await supabaseAdmin
      .from("certificates")
      .insert({
        user_id: userId,
        reference_no: ref,
        kind: data.kind,
        title_en,
        title_ar,
        recipient_name: (await import("@/lib/erp-vat")).certificateRecipientName(profile?.full_name),
        metadata: metadata as never,
      })
      .select()
      .single();
    if (error || !cert) throw new Error(error?.message ?? "Failed to issue certificate");

    return cert;
  });

// Auto-issue any certificate the user is currently eligible for.
export const autoIssueEligibleCertificates = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin: lessonsAdmin } = await import("@/integrations/supabase/client.server");
    const issued: string[] = [];
    const attempts: Array<{ kind: "academy" | "workspace" | "interview"; academy_slug?: string }> = [];

    const [{ data: lessons }, { data: progress }, { data: existing }] = await Promise.all([
      lessonsAdmin.from("academy_lessons").select("id, academy_slug"),
      supabase.from("academy_progress").select("lesson_id, score, total").eq("user_id", userId),
      supabase.from("certificates").select("kind, metadata").eq("user_id", userId),
    ]);

    const issuedAcademySlugs = new Set(
      (existing ?? [])
        .filter((c: any) => c.kind === "academy")
        .map((c: any) => (c.metadata as any)?.academy_slug)
        .filter(Boolean) as string[],
    );
    const workspaceIssued = (existing ?? []).some((c: any) => c.kind === "workspace");
    const interviewIssued = (existing ?? []).some((c: any) => c.kind === "interview");

    const byAcademy = new Map<string, { total: number; passed: number }>();
    (lessons ?? []).forEach((l: any) => {
      const cur = byAcademy.get(l.academy_slug) ?? { total: 0, passed: 0 };
      cur.total++;
      byAcademy.set(l.academy_slug, cur);
    });
    const progByLesson = new Map<string, { score: number; total: number }>();
    (progress ?? []).forEach((p: any) => progByLesson.set(p.lesson_id, p));
    (lessons ?? []).forEach((l: any) => {
      const p = progByLesson.get(l.id);
      if (p && p.total > 0 && p.score / p.total >= ACADEMY_PASS_THRESHOLD) {
        byAcademy.get(l.academy_slug)!.passed++;
      }
    });
    byAcademy.forEach((v, slug) => {
      if (v.total > 0 && v.passed === v.total && !issuedAcademySlugs.has(slug)) {
        attempts.push({ kind: "academy", academy_slug: slug });
      }
    });

    if (!workspaceIssued) {
      const { count } = await supabase
        .from("work_tasks")
        .select("id, workspace_sessions!inner(user_id)", { count: "exact", head: true })
        .eq("workspace_sessions.user_id", userId)
        .eq("status", "approved" as never);
      if ((count ?? 0) >= WORKSPACE_MIN_APPROVED_TASKS) attempts.push({ kind: "workspace" });
    }

    if (!interviewIssued) {
      const { data: iv } = await supabase
        .from("interviews")
        .select("id")
        .eq("user_id", userId)
        .eq("status", "completed")
        .eq("decision", "accepted")
        .limit(1)
        .maybeSingle();
      if (iv) attempts.push({ kind: "interview" });
    }

    for (const a of attempts) {
      try {
        await issueCertificate({ data: a as any });
        issued.push(a.kind + (a.academy_slug ? `:${a.academy_slug}` : ""));
      } catch {
        // already issued / not fully eligible — ignore
      }
    }

    return { issued };
  });

// Public certificate verification — safe columns only, callable by anonymous visitors.
/** Columns safe to show on the public verification page: no row id, user id, email or metadata. */
export const PUBLIC_CERTIFICATE_COLUMNS = "reference_no, kind, title_en, title_ar, recipient_name, issued_at" as const;

export const verifyCertificateByRef = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ ref: z.string().min(3).max(64) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: cert } = await supabaseAdmin
      .from("certificates")
      .select(PUBLIC_CERTIFICATE_COLUMNS)
      .eq("reference_no", data.ref)
      .maybeSingle();
    if (!cert) return cert;
    // Safe public summary: certificate kind only — no user id, email,
    // metadata, scores or transcript details leave the server.
    const summary = {
      kind: (cert as { kind?: string }).kind ?? null,
      skills_ar: "خبرة محاكاة موثقة داخل منصة BMK — التفاصيل الكاملة في سجل كفاءات صاحب الشهادة.",
      skills_en: "Verified simulated experience inside BMK — full detail lives in the holder's competency transcript.",
    };
    return { ...cert, summary };
  });


