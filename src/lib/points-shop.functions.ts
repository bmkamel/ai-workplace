import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listShopItems = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("points_shop_items")
      .select("*")
      .eq("active", true)
      .order("cost_points", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getPointsBalance = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("points_ledger")
      .select("delta")
      .eq("user_id", context.userId);
    const balance = (data ?? []).reduce((s: number, r: { delta: number }) => s + (r.delta ?? 0), 0);
    return { balance };
  });

export const purchaseShopItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ itemId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    // Atomic: SECURITY DEFINER RPC locks the ledger, checks balance, and inserts
    // the debit in a single transaction — prevents concurrent double-spend.
    const { data: result, error } = await context.supabase.rpc("purchase_shop_item_atomic", {
      _item_id: data.itemId,
    });
    if (error) throw new Error(error.message);
    return result as { ok: boolean; newBalance: number };
  });

/**
 * Records an absence / incomplete-task deduction. Idempotent per (user, reason+metadata.date).
 */
const DeductInput = z.object({
  reason: z.enum(["absence_deduction", "incomplete_task_deduction", "meeting_absence_deduction"]),
  amount: z.number().int().positive().max(500),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const deductPoints = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DeductInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    // Idempotency guard on same reason+day
    const today = new Date().toISOString().slice(0, 10);
    const { data: existing } = await supabase
      .from("points_ledger")
      .select("id,metadata")
      .eq("user_id", userId)
      .eq("reason", data.reason)
      .gte("created_at", today);
    const dupe = (existing ?? []).some((r: { metadata: unknown }) => {
      const m = (r.metadata ?? {}) as Record<string, unknown>;
      const md = (data.metadata ?? {}) as Record<string, unknown>;
      return JSON.stringify(m) === JSON.stringify(md);
    });
    if (dupe) return { deducted: false };

    const { awardPoints } = await import("@/lib/points.server");
    await awardPoints(userId, -Math.abs(data.amount), data.reason, { ...(data.metadata ?? {}), date: today });
    return { deducted: true };
  });
