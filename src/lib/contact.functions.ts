import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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
    // Sender identity for abuse caps: the authenticated user when present,
    // otherwise the edge-observed client IP. The email typed into the form
    // is unverified and must never key a refusal — capping by it let anyone
    // block a victim's address by submitting it repeatedly (panel
    // 2026-12-19 15:34).
    let headers: Headers | null = null;
    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      headers = getRequest().headers;
    } catch {
      headers = null;
    }
    const { rateLimit, clientIp } = await import("@/lib/rate-limit");
    const ip = headers ? clientIp(headers) : "unknown";
    // Public endpoint: blunt spam floods (3 submissions / 10 min / IP).
    if (!rateLimit(`contact:${ip}`, 3, 10 * 60 * 1000)) {
      throw new Error("Too many submissions. Please try again later.");
    }
    // Silent bot rejection.
    if (data.website && data.website.trim().length > 0) return { ok: true as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Resolve the visitor if a bearer token is present (optional).
    let userId: string | null = null;
    try {
      const auth = headers?.get("authorization");
      const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
      if (token) {
        const { data: u } = await supabaseAdmin.auth.getUser(token);
        userId = u?.user?.id ?? null;
      }
    } catch {
      userId = null;
    }

    // HMAC of the sender IP (keyed with the server-only service key, so
    // the stored value cannot be reversed to an address). When no edge IP
    // is observable, separate buckets by user-agent so unrelated visitors
    // do not share one refusal bucket.
    const { createHmac } = await import("node:crypto");
    const senderMaterial =
      ip !== "unknown" ? `ip:${ip}` : `ua:${headers?.get("user-agent") ?? ""}`;
    const senderHash = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "contact")
      .update(senderMaterial)
      .digest("hex");

    // Database-backed abuse caps: the in-memory IP limiter above is
    // per-instance, so counts come from the table itself. Refusal keys on
    // the sender only; the typed email / global volume merely suppress the
    // email alert, since accepted messages remain listed for admins.
    const { contactSubmissionAllowed, contactEmailAlertAllowed } = await import("@/lib/contact-guard");
    const nowMs = Date.now();
    const since24h = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString();
    const senderCountQuery = supabaseAdmin
      .from("contact_submissions")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since24h);
    const [{ count: sameSender24h }, { count: sameEmail24h }, { count: global1h }] =
      await Promise.all([
        userId
          ? senderCountQuery.eq("user_id", userId)
          : senderCountQuery.eq("sender_hash", senderHash),
        supabaseAdmin
          .from("contact_submissions")
          .select("id", { count: "exact", head: true })
          .ilike("email", data.email.replace(/[%_\\]/g, "\\$&"))
          .gte("created_at", since24h),
        supabaseAdmin
          .from("contact_submissions")
          .select("id", { count: "exact", head: true })
          .gte("created_at", new Date(nowMs - 60 * 60 * 1000).toISOString()),
      ]);
    const counts = {
      sameSender24h: sameSender24h ?? 0,
      sameEmail24h: sameEmail24h ?? 0,
      global1h: global1h ?? 0,
    };
    if (!contactSubmissionAllowed(counts)) {
      // Uniform response: whether caps/alert thresholds were crossed is not
      // observable by the caller (contact-activity probing).
      return { ok: true as const };
    }
    const emailAlertAllowed = contactEmailAlertAllowed(counts);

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
        sender_hash: senderHash,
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

    // No in-app admin lookup on this anonymous path: reading user_roles /
    // notifications with the service role would expose private data to an
    // unchecked caller. Admins see every submission on
    // /admin/contact-submissions and get the capped email alert below.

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

    void emailNotification;
    return { ok: true as const };
  });

/** Admin diagnostic: verify the Resend connector credentials via the gateway. */
export const verifyEmailProvider = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // User-scoped admin check: am_i_admin() runs as the caller, so no
    // service-role read of private role rows is needed to vouch for them.
    const { data: isAdmin, error: adminError } = await context.supabase.rpc("am_i_admin");
    if (adminError || isAdmin !== true) throw new Error("Forbidden");
    const { rateLimit } = await import("@/lib/rate-limit");
    if (!rateLimit(`verify-email-provider:${context.userId}`, 5, 60 * 60 * 1000)) {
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
