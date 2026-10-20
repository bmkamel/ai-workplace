/**
 * Mocked end-to-end PayPal flow: webhook ingress → signature verification at PayPal →
 * re-read subscription → consent match → atomic fulfillment RPC → duplicate/retry.
 * PayPal and the database are mocks; no sandbox or live transaction is performed.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
const rpc = vi.hoisted(() => vi.fn());
const tables = vi.hoisted(() => ({ settings: null as unknown, consent: null as unknown }));
vi.mock("@/integrations/supabase/client.server", () => {
  const chain = (table: string) => {
    const c: Record<string, unknown> = {};
    c.select = () => c; c.eq = () => c;
    c.maybeSingle = async () => ({ data: table === "paypal_settings" ? tables.settings : null, error: null });
    c.single = async () => ({ data: table === "subscription_consents" ? tables.consent : null, error: null });
    return c;
  };
  return { supabaseAdmin: { rpc, from: chain } };
});
import { Route } from "@/routes/api/public/webhooks/paypal";

const post = (Route as unknown as { server: { handlers: { POST: (a: { request: Request }) => Promise<Response> } } }).server.handlers.POST;
const user = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const consentId = "11111111-2222-4333-8444-555555555555";
const signed = Object.fromEntries(["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"].map((k) => [k, "x"]));
const event = (type: string, id = "WH-1") => JSON.stringify({ id, event_type: type, resource: { id: "I-SUB1" } });
const send = (body: string) => post({ request: new Request("https://careersimulation.org/api/public/webhooks/paypal", { method: "POST", body, headers: signed }) });

let verification = "SUCCESS";
let remoteStatus = "ACTIVE";
let lastPayment: unknown = { time: new Date().toISOString(), amount: { value: "99.00", currency_code: "USD" } };

beforeEach(() => {
  rpc.mockReset();
  verification = "SUCCESS"; remoteStatus = "ACTIVE";
  lastPayment = { time: new Date().toISOString(), amount: { value: "99.00", currency_code: "USD" } };
  vi.stubEnv("PAYPAL_SANDBOX_CLIENT_ID", "test-client"); vi.stubEnv("PAYPAL_SANDBOX_CLIENT_SECRET", "test-only"); vi.stubEnv("PAYPAL_SANDBOX_WEBHOOK_ID", "test-hook"); vi.stubEnv("PAYPAL_LIVE_CLIENT_ID", "test-client"); vi.stubEnv("PAYPAL_LIVE_CLIENT_SECRET", "test-only"); vi.stubEnv("PAYPAL_LIVE_WEBHOOK_ID", "test-hook");
  tables.settings = { environment: "live" };
  tables.consent = { billing: "month", paypal_plan_id: "P-PLAN1", paypal_environment: "live", gateway_subscription_id: "I-SUB1", price_cents: 9900, currency: "USD" };
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    if (url.endsWith("/oauth2/token")) return Response.json({ access_token: "t" });
    if (url.endsWith("/verify-webhook-signature")) return Response.json({ verification_status: verification });
    if (url.includes("/billing/plans/")) return Response.json({ billing_cycles: [{ tenure_type: "REGULAR", pricing_scheme: { fixed_price: { value: "99.00", currency_code: "USD" } }, frequency: { interval_unit: "MONTH", interval_count: 1 } }] });
    if (url.includes("/billing/subscriptions/")) return Response.json({ status: remoteStatus, plan_id: "P-PLAN1", custom_id: `${user}|month|${consentId}`, billing_info: { last_payment: lastPayment } });
    return new Response("not found", { status: 404 });
  }));
});

describe("PayPal mocked end-to-end webhook flow", () => {
  it("activates once via the atomic RPC, then reports duplicates", async () => {
    rpc.mockResolvedValueOnce({ data: "activated", error: null }).mockResolvedValueOnce({ data: "duplicate", error: null });
    const first = await send(event("BILLING.SUBSCRIPTION.ACTIVATED"));
    expect(first.status).toBe(200); expect(await first.text()).toBe("activated");
    const again = await send(event("BILLING.SUBSCRIPTION.ACTIVATED"));
    expect(await again.text()).toBe("duplicate");
    expect(rpc).toHaveBeenCalledWith("paypal_apply_event", expect.objectContaining({ p_event: "WH-1", p_kind: "activate", p_consent: consentId, p_environment: "live" }));
  });
  it("rejects a notification PayPal does not verify, granting nothing", async () => {
    verification = "FAILURE";
    const r = await send(event("BILLING.SUBSCRIPTION.ACTIVATED"));
    expect(r.status).toBe(401); expect(rpc).not.toHaveBeenCalled();
  });
  it("returns 503 (PayPal retries) when the database commit fails, then succeeds on retry", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: "x" } }).mockResolvedValueOnce({ data: "activated", error: null });
    expect((await send(event("BILLING.SUBSCRIPTION.ACTIVATED"))).status).toBe(503);
    expect(await (await send(event("BILLING.SUBSCRIPTION.ACTIVATED"))).text()).toBe("activated");
  });
  it("does not activate without a verified paid period", async () => {
    lastPayment = null;
    expect((await send(event("BILLING.SUBSCRIPTION.ACTIVATED"))).status).toBe(503);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("applies a cancellation only when PayPal confirms it", async () => {
    rpc.mockResolvedValue({ data: "cancelled", error: null });
    expect(await (await send(event("BILLING.SUBSCRIPTION.CANCELLED", "WH-2"))).text()).toBe("stale_ignored");
    remoteStatus = "CANCELLED";
    await send(event("BILLING.SUBSCRIPTION.CANCELLED", "WH-3"));
    expect(rpc).toHaveBeenCalledWith("paypal_apply_event", expect.objectContaining({ p_kind: "cancel", p_status: "CANCELLED" }));
  });
  it("rejects a subscription whose consent does not match", async () => {
    tables.consent = null;
    expect((await send(event("BILLING.SUBSCRIPTION.ACTIVATED"))).status).toBe(503);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("rejects legacy shared Sandbox config without contacting either PayPal API", async () => {
    tables.settings = { environment: "sandbox" };
    expect((await send(event("BILLING.SUBSCRIPTION.ACTIVATED"))).status).toBe(503);
    expect(fetch).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });
});
