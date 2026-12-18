import { describe, it, expect } from "vitest";
import { rateLimit, clientIp } from "../../src/lib/rate-limit";

describe("rateLimit", () => {
  it("allows up to the limit then blocks within the window", () => {
    const k = `t-${Math.random()}`;
    expect(rateLimit(k, 2, 1000, 0)).toBe(true);
    expect(rateLimit(k, 2, 1000, 10)).toBe(true);
    expect(rateLimit(k, 2, 1000, 20)).toBe(false);
    expect(rateLimit(k, 2, 1000, 2000)).toBe(true);
  });
  it("does not trust the caller-supplied first forwarded IP", () => {
    // First x-forwarded-for entries are spoofable; the nearest proxy hop
    // (last entry) keys the rate-limit bucket, edge headers win outright.
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers({ "cf-connecting-ip": "9.9.9.9", "x-forwarded-for": "1.2.3.4" }))).toBe("9.9.9.9");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
