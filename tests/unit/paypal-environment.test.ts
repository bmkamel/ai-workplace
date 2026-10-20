import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
import { paypalApi, paypalCredentialsAvailable, paypalEnvironmentConfig, verifyPaypalWebhook } from "@/lib/paypal.server";

const names = ["CLIENT_ID", "CLIENT_SECRET", "WEBHOOK_ID"];
function setEnv(env: "SANDBOX" | "LIVE", skip?: string) {
  for (const n of names) vi.stubEnv(`PAYPAL_${env}_${n}`, n === skip ? "" : `test-${env}-${n}`);
}
const signed = new Headers(Object.fromEntries(["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"].map((k) => [k, "x"])));

beforeEach(() => {
  vi.unstubAllEnvs();
  for (const e of ["SANDBOX", "LIVE"]) for (const n of names) vi.stubEnv(`PAYPAL_${e}_${n}`, "");
  vi.stubEnv("PAYPAL_CLIENT_ID", "legacy"); vi.stubEnv("PAYPAL_CLIENT_SECRET", "legacy"); vi.stubEnv("PAYPAL_WEBHOOK_ID", "legacy");
  vi.stubGlobal("fetch", vi.fn(async (url: string) => url.endsWith("/oauth2/token") ? Response.json({ access_token: "t" }) : Response.json({ verification_status: "SUCCESS" })));
});

describe("PayPal environment separation", () => {
  it("sandbox uses only sandbox keys and the sandbox API host", async () => {
    setEnv("SANDBOX");
    expect(paypalEnvironmentConfig("sandbox")).toMatchObject({ base: "https://api-m.sandbox.paypal.com", clientId: "test-SANDBOX-CLIENT_ID", webhookId: "test-SANDBOX-WEBHOOK_ID" });
    await paypalApi("sandbox", "/v1/test");
    const urls = vi.mocked(fetch).mock.calls.map((c) => String(c[0]));
    expect(urls.every((u) => u.startsWith("https://api-m.sandbox.paypal.com/"))).toBe(true);
  });
  it("sandbox never falls back to live keys", async () => {
    setEnv("LIVE");
    expect(paypalCredentialsAvailable("sandbox")).toBe(false);
    await expect(paypalApi("sandbox", "/v1/test")).rejects.toThrow("not configured");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("live never falls back to sandbox keys", async () => {
    setEnv("SANDBOX");
    expect(paypalCredentialsAvailable("live")).toBe(false);
    await expect(paypalApi("live", "/v1/test")).rejects.toThrow("not configured");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("ignores the old shared variable names", () => {
    expect(paypalCredentialsAvailable("sandbox")).toBe(false);
    expect(paypalCredentialsAvailable("live")).toBe(false);
    expect(paypalCredentialsAvailable()).toBe(false);
  });
  it.each(names)("fails when the selected environment is missing %s", async (missing) => {
    setEnv("SANDBOX", missing);
    expect(paypalCredentialsAvailable("sandbox")).toBe(false);
    await expect(paypalApi("sandbox", "/v1/test")).rejects.toThrow("not configured");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects unknown environments instead of defaulting", async () => {
    setEnv("SANDBOX"); setEnv("LIVE");
    expect(paypalCredentialsAvailable("production")).toBe(false);
    expect(() => paypalEnvironmentConfig("")).toThrow("Unknown PayPal environment");
    await expect(paypalApi("prod", "/v1/test")).rejects.toThrow("Unknown PayPal environment");
  });
  it("verifies sandbox webhooks with the sandbox webhook id on the sandbox host", async () => {
    setEnv("SANDBOX"); setEnv("LIVE");
    expect(await verifyPaypalWebhook(signed, {}, "sandbox")).toBe(true);
    const call = vi.mocked(fetch).mock.calls.find((c) => String(c[0]).endsWith("verify-webhook-signature"))!;
    expect(String(call[0]).startsWith("https://api-m.sandbox.paypal.com/")).toBe(true);
    expect(JSON.parse(String((call[1] as RequestInit).body)).webhook_id).toBe("test-SANDBOX-WEBHOOK_ID");
  });
});
