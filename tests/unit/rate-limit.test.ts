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
  it("reads the first forwarded IP", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
