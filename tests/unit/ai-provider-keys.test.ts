import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let dbKey: string | null = null;
let fromCalls = 0;
const orderCalls: Array<{ column: string; ascending: boolean }> = [];

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      if (table !== "ai_provider_keys") throw new Error("Unexpected table");
      fromCalls += 1;
      const builder = {
        select: () => builder,
        eq: () => builder,
        order: (column: string, options: { ascending: boolean }) => {
          orderCalls.push({ column, ascending: options.ascending });
          return builder;
        },
        limit: async () => ({ data: dbKey ? [{ api_key: dbKey }] : [], error: null }),
      };
      return builder;
    },
  },
}));

import {
  probeProviderConnection,
  resolveProviderCredential,
} from "@/lib/ai-gateway.server";

const originalEnv = { ...process.env };

beforeEach(() => {
  process.env = { ...originalEnv };
  delete process.env.OPENAI_API_KEY;
  dbKey = null;
  fromCalls = 0;
  orderCalls.length = 0;
});

afterEach(() => {
  process.env = { ...originalEnv };
  vi.unstubAllGlobals();
});

describe("provider credential resolution", () => {
  it("keeps environment-key precedence over saved keys", async () => {
    process.env.OPENAI_API_KEY = "environment-test-key";
    dbKey = "saved-test-key";
    const result = await resolveProviderCredential("openai");
    expect(result).toEqual({ apiKey: "environment-test-key", source: "env" });
    expect(fromCalls).toBe(0);
  });

  it("selects the latest saved key using deterministic ordering", async () => {
    dbKey = "latest-saved-test-key";
    const result = await resolveProviderCredential("openai");
    expect(result).toEqual({ apiKey: "latest-saved-test-key", source: "db" });
    expect(orderCalls).toEqual([
      { column: "updated_at", ascending: false },
      { column: "id", ascending: false },
    ]);
  });

  it("does not treat a blank saved key as usable", async () => {
    dbKey = "   ";
    expect(await resolveProviderCredential("openai")).toEqual({ source: "none" });
  });
});

describe("provider connection probes", () => {
  it("uses a draft key without saving or returning it", async () => {
    const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
      expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer draft-test-key");
      const body = JSON.parse(String(init?.body)) as { max_tokens: number; model: string };
      expect(body.max_tokens).toBe(1);
      expect(body.model).toBe("gpt-4o-mini");
      return new Response(JSON.stringify({ choices: [{ message: { content: "OK" } }] }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await probeProviderConnection("openai", "draft-test-key");
    expect(result.ok).toBe(true);
    expect(result.keySource).toBe("draft");
    expect(JSON.stringify(result)).not.toContain("draft-test-key");
    expect(fromCalls).toBe(0);
  });

  it("returns only an HTTP status for provider rejection", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("sensitive upstream response", { status: 401 })));
    const result = await probeProviderConnection("openai", "draft-test-key");
    expect(result).toMatchObject({ ok: false, status: 401 });
    expect(JSON.stringify(result)).not.toContain("sensitive upstream response");
    expect(JSON.stringify(result)).not.toContain("draft-test-key");
  });

  it("sanitizes network failures and applies a bounded timeout signal", async () => {
    vi.stubGlobal("fetch", vi.fn(async (_url: unknown, init?: RequestInit) => {
      expect(init?.signal).toBeDefined();
      throw new Error("network details draft-test-key");
    }));
    const result = await probeProviderConnection("openai", "draft-test-key");
    expect(result.error).toBe("network_error");
    expect(JSON.stringify(result)).not.toContain("draft-test-key");
    expect(JSON.stringify(result)).not.toContain("network details");
  });

  it("classifies timeout errors without exposing runtime messages", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new DOMException("timed out with draft-test-key", "TimeoutError");
    }));
    const result = await probeProviderConnection("openai", "draft-test-key");
    expect(result.error).toBe("timeout");
    expect(JSON.stringify(result)).not.toContain("draft-test-key");
  });

  it("allows a local provider test without any key", async () => {
    const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
      expect(new Headers(init?.headers).has("Authorization")).toBe(false);
      return new Response(JSON.stringify({ choices: [] }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const result = await probeProviderConnection("ollama");
    expect(result.ok).toBe(true);
    expect(result.keySource).toBe("none");
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
