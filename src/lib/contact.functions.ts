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
    // Silent bot rejection.
    if (data.website && data.website.trim().length > 0) return { ok: true as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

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
        email: data.email,
        organization: data.organization ?? null,
      },
    });

    // Notify every admin in the in-app inbox.
    try {
      const { data: admins } = await supabaseAdmin
        .from("user_roles")
        .select("user_id")
        .eq("role", "admin");
      const ids = [...new Set((admins ?? []).map((a) => a.user_id).filter(Boolean))];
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

    // Email the admin inbox via the Resend connector (best effort).
    try {
      const resendKey = process.env["RESEND_API_KEY"];
      const lovableKey = process.env["LOVABLE_API_KEY"];
      if (resendKey && lovableKey) {
        const ar = data.locale === "ar";
        // Once careersimulation.org is verified in Resend, set RESEND_FROM_EMAIL
        // (e.g. "CareerSimulation <notify@careersimulation.org>") to deliver to any inbox.
        const from = process.env["RESEND_FROM_EMAIL"] ?? "CareerSimulation <onboarding@resend.dev>";
        const esc = (s: string) =>
          s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const res = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${lovableKey}`,
            "X-Connection-Api-Key": resendKey,
          },
          body: JSON.stringify({
            from: "CareerSimulation <onboarding@resend.dev>",
            to: ["BMKAMEL@YMAIL.COM"],
            reply_to: data.email,
            subject: ar
              ? `رسالة تواصل جديدة من ${data.name}${data.planCode ? ` — خطة ${data.planCode}` : ""}`
              : `New contact message from ${data.name}${data.planCode ? ` — plan ${data.planCode}` : ""}`,
            html: `
              <div style="font-family:Arial,sans-serif;direction:${ar ? "rtl" : "ltr"};text-align:${ar ? "right" : "left"}">
                <h2>${ar ? "رسالة تواصل جديدة" : "New contact message"}</h2>
                <p><strong>${ar ? "الاسم" : "Name"}:</strong> ${esc(data.name)}</p>
                <p><strong>${ar ? "البريد" : "Email"}:</strong> ${esc(data.email)}</p>
                ${data.organization ? `<p><strong>${ar ? "الجهة" : "Organization"}:</strong> ${esc(data.organization)}</p>` : ""}
                ${data.planCode ? `<p><strong>${ar ? "الخطة" : "Plan"}:</strong> ${esc(data.planCode)}</p>` : ""}
                <hr/>
                <p style="white-space:pre-wrap">${esc(data.message)}</p>
              </div>`,
          }),
        });
        if (!res.ok) {
          const body = await res.text();
          console.error(`Resend contact notify failed [${res.status}]: ${body}`);
        }
      }
    } catch {
      // Email failures must not break the submission.
    }

    return { ok: true as const, id: row.id };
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
    const { data: isAdmin } = await supabaseAdmin.rpc("am_i_admin");
    if (!isAdmin) {
      const { data: roles } = await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", u.user.id)
        .eq("role", "admin");
      if (!roles?.length) throw new Error("Forbidden");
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
    if (!res.ok) return { ok: false as const, error: `HTTP ${res.status}: ${body.slice(0, 300)}` };
    if (parsed.outcome !== "verified") {
      return { ok: false as const, error: parsed.error ?? `outcome=${parsed.outcome ?? "unknown"}` };
    }
    return { ok: true as const };
  });
