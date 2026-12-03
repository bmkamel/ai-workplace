import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain ESM build script without type declarations
import { checkTarget } from "../../scripts/release/verify-supabase-target.mjs";

describe("production build Supabase target guard", () => {
  it("accepts the approved project and local test stacks", () => {
    expect(checkTarget("https://rzobfxuqxnqwlkbejtum.supabase.co").ok).toBe(true);
    expect(checkTarget("http://127.0.0.1:54321").ok).toBe(true);
  });
  it("rejects any other project, missing or invalid URLs", () => {
    expect(checkTarget("https://qanvrvgdqmobtegmwzfd.supabase.co").ok).toBe(false);
    expect(checkTarget(undefined).ok).toBe(false);
    expect(checkTarget("not a url").ok).toBe(false);
  });
  it("accepts a Lovable Cloud host only when it names the approved project", () => {
    const host = "https://c--example-prod.lovable.cloud";
    expect(checkTarget(host, undefined, "rzobfxuqxnqwlkbejtum").ok).toBe(true);
    expect(checkTarget(host, undefined, "qanvrvgdqmobtegmwzfd").ok).toBe(false);
    expect(checkTarget(host).ok).toBe(false);
    expect(checkTarget("https://evil.example.com", undefined, "rzobfxuqxnqwlkbejtum").ok).toBe(false);
  });
  it("allows another project only by explicit override", () => {
    expect(checkTarget("https://abcdefghijklmnopqrst.supabase.co", "abcdefghijklmnopqrst").ok).toBe(true);
  });
});
