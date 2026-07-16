import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** List active subscription plans (public). */
export const listPlans = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(process.env.SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("id, code, name_ar, name_en, description_ar, description_en, price_month_cents, price_year_cents, currency, features, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data ?? [];
});

/** Get current user's subscription + entitlements. */
export const getMySubscription = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [sub, ents] = await Promise.all([
      context.supabase
        .from("user_subscriptions")
        .select("*, plan:plan_id(code, name_ar, name_en)")
        .eq("user_id", context.userId)
        .eq("status", "active")
        .maybeSingle(),
      context.supabase
        .from("entitlements")
        .select("resource_code, expires_at")
        .eq("user_id", context.userId),
    ]);
    return {
      subscription: sub.data ?? null,
      entitlements: (ents.data ?? []).filter((e) => !e.expires_at || new Date(e.expires_at) > new Date()),
    };
  });

/** Check if the current user has an entitlement. Throws if missing. */
export const requireEntitlement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { resourceCode: string }) => d)
  .handler(async ({ data, context }) => {
    // Admins bypass
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin) return { allowed: true, reason: "admin" };

    const { data: ent } = await context.supabase
      .from("entitlements")
      .select("expires_at")
      .eq("user_id", context.userId)
      .eq("resource_code", data.resourceCode)
      .maybeSingle();
    if (ent && (!ent.expires_at || new Date(ent.expires_at) > new Date())) {
      return { allowed: true, reason: "entitlement" };
    }
    return { allowed: false, reason: "upgrade_required" };
  });

/** List my billing invoices. */
export const listMyInvoices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("billing_invoices")
      .select("id, number, pdf_url, total_cents, currency, status, issued_at, paid_at")
      .eq("user_id", context.userId)
      .order("issued_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });
