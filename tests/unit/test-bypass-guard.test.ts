import { describe, expect, it } from "vitest";
import { isTestBypassAllowed } from "@/integrations/supabase/test-bypass-guard";

const token = "t".repeat(64);
const base = { nodeEnv: "development", requestUrl: "http://localhost:8080/_serverFn/x", token, userId: "u1", presented: token };

describe("test-mode auth bypass guard", () => {
  it("allows only a matching token on a local development server", () => {
    expect(isTestBypassAllowed(base)).toBe(true);
  });
  it("is disabled in production builds even when every variable is set", () => {
    expect(isTestBypassAllowed({ ...base, nodeEnv: "production" })).toBe(false);
  });
  it("is disabled on a public host", () => {
    expect(isTestBypassAllowed({ ...base, requestUrl: "https://careersimulation.org/_serverFn/x" })).toBe(false);
  });
  it("is disabled without the server token, test user, or header", () => {
    expect(isTestBypassAllowed({ ...base, token: undefined })).toBe(false);
    expect(isTestBypassAllowed({ ...base, userId: undefined })).toBe(false);
    expect(isTestBypassAllowed({ ...base, presented: null })).toBe(false);
  });
  it("rejects a wrong or short token", () => {
    expect(isTestBypassAllowed({ ...base, presented: "x".repeat(64) })).toBe(false);
    expect(isTestBypassAllowed({ ...base, token: "short", presented: "short" })).toBe(false);
  });
});
