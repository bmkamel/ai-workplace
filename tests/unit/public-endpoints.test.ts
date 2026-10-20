import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const b = { middleware: () => b, inputValidator: () => b, handler: (fn: unknown) => fn };
  return b;
} }));
vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (o: unknown) => o }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));

const calls: { table: string; columns: string; filters: [string, unknown][] }[] = [];
const rows = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      const call = { table, columns: "", filters: [] as [string, unknown][] };
      calls.push(call);
      const q: Record<string, unknown> = {
        select: (c: string) => { call.columns = c; return q; },
        eq: (k: string, v: unknown) => { call.filters.push([k, v]); return q; },
        order: () => Promise.resolve({ data: rows.value[table] ?? [] }),
        maybeSingle: () => Promise.resolve({ data: rows.value[table] ?? null }),
        then: (r: (v: unknown) => void) => r({ data: rows.value[`${table}:list`] ?? [] }),
      };
      return q;
    },
  },
}));

import { buildStatsResponse } from "@/routes/api/public/stats";
import { verifyCertificateByRef, PUBLIC_CERTIFICATE_COLUMNS } from "@/lib/certificates.functions";
import { getPublicProfile } from "@/lib/growth-public.functions";

const call = (fn: unknown, data: unknown) => (fn as (a: { data: unknown }) => Promise<unknown>)({ data });
const id = "39d0100a-8684-47bb-b7b0-1025d41c03d8";

beforeEach(() => { calls.length = 0; rows.value = {}; });

describe("/api/public/stats", () => {
  it("returns real counts when every count was read", async () => {
    const res = buildStatsResponse({ modules: { count: 12, error: null }, agents: { count: 24, error: null }, skills: { count: 0, error: null } });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ available: true, modules: 12, ai_agents: 24, ai_skills: 0 });
  });
  it("reports unavailable instead of zeros when a count is blocked or fails", async () => {
    const res = buildStatsResponse({ modules: { count: null, error: null }, agents: { count: 5, error: null }, skills: { count: 3, error: { message: "denied" } } });
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.available).toBe(false);
    expect(body).not.toHaveProperty("modules");
    expect(body).not.toHaveProperty("ai_agents");
  });
});

describe("/verify/$ref", () => {
  it("reads only public certificate columns by exact reference", async () => {
    rows.value.certificates = { reference_no: "BMK-1", title_en: "x" };
    await call(verifyCertificateByRef, { ref: "BMK-1" });
    expect(calls[0].columns).toBe(PUBLIC_CERTIFICATE_COLUMNS);
    expect(calls[0].filters).toEqual([["reference_no", "BMK-1"]]);
    for (const col of ["id", "user_id", "email", "metadata"]) expect(PUBLIC_CERTIFICATE_COLUMNS.split(", ")).not.toContain(col);
  });
  it("returns nothing for an unknown reference", async () => {
    expect(await call(verifyCertificateByRef, { ref: "NOPE-123" })).toBeNull();
  });
});

describe("/u/$id", () => {
  it("returns nothing when the owner has not opted in", async () => {
    rows.value.profiles = { id, full_name: "Private", is_public: false };
    expect(await call(getPublicProfile, { id })).toBeNull();
    expect(calls.map((c) => c.table)).toEqual(["profiles"]);
  });
  it("returns nothing for an unknown id, same as a private one", async () => {
    expect(await call(getPublicProfile, { id })).toBeNull();
  });
  it("never selects email or contact fields and omits them from the result", async () => {
    rows.value.profiles = { id, full_name: "Public", professional_title: null, bio: null, country: "EG", is_public: true };
    const p = await call(getPublicProfile, { id }) as Record<string, unknown>;
    expect(calls[0].columns).not.toMatch(/email|phone/);
    expect(Object.keys(p).sort()).toEqual(["bio", "certificates", "country", "full_name", "id", "points", "professional_title"]);
  });
});
