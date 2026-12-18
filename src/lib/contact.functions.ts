import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Invalid email address").max(255),
  organization: z.string().trim().max(200).optional().nullable(),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  planCode: z.string().trim().max(60).optional().nullable(),
  locale: z.enum(["ar", "en"]).default("ar"),
  sourcePath: z.string().trim().max(300).optional().nullable(),
  /** Honeypot — must stay empty. */
  website: z.string().max(200).optional().nullable(),
});

/** Persist a contact / enterprise sales lead. Works for anonymous visitors. */
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    // Public endpoint: blunt spam floods (5 submissions / 10 min / IP).
    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      const { rateLimit, clientIp } = await import("@/lib/rate-limit");
      if (!rateLimit(`contact:${clientIp(getRequest().headers)}`, 3, 10 * 60 * 1000)) {
        throw new Error("Too many submissions. Please try again later.");
      }
    } catch (e) {
      if (e instanceof Error && e.message.startsWith("Too many")) throw e;
    }
    // Silent bot rejection.
    if (data.website && data.website.trim().length > 0) return { ok: true as const, id: null, emailNotification: "skipped" as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Database-backed abuse caps: the in-memory IP limiter above is
    // per-instance and caller IPs rotate, so anonymous floods could still
    // fill the submissions table and trigger an email per message. Counts
    // come from the table itself; alerts are suppressed before submissions
    // are refused, since accepted messages remain listed for admins.
    const { contactSubmissionAllowed, contactEmailAlertAllowed } = await import("@/lib/contact-guard");
    const nowMs = Date.now();
    const [{ count: sameEmail24h }, { count: global1h }] = await Promise.all([
      supabaseAdmin
        .from("contact_submissions")
        .select("id", { count: "exact", head: true })
        .ilike("email", data.email.replace(/[%_\\]/g, "\\$&"))
        .gte("created_at", new Date(nowMs - 24 * 60 * 60 * 1000).toISOString()),
      supabaseAdmin
        .from("contact_submissions")
        .select("id", { count: "exact", head: true })
        .gte("created_at", new Date(nowMs - 60 * 60 * 1000).toISOString()),
    ]);
    const counts = { sameEmail24h: sameEmail24h ?? 0, global1h: global1h ?? 0 };
    if (!contactSubmissionAllowed(counts)) {
      throw new Error("Too many submissions. Please try again later.");
    }
    const emailAlertAllowed = contactEmailAlertAllowed(counts);

    // Resolve the visitor if a bearer token is present (optional).
    let userId: string | null = null;
    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      const auth = getRequest().headers.get("authorization");
      const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
      if (token) {
        const { data: u } = await supabaseAdmin.auth.getUser(token);
        userId = u?.user?.id ?? null;
      }
    } catch {
      userId = null;
    }

    const { data: row, error } = await supabaseAdmin
      .from("contact_submissions")
      .insert({
        name: data.name,
        email: data.email,
        organization: data.organization ?? null,
        message: data.message,
        plan_code: data.planCode ?? null,
        locale: data.locale,
        source_path: data.sourcePath ?? "/contact",
        user_id: userId,
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);

    await supabaseAdmin.from("audit_logs").insert({
      actor_id: userId,
      action: "contact_form_submitted",
      entity: "contact_submissions",
      entity_id: row.id,
      metadata: {
        plan_code: data.planCode ?? null,
        organization: data.organization ?? null,
      },
    });

    // Notify every admin in the in-app inbox.
    try {
      const { data: admins } = await supabaseAdmin
        .from("user_roles")
        .select("user_id")
        .eq("role", "admin");
      const adminIds = [...new Set((admins ?? []).map((a) => a.user_id).filter(Boolean))] as string[];
      // One unread contact alert per admin is enough: every message is already
      // listed on the submissions screen, so a burst of submissions cannot bury
      // the rest of the inbox.
      const { data: unread } = adminIds.length
        ? await supabaseAdmin
            .from("notifications")
            .select("user_id")
            .eq("type", "contact")
            .eq("is_read", false)
            .in("user_id", adminIds)
        : { data: [] as { user_id: string }[] };
      const alreadyAlerted = new Set((unread ?? []).map((n) => n.user_id));
      const ids = adminIds.filter((id) => !alreadyAlerted.has(id));
      if (ids.length) {
        const ar = data.locale === "ar";
        await supabaseAdmin.from("notifications").insert(
          ids.map((uid) => ({
            user_id: uid as string,
            type: "contact",
            title: ar ? `رسالة تواصل جديدة من ${data.name}` : `New contact message from ${data.name}`,
            body: `${data.email}${data.organization ? ` • ${data.organization}` : ""}${
              data.planCode ? ` • ${data.planCode}` : ""
            }\n${data.message.slice(0, 300)}`,
            link: "/admin/contact-submissions",
          })),
        );
      }
    } catch {
      // Notification failures must not break the submission.
    }

    // Email notification is env-gated and best-effort; the submission is
    // already saved above and visible in /admin/contact-submissions.
    const { notifyContactSubmission } = await import("@/lib/contact-notify");
    const emailNotification = !emailAlertAllowed
      ? ("skipped" as const)
      : await notifyContactSubmission({
      name: data.name,
      email: data.email,
      organization: data.organization ?? null,
      message: data.message,
      planCode: data.planCode ?? null,
        locale: data.locale,
      });

    return { ok: true as const, id: row.id, emailNotification };
  });

/** Admin diagnostic: verify the Resend connector credentials via the gateway. */
export const verifyEmailProvider = createServerFn({ method: "POST" })
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getRequest } = await import("@tanstack/react-start/server");
    const token = getRequest().headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;
    if (!token) throw new Error("Unauthorized");
    const { data: u } = await supabaseAdmin.auth.getUser(token);
    if (!u?.user) throw new Error("Unauthorized");
    // am_i_admin() under the service role has no auth.uid(), so it cannot
    // vouch for this caller; check the caller's own role row directly.
    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", u.user.id)
      .eq("role", "admin");
    if (!roles?.length) throw new Error("Forbidden");
    const { rateLimit } = await import("@/lib/rate-limit");
    if (!rateLimit(`verify-email-provider:${u.user.id}`, 5, 60 * 60 * 1000)) {
      return { ok: false as const, error: "rate_limited" };
    }

    const resendKey = process.env["RESEND_API_KEY"];
    const lovableKey = process.env["LOVABLE_API_KEY"];
    if (!resendKey || !lovableKey) return { ok: false as const, error: "missing_secrets" };

    const res = await fetch("https://connector-gateway.lovable.dev/api/v1/verify_credentials", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": resendKey,
      },
    });
    const body = await res.text();
    let parsed: { outcome?: string; error?: string } = {};
    try {
      parsed = JSON.parse(body);
    } catch {
      /* non-JSON body */
    }
    if (!res.ok) return { ok: false as const, error: `HTTP ${res.status}` };
    if (parsed.outcome !== "verified") {
      return { ok: false as const, error: parsed.error ?? `outcome=${parsed.outcome ?? "unknown"}` };
    }
    return { ok: true as const };
  });
