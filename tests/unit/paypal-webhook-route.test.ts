import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options }));
const credentials = vi.hoisted(() => vi.fn(() => false));
const fulfill = vi.hoisted(() => vi.fn());
vi.mock("@/lib/paypal.server", () => ({ paypalCredentialsAvailable: credentials, paypalConfig: vi.fn(), verifyPaypalWebhook: vi.fn(), applyPaypalEvent: fulfill }));
import { Route } from "@/routes/api/public/webhooks/paypal";

const post = (Route as unknown as { server: { handlers: { POST: (args: { request: Request }) => Promise<Response> } } }).server.handlers.POST;
describe("PayPal webhook ingress", () => {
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
});