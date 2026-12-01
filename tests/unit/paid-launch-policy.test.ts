import { describe, expect, it, vi } from "vitest";
import { assertPaidLaunchApproved, paidLaunchApproved } from "../../src/lib/paid-launch-policy.server";
import { createCheckoutSession, isStripeCheckoutReady } from "../../src/lib/payment-gateway.server";

describe("ECS paid launch hold", () => {
  it("does not approve new paid checkout", () => {
    expect(paidLaunchApproved()).toBe(false);
    expect(() => assertPaidLaunchApproved()).toThrow("temporarily unavailable");
  });

  it("reports Stripe checkout unavailable even with keys configured", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "synthetic");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "synthetic");
    try {
      expect(isStripeCheckoutReady()).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("rejects direct Stripe checkout before a network request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    try {
      await expect(createCheckoutSession({
        userId: "synthetic", planCode: "pro", billing: "month",
        amountCents: 100, currency: "USD",
        successUrl: "https://careersimulation.org/dashboard",
        cancelUrl: "https://careersimulation.org/pricing",
      })).rejects.toThrow("temporarily unavailable");
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
