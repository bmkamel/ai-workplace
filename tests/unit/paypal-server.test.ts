import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
const single = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc, from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ single }) }) }) }) } }));
import { verifyPaypalWebhook, applyPaypalEvent, managePaypalConsent } from "@/lib/paypal.server";

const user = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const consentId = "11111111-2222-4333-8444-555555555555";
const headers = new Headers({ "paypal-auth-algo": "SHA256withRSA", "paypal-cert-url": "https://api.paypal.com/cert", "paypal-transmission-id": "tx", "paypal-transmission-sig": "sig", "paypal-transmission-time": "2026-10-20T12:00:00Z" });
const action = { kind: "activate" as const, eventId: "evt-test", subscriptionId: "I-TEST" };

beforeEach(() => {
  vi.restoreAllMocks(); rpc.mockReset(); single.mockReset();
  vi.stubEnv("PAYPAL_SANDBOX_CLIENT_ID", "test-client"); vi.stubEnv("PAYPAL_SANDBOX_CLIENT_SECRET", "test-only-secret"); vi.stubEnv("PAYPAL_SANDBOX_WEBHOOK_ID", "test-hook"); vi.stubEnv("PAYPAL_LIVE_CLIENT_ID", "test-client"); vi.stubEnv("PAYPAL_LIVE_CLIENT_SECRET", "test-only"); vi.stubEnv("PAYPAL_LIVE_WEBHOOK_ID", "test-hook");
});

function api(remote: unknown, verification = "SUCCESS") {
  vi.stubGlobal("fetch", vi.fn(async (input: string) => {
    if (input.endsWith("oauth2/token")) return Response.json({ access_token: "test-token" });
    if (input.endsWith("verify-webhook-signature")) return Response.json({ verification_status: verification });
    if (input.includes("/billing/plans/")) return Response.json({ billing_cycles: [{ tenure_type: "REGULAR", pricing_scheme: { fixed_price: { value: "19.00", currency_code: "USD" } }, frequency: { interval_unit: "MONTH", interval_count: 1 } }] });
    return Response.json(remote);
  }));
}

describe("PayPal verification and fulfillment boundaries", () => {
  const consent = { id: consentId, user_id: user, billing: "month", paypal_plan_id: "P-TEST", paypal_environment: "live", gateway_subscription_id: "I-TEST" };
  it("cannot reactivate an ACTIVE subscription after a cancellation request", async () => {
    api({ status: "ACTIVE", plan_id: "P-TEST", custom_id: `${user}|month|${consentId}` });
    expect(await managePaypalConsent(consent, user, true)).toEqual({ result: "cancel_requested" });
    expect(rpc).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/I-TEST/cancel"), expect.objectContaining({ method: "POST" }));
  });
  it("status checks never grant access or fabricate payment events", async () => {
    api({ status: "ACTIVE", plan_id: "P-TEST", custom_id: `${user}|month|${consentId}` });
    expect(await managePaypalConsent(consent, user, false)).toEqual({ result: "pending" });
    expect(rpc).not.toHaveBeenCalled();
  });
  it("rejects cross-user cancellation before contacting PayPal", async () => {
    api({});
    await expect(managePaypalConsent(consent, consentId, true)).rejects.toThrow("not owned");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects cancellation when PayPal owner differs", async () => {
    api({ status: "ACTIVE", plan_id: "P-TEST", custom_id: `${consentId}|month|${consentId}` });
    await expect(managePaypalConsent(consent, user, true)).rejects.toThrow("owner not verified");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("requires every transmission header and SUCCESS from PayPal", async () => {
    api({}, "FAILURE");
    expect(await verifyPaypalWebhook(new Headers(), {}, "sandbox")).toBe(false);
    expect(await verifyPaypalWebhook(headers, {}, "sandbox")).toBe(false);
    api({}); expect(await verifyPaypalWebhook(headers, {}, "sandbox")).toBe(true);
  });
  it("does not call fulfillment without a consent owned by the verified user", async () => {
    api({ custom_id: `${user}|month|${consentId}`, plan_id: "P-TEST", status: "ACTIVE" });
    single.mockResolvedValue({ data: null, error: null });
    await expect(applyPaypalEvent(action, "live")).rejects.toThrow("Consent mismatch");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("does not grant ACTIVE status without payment proof", async () => {
    api({ custom_id: `${user}|month|${consentId}`, plan_id: "P-TEST", status: "ACTIVE" });
    single.mockResolvedValue({ data: { billing: "month", paypal_plan_id: "P-TEST", paypal_environment: "live", gateway_subscription_id: "I-TEST", price_cents: 1900, currency: "USD" }, error: null });
    await expect(applyPaypalEvent(action, "live")).rejects.toThrow("No verified paid period");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("preserves atomic retry results and scopes sandbox separately", async () => {
    api({ custom_id: `${user}|month|${consentId}`, plan_id: "P-TEST", status: "ACTIVE", billing_info: { last_payment: { time: new Date().toISOString(), amount: { value: "19.00", currency_code: "USD" } } } });
    single.mockResolvedValue({ data: { billing: "month", paypal_plan_id: "P-TEST", paypal_environment: "sandbox", gateway_subscription_id: "I-TEST", price_cents: 1900, currency: "USD" }, error: null });
    rpc.mockResolvedValueOnce({ data: null, error: { code: "db_failure" } }).mockResolvedValueOnce({ data: "sandbox_recorded", error: null }).mockResolvedValueOnce({ data: "duplicate", error: null });
    await expect(applyPaypalEvent(action, "sandbox")).rejects.toThrow("not committed");
    expect(await applyPaypalEvent(action, "sandbox")).toBe("sandbox_recorded");
    expect(await applyPaypalEvent(action, "sandbox")).toBe("duplicate");
    expect(rpc).toHaveBeenCalledWith("paypal_apply_event", expect.objectContaining({ p_environment: "sandbox", p_event: "evt-test", p_consent: consentId }));
  });
  it("ignores a stale cancellation when PayPal still says ACTIVE", async () => {
    api({ custom_id: `${user}|month|${consentId}`, plan_id: "P-TEST", status: "ACTIVE" });
    single.mockResolvedValue({ data: { billing: "month", paypal_plan_id: "P-TEST", paypal_environment: "live", gateway_subscription_id: "I-TEST", price_cents: 1900, currency: "USD" }, error: null });
    expect(await applyPaypalEvent({ ...action, kind: "cancel" }, "live")).toBe("stale_ignored");
    expect(rpc).not.toHaveBeenCalled();
  });
});