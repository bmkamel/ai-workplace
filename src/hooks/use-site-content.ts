import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";

export type SiteContentRow = {
  key: string;
  value_ar: string | null;
  value_en: string | null;
  type: string;
  page: string;
  updated_at: string;
};

export type SiteContentMap = Record<string, SiteContentRow>;

async function fetchAll(): Promise<SiteContentMap> {
  const { data, error } = await supabase
    .from("site_content")
    .select("key,value_ar,value_en,type,page,updated_at");
  if (error) throw error;
  const map: SiteContentMap = {};
  for (const row of (data ?? []) as SiteContentRow[]) map[row.key] = row;
  return map;
}

export function useSiteContent() {
  const { lang } = useLang();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["site_content"],
    queryFn: fetchAll,
    staleTime: 60_000,
  });

  const c = useCallback(
    (key: string, fallback: string): string => {
      const row = data?.[key];
      if (!row) return fallback;
      const v = lang === "ar" ? row.value_ar : row.value_en;
      return v && v.trim() ? v : fallback;
    },
    [data, lang],
  );

  const url = useCallback(
    (key: string, fallback: string): string => {
      const row = data?.[key];
      if (!row) return fallback;
      const v = (row.value_en || row.value_ar || "").trim();
      return v || fallback;
    },
    [data],
  );

  const refresh = useCallback(() => qc.invalidateQueries({ queryKey: ["site_content"] }), [qc]);

  return { c, url, all: data ?? {}, refresh };
}
