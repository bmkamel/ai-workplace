import { createServerFn } from "@tanstack/react-start";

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

export type PublicContent = {
  id: string;
  content_type: string;
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string | null;
  summary_en: string | null;
  route_path: string | null;
  search_index: boolean;
  show_on_homepage: boolean;
  is_featured: boolean;
  display_order: number;
  updated_at: string;
};

const SELECT =
  "id, content_type, slug, title_ar, title_en, summary_ar, summary_en, route_path, search_index, show_on_homepage, is_featured, display_order, updated_at";

/** Public: published content, optionally filtered by type. Used by sitemap + homepage blocks. */
export const listPublicContent = createServerFn({ method: "GET" })
  .inputValidator((d: { type?: string; homepageOnly?: boolean; indexableOnly?: boolean } | undefined) => d ?? {})
  .handler(async ({ data }) => {
    const supabase = await publicClient();
    let q = supabase
      .from("content_items")
      .select(SELECT)
      .eq("status", "published")
      .eq("is_visible", true)
      .order("display_order")
      .limit(500);
    if (data.type) q = q.eq("content_type", data.type);
    if (data.homepageOnly) q = q.eq("show_on_homepage", true);
    if (data.indexableOnly) q = q.eq("search_index", true);
    const { data: rows, error } = await q;
    if (error) throw error;
    return (rows ?? []) as unknown as PublicContent[];
  });
