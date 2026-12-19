import { describe, expect, it } from "vitest";
import { supabaseProjectRef, verifyStagingIsolation } from "@/lib/staging-isolation";

const prod = "https://abcdefghijklmnopqrst.supabase.co";
const staging = "https://zyxwvutsrqponmlkjihg.supabase.co";

describe("staging isolation guard", () => {
  it("extracts project refs and rejects junk", () => {
    expect(supabaseProjectRef(prod)).toBe("abcdefghijklmnopqrst");
    expect(supabaseProjectRef("https://careersimulation.org")).toBeNull();
    expect(supabaseProjectRef(undefined)).toBeNull();
    expect(supabaseProjectRef("not a url")).toBeNull();
  });
  it("refuses the shared preview/production database", () => {
    const v = verifyStagingIsolation({ stagingUrl: prod, productionUrl: prod });
    expect(v.ok).toBe(false);
  });
  it("refuses missing targets instead of guessing", () => {
    expect(verifyStagingIsolation({ productionUrl: prod }).ok).toBe(false);
    expect(verifyStagingIsolation({ stagingUrl: staging }).ok).toBe(false);
  });
  it("refuses same origin even with distinct databases", () => {
    const v = verifyStagingIsolation({
      stagingUrl: staging,
      productionUrl: prod,
      stagingOrigin: "https://careersimulation.org",
      productionOrigin: "https://careersimulation.org/",
    });
    expect(v.ok).toBe(false);
  });
  it("accepts a genuinely separate project and origin", () => {
    const v = verifyStagingIsolation({
      stagingUrl: staging,
      productionUrl: prod,
      stagingOrigin: "https://staging.example.org",
      productionOrigin: "https://careersimulation.org",
    });
    expect(v).toEqual({
      ok: true,
      stagingRef: "zyxwvutsrqponmlkjihg",
      productionRef: "abcdefghijklmnopqrst",
    });
  });
});
