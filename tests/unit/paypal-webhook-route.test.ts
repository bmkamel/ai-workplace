import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
const credentials = vi.hoisted(() => vi.fn(() => false));
const fulfill = vi.hoisted(() => vi.fn());
const config = vi.hoisted(() => vi.fn());
const verify = vi.hoisted(() => vi.fn());
vi.mock("@/lib/paypal.server", () => ({ paypalCredentialsAvailable: credentials, paypalConfig: config, verifyPaypalWebhook: verify, applyPaypalEvent: fulfill }));
import { Route } from "@/routes/api/public/webhooks/paypal";

const handlers = (Route as unknown as { server: { handlers: { GET: () => Response; HEAD: () => Response; POST: (args: { request: Request }) => Promise<Response> } } }).server.handlers;
const post = handlers.POST;
const names = ["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"];
const send = (headers: Record<string, string>, body = JSON.stringify({ id: "WH-LOCAL", event_type: "BILLING.SUBSCRIPTION.ACTIVATED", resource: { id: "I-LOCAL" } })) => post({ request: new Request("http://localhost:8080/api/public/webhooks/paypal", { method: "POST", body, headers }) });

beforeEach(() => {
  credentials.mockReset().mockReturnValue(false);
  config.mockReset().mockResolvedValue({ environment: "live" });
  verify.mockReset().mockResolvedValue(false);
  fulfill.mockReset();
});

describe("PayPal webhook ingress", () => {
  it("GET returns 405 instead of HTML and never verifies or fulfills", async () => {
    const response = handlers.GET();
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("POST");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(credentials).not.toHaveBeenCalled();
    expect(config).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
    expect(fulfill).not.toHaveBeenCalled();
  });
  it("HEAD returns 405 without a response body or payment calls", async () => {
    const response = handlers.HEAD();
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("POST");
    expect(await response.text()).toBe("");
    expect(credentials).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
    expect(fulfill).not.toHaveBeenCalled();
  });
  it("rejects unsigned requests without loading configuration or granting access", async () => {
    const response = await post({ request: new Request("https://careersimulation.org/api/public/webhooks/paypal", { method: "POST", body: "{}" }) });
    expect(response.status).toBe(401);
    expect(credentials).not.toHaveBeenCalled();
    expect(fulfill).not.toHaveBeenCalled();
  });
  it("preserves retryable failure for signed-looking notifications when credentials are absent", async () => {
    const headers = Object.fromEntries(["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"].map((key) => [key, "test"]));
    const response = await post({ request: new Request("https://careersimulation.org/api/public/webhooks/paypal", { method: "POST", body: "{}", headers }) });
    expect(response.status).toBe(503);
    expect(fulfill).not.toHaveBeenCalled();
  });
  it.each(names)("rejects POST missing %s before any payment calls", async (missing) => {
    credentials.mockReturnValue(true);
    const response = await send(Object.fromEntries(names.filter((name) => name !== missing).map((name) => [name, "local-test"])));
    expect(response.status).toBe(401);
    expect(credentials).not.toHaveBeenCalled();
    expect(config).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
    expect(fulfill).not.toHaveBeenCalled();
  });
  it("rejects a complete but invalid signature without fulfillment", async () => {
    credentials.mockReturnValue(true);
    const response = await send(Object.fromEntries(names.map((name) => [name, "local-test"])));
    expect(response.status).toBe(401);
    expect(verify).toHaveBeenCalledWith(expect.any(Headers), expect.objectContaining({ id: "WH-LOCAL" }), "live");
    expect(fulfill).not.toHaveBeenCalled();
  });
  it("returns retryable 503 when signature verification is unavailable", async () => {
    credentials.mockReturnValue(true);
    verify.mockRejectedValue(new Error("local verification outage"));
    const response = await send(Object.fromEntries(names.map((name) => [name, "local-test"])));
    expect(response.status).toBe(503);
    expect(fulfill).not.toHaveBeenCalled();
  });
  it("rejects malformed JSON before signature verification or fulfillment", async () => {
    credentials.mockReturnValue(true);
    const response = await send(Object.fromEntries(names.map((name) => [name, "local-test"])), "{");
    expect(response.status).toBe(400);
    expect(config).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
    expect(fulfill).not.toHaveBeenCalled();
  });
});