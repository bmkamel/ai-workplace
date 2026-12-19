import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Role assignment is server-only. The browser never writes user_roles:
 * the caller must hold an exact (caller, 'admin') row read with the
 * caller's own scoped client (fail-closed), and the write itself uses
 * the service role only after every check passes. This removes the
 * last client-side user_roles write path flagged by the Lovable
 * security panel ("Users can award themselves a role, money, or a
 * win", 2026-12-19 15:39 Dubai, the one non-outdated warning).
 * The matching grant revoke (authenticated INSERT/DELETE) is staged
 * in db/proposed/0027 and needs the owner's named DDL approval.
 */

const SetUserRoleInput = z
  .object({
    userId: z.string().uuid(),
    role: z.enum(["admin", "organization", "accountant", "student"]),
  })
  .strict();

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => SetUserRoleInput.parse(i))
  .handler(async ({ data, context }) => {
    const { data: callerRole, error: callerRoleError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (callerRoleError || callerRole?.role !== "admin") {
      throw new Error("Only an administrator may assign roles / إسناد الأدوار مقصور على المشرف");
    }
    // An administrator can never demote themselves and lock the platform.
    if (data.userId === context.userId && data.role !== "admin") {
      throw new Error("You cannot remove your own administrator role / لا يمكنك إزالة دور المشرف عن نفسك");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: target, error: targetError } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("id", data.userId)
      .maybeSingle();
    if (targetError || !target) {
      throw new Error("User not found / المستخدم غير موجود");
    }

    const { data: existing, error: existingError } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", data.userId);
    if (existingError) throw new Error("Roles unavailable / الأدوار غير متاحة");
    const existingRoles = (existing ?? []).map((r) => r.role);

    // The last administrator can never be demoted by anyone.
    if (existingRoles.includes("admin") && data.role !== "admin") {
      const { count, error: countError } = await supabaseAdmin
        .from("user_roles")
        .select("user_id", { count: "exact", head: true })
        .eq("role", "admin");
      if (countError || !count || count <= 1) {
        throw new Error("The last administrator cannot be demoted / لا يمكن خفض دور المشرف الأخير");
      }
    }

    // Insert the new role first so the user is never left role-less,
    // then remove the others; roll the insert back if removal fails.
    const inserted = !existingRoles.includes(data.role);
    if (inserted) {
      const { error: insertError } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: data.userId, role: data.role });
      if (insertError) throw new Error("Role could not be assigned / تعذر إسناد الدور");
    }
    const stale = existingRoles.filter((r) => r !== data.role);
    if (stale.length > 0) {
      const { error: deleteError } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", data.userId)
        .in("role", stale);
      if (deleteError) {
        if (inserted) {
          await supabaseAdmin
            .from("user_roles")
            .delete()
            .eq("user_id", data.userId)
            .eq("role", data.role);
        }
        throw new Error("Role could not be assigned / تعذر إسناد الدور");
      }
    }
    return { ok: true as const, userId: data.userId, role: data.role };
  });
