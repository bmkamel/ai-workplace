import { describe, expect, it, vi } from "vitest";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  buildContactNotifyPayload,
  contactNotifyConfig,
  notifyContactSubmission,
} from "../../src/lib/contact-notify";

const data = {
  name: "سارة <script>",
  email: "sara@example.com",
  organization: "جامعة",
  message: "أريد تفاصيل التدريب المؤسسي.",
  planCode: "pro",
  locale: "ar" as const,
};

describe("contactNotifyConfig", () => {
  it("is a safe no-op when keys are unset, defaulting to info@", () => {
    expect(contactNotifyConfig({}).enabled).toBe(false);
    expect(contactNotifyConfig({}).to).toBe("info@careersimulation.org");
    expect(CONTACT_PHONE).toBe("+971559276944");
  });
  it("enables with both keys even without CONTACT_NOTIFY_EMAIL", () => {
    const cfg = contactNotifyConfig({
      RESEND_API_KEY: "re_test",
      LOVABLE_API_KEY: "lov_test",
    });
    expect(cfg.enabled).toBe(true);
    expect(cfg.to).toBe("info@careersimulation.org");
  });
  it("enables with explicit recipient and both keys", () => {
    const cfg = contactNotifyConfig({
      CONTACT_NOTIFY_EMAIL: CONTACT_EMAIL,
      RESEND_API_KEY: "re_test",
      LOVABLE_API_KEY: "lov_test",
    });
    expect(cfg.enabled).toBe(true);
    expect(cfg.to).toBe("info@careersimulation.org");
  });
});

describe("buildContactNotifyPayload", () => {
  it("addresses the configured inbox, replies to the sender, escapes HTML", () => {
    const payload = buildContactNotifyPayload(data, {
      enabled: true,
      to: CONTACT_EMAIL,
      from: "BMK <info@careersimulation.org>",
    });
    expect(payload.to).toEqual(["info@careersimulation.org"]);
    expect(payload.reply_to).toBe("sara@example.com");
    expect(payload.html).not.toContain("<script>");
    expect(payload.html).toContain("&lt;script&gt;");
  });
});

describe("notifyContactSubmission", () => {
  it("skips without calling fetch when not configured", async () => {
    const fetchFn = vi.fn();
    await expect(notifyContactSubmission(data, {}, fetchFn as never)).resolves.toBe("skipped");
    expect(fetchFn).not.toHaveBeenCalled();
  });
  it("sends via the gateway when configured", async () => {
    const fetchFn = vi.fn(async () => ({ ok: true, text: async () => "" }));
    const status = await notifyContactSubmission(
      data,
      { CONTACT_NOTIFY_EMAIL: CONTACT_EMAIL, RESEND_API_KEY: "re", LOVABLE_API_KEY: "lov" },
      fetchFn as never,
    );
    expect(status).toBe("sent");
    expect(fetchFn).toHaveBeenCalledOnce();
  });
  it("reports failed, never throws, on provider error", async () => {
    const fetchFn = vi.fn(async () => ({ ok: false, status: 422, text: async () => "bad" }));
    const status = await notifyContactSubmission(
      data,
      { CONTACT_NOTIFY_EMAIL: CONTACT_EMAIL, RESEND_API_KEY: "re", LOVABLE_API_KEY: "lov" },
      fetchFn as never,
    );
    expect(status).toBe("failed");
  });
});
