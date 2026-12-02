import { describe, expect, it } from "vitest";
import { assertAdmin } from "@/lib/ai-providers.functions";

function adminContext(isAdmin: boolean) {
  const client = {
    rest: {},
    async rpc(this: { rest?: object }, fn: string) {
      if (!this.rest) throw new Error("unbound Supabase rpc");
      expect(fn).toBe("am_i_admin");
      return { data: isAdmin };
    },
  };
  return {
    userId: "synthetic-admin",
    supabase: client as unknown as { rpc: (...args: never[]) => unknown },
  };
}

describe("AI provider admin gate", () => {
  it("calls am_i_admin with the Supabase client receiver intact", async () => {
    await expect(assertAdmin(adminContext(true))).resolves.toBeUndefined();
  });

  it("rejects a non-admin after the bound role check", async () => {
    await expect(assertAdmin(adminContext(false))).rejects.toThrow("Forbidden");
  });
});
