import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const serverFn = readFileSync("src/lib/admin-users.functions.ts", "utf8");
const adminUsers = readFileSync("src/routes/_authenticated/admin.users.tsx", "utf8");
const migration = readFileSync("db/proposed/0027_panel_1553.sql", "utf8");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe("Group 1 panel 15:53 roadmap + self-award (0027)", () => {
  it("role assignment is a server function with an exact admin check", () => {
    expect(serverFn).toContain("requireSupabaseAuth");
    expect(serverFn).toContain('.eq("user_id", context.userId)');
    expect(serverFn).toContain('.eq("role", "admin")');
    expect(serverFn).toContain("callerRole?.role !== \"admin\"");
    expect(serverFn).toContain('supabaseAdmin\n        .from("user_roles")');
    expect(serverFn).toContain("z.enum([\"admin\", \"organization\", \"accountant\", \"student\"])");
  });

  it("self-demotion and last-admin demotion are refused", () => {
    expect(serverFn).toContain("data.userId === context.userId && data.role !== \"admin\"");
    expect(serverFn).toContain("count <= 1");
  });

  it("admin users page calls the server function, never writes user_roles", () => {
    expect(adminUsers).toContain("setUserRole({ data: { userId, role } })");
    expect(adminUsers).not.toMatch(/from\("user_roles"\)\.(insert|update|delete|upsert)/);
  });

  it("no client surface writes user_roles, points or achievements", () => {
    const clientFiles = [
      ...walk("src/routes"),
      ...walk("src/components"),
      ...walk("src/hooks"),
    ].filter((f) => /\.tsx?$/.test(f));
    for (const file of clientFiles) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(
        /from\("(user_roles|points_ledger|user_achievements)"\)\.(insert|update|delete|upsert)/,
      );
    }
  });

  it("0027 gates the roadmap and revokes self-award write grants", () => {
    expect(migration).toContain("revoke all on public.career_levels from anon");
    expect(migration).toContain("career_levels_read_authenticated");
    expect(migration).toContain("revoke insert, update, delete on public.user_roles from authenticated");
    expect(migration).toContain("revoke insert, update, delete on public.points_ledger from authenticated");
    expect(migration).toContain("revoke insert, update, delete on public.user_achievements from authenticated");
  });
});
