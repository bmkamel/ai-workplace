/**
 * Contact-form email notification (server-only, env-gated).
 *
 * The submission is always saved to the database and visible in
 * /admin/contact-submissions. Email delivery uses the free Resend plan
 * through whichever route is configured:
 *   RESEND_API_KEY        required; alone it sends directly via
 *                         https://api.resend.com/emails
 *   LOVABLE_API_KEY       optional; with it, sends via the Lovable
 *                         connector gateway instead
 *   CONTACT_NOTIFY_EMAIL  optional recipient override; defaults to
 *                         info@careersimulation.org when unset
 *   RESEND_FROM_EMAIL     sender on a Resend-verified domain, e.g.
 *                         "BMK Career Simulation <info@careersimulation.org>".
 *                         Without a verified domain Resend only delivers
 *                         from onboarding@resend.dev to the Resend account
 *                         owner's own address, never to info@, so domain
 *                         verification (DKIM/SPF DNS records) is required
 *                         for real delivery. See docs/contact-email-setup.md.
 */
export const CONTACT_EMAIL = "info@careersimulation.org";
export const CONTACT_PHONE = "+971559276944";
export const CONTACT_PHONE_DISPLAY = "+971 55 927 6944";
export const CONTACT_WHATSAPP_URL = "https://wa.me/971559276944";

export interface ContactSubmissionData {
  name: string;
  email: string;
  organization?: string | null;
  message: string;
  planCode?: string | null;
  locale: "ar" | "en";
}

export type ContactNotifyStatus = "sent" | "skipped" | "failed";
export type ContactNotifyMode = "gateway" | "direct" | "disabled";

export interface ContactNotifyConfig {
  enabled: boolean;
  mode: ContactNotifyMode;
  to: string | null;
  from: string;
}

export function contactNotifyConfig(
  env: Record<string, string | undefined>,
): ContactNotifyConfig {
  const to = env["CONTACT_NOTIFY_EMAIL"]?.trim() || CONTACT_EMAIL;
  const mode: ContactNotifyMode = !env["RESEND_API_KEY"]
    ? "disabled"
    : env["LOVABLE_API_KEY"]
      ? "gateway"
      : "direct";
  return {
    enabled: mode !== "disabled",
    mode,
    to,
    from: env["RESEND_FROM_EMAIL"]?.trim() || "CareerSimulation <onboarding@resend.dev>",
  };
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function buildContactNotifyPayload(
  data: ContactSubmissionData,
  config: ContactNotifyConfig,
) {
  const ar = data.locale === "ar";
  return {
    from: config.from,
    to: [config.to as string],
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
  };
}

type FetchFn = typeof fetch;

export async function notifyContactSubmission(
  data: ContactSubmissionData,
  env: Record<string, string | undefined> = typeof process !== "undefined" ? process.env : {},
  fetchFn: FetchFn = fetch,
): Promise<ContactNotifyStatus> {
  const config = contactNotifyConfig(env);
  if (!config.enabled) return "skipped";
  const gateway = config.mode === "gateway";
  try {
    const res = await fetchFn(
      gateway
        ? "https://connector-gateway.lovable.dev/resend/emails"
        : "https://api.resend.com/emails",
      {
        method: "POST",
        headers: gateway
          ? {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env["LOVABLE_API_KEY"]}`,
              "X-Connection-Api-Key": env["RESEND_API_KEY"] as string,
            }
          : {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env["RESEND_API_KEY"]}`,
            },
        body: JSON.stringify(buildContactNotifyPayload(data, config)),
      },
    );
    if (!res.ok) {
      const body = await res.text();
      console.error(`Resend contact notify failed [${res.status}]: ${body}`);
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("Resend contact notify error", err);
    return "failed";
  }
}
