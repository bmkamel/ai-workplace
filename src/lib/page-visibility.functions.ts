import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PageVisibilityRow = {
  id: string;
  path: string;
  label_ar: string;
  label_en: string;
  category: string;
  is_visible: boolean;
  maintenance_mode: boolean;
  message_ar: string | null;
  message_en: string | null;
  available_at: string | null;
  updated_at: string;
};

function publicClient() {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(process.env.SUPABASE_URL!, key, {
      auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
      global: {
        fetch: (input: RequestInfo | URL, init?: RequestInit) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    }),
  );
}

/** Public read: visibility state for every registered page. */
export const listPageVisibility = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await publicClient();
  const { data, error } = await supabase
    .from("page_visibility")
    .select("id, path, label_ar, label_en, category, is_visible, maintenance_mode, message_ar, message_en, available_at, updated_at")
    .order("category", { ascending: true })
    .order("path", { ascending: true });
  if (error) throw error;
  return (data ?? []) as PageVisibilityRow[];
});

/** Admin only: toggle a page on/off or into maintenance mode. */
export const updatePageVisibility = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: {
      path: string;
      isVisible?: boolean;
      maintenanceMode?: boolean;
      messageAr?: string | null;
      messageEn?: string | null;
      availableAt?: string | null;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("am_i_admin");
    if (!isAdmin) throw new Error("Forbidden");

    const patch: {
      updated_at: string;
      updated_by: string;
      is_visible?: boolean;
      maintenance_mode?: boolean;
      message_ar?: string | null;
      message_en?: string | null;
      available_at?: string | null;
    } = { updated_at: new Date().toISOString(), updated_by: context.userId };
    if (typeof data.isVisible === "boolean") patch.is_visible = data.isVisible;
    if (typeof data.maintenanceMode === "boolean") patch.maintenance_mode = data.maintenanceMode;
    if (data.messageAr !== undefined) patch.message_ar = data.messageAr || null;
    if (data.messageEn !== undefined) patch.message_en = data.messageEn || null;
    if (data.availableAt !== undefined) patch.available_at = data.availableAt || null;


    const { error } = await context.supabase.from("page_visibility").update(patch).eq("path", data.path);
    if (error) throw error;
    return { ok: true };
  });

/** Admin only: bulk toggle a set of paths. */
export const bulkUpdatePageVisibility = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { paths: string[]; isVisible: boolean }) => d)
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("am_i_admin");
    if (!isAdmin) throw new Error("Forbidden");
    if (!data.paths.length) return { ok: true, updated: 0 };

    const { error } = await context.supabase
      .from("page_visibility")
      .update({ is_visible: data.isVisible, updated_at: new Date().toISOString(), updated_by: context.userId })
      .in("path", data.paths);
    if (error) throw error;
    return { ok: true, updated: data.paths.length };
  });

/** Admin only: insert any page from the code registry that is not stored yet. */
export const syncPageVisibility = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("am_i_admin");
    if (!isAdmin) throw new Error("Forbidden");

    const { PAGE_REGISTRY } = await import("./page-registry");
    const { data: existing } = await context.supabase.from("page_visibility").select("path");
    const known = new Set((existing ?? []).map((r: { path: string }) => r.path));
    const missing = PAGE_REGISTRY.filter((p) => !known.has(p.path)).map((p) => ({
      path: p.path,
      label_ar: p.labelAr,
      label_en: p.labelEn,
      category: p.category,
    }));
    if (missing.length) {
      const { error } = await context.supabase.from("page_visibility").insert(missing);
      if (error) throw error;
    }
    return { added: missing.length };
  });
