import { describe, expect, it } from "vitest";
import { PaypalSandboxDraftStore, requireLivePaypalSettings } from "@/lib/paypal-sandbox-settings.server";

const prices = { monthCents: 1999, yearCents: 18000, currency: "EUR" };
const origin = "http://localhost:8080";

describe("Sandbox draft isolation", () => {
  it("keeps each admin's draft separate and copies input/output", () => {
    const store = new PaypalSandboxDraftStore(true);
    const input = { ...prices };
    store.save("admin-a", origin, input);
    input.monthCents = 9999;
    expect(store.read("admin-a", origin)).toEqual(prices);
    expect(store.read("admin-b", origin)).toBeNull();
    const output = store.read("admin-a", origin);
    if (output) output.yearCents = 9999;
    expect(store.read("admin-a", origin)?.yearCents).toBe(18000);
  });
  it("rejects production builds even on localhost", () => {
    const store = new PaypalSandboxDraftStore(false);
    expect(() => store.save("admin", origin, prices)).toThrow("development-only");
    expect(() => store.read("admin", origin)).toThrow("development-only");
  });
  it("rejects published origins even in a development build", () => {
    const store = new PaypalSandboxDraftStore(true);
    expect(() => store.save("admin", "https://careersimulation.org", prices)).toThrow("development-only");
    expect(() => store.save("admin", "https://evil.example", prices)).toThrow("development-only");
  });
  it("expires drafts after one hour without falling back to Live", () => {
    let now = 0;
    const store = new PaypalSandboxDraftStore(true, () => now);
    store.save("admin", origin, prices);
    now = 3600000;
    expect(store.read("admin", origin)).toBeNull();
  });
  it("fails closed for Sandbox and unknown shared environments", () => {
    expect(() => requireLivePaypalSettings("sandbox")).toThrow("blocked");
    expect(() => requireLivePaypalSettings(undefined)).toThrow("blocked");
    expect(() => requireLivePaypalSettings("live")).not.toThrow();
  });
});