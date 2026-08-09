import { supabase } from "@/integrations/supabase/client";

export type CachedVacancy = {
  id: string;
  title_en: string;
  title_ar: string;
  description: string | null;
  requirements: string[] | null;
  virtual_companies: { name_en: string; name_ar: string } | null;
};

const CACHE_KEY = "bmk:job_vacancies:v1";
export const VACANCIES_TTL_MS = 15 * 60 * 1000; // refresh every 15 minutes

type Envelope = { at: number; rows: CachedVacancy[] };

// In-memory cache avoids refetching during client-side navigation.
let memory: Envelope | null = null;
let inflight: Promise<CachedVacancy[]> | null = null;

function readStore(): Envelope | null {
  if (memory) return memory;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Envelope;
    if (!parsed || !Array.isArray(parsed.rows) || typeof parsed.at !== "number") return null;
    memory = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function writeStore(rows: CachedVacancy[]) {
  memory = { at: Date.now(), rows };
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(memory));
  } catch {
    /* storage full or unavailable — memory cache still applies */
  }
}

async function fetchVacancies(): Promise<CachedVacancy[]> {
  const { data, error } = await supabase
    .from("job_vacancies")
    .select("id, title_en, title_ar, description, requirements, virtual_companies(name_en, name_ar)")
    .eq("status", "open")
    .order("posted_at", { ascending: false })
    .limit(12);
  if (error) throw error;
  const rows = (data ?? []) as unknown as CachedVacancy[];
  writeStore(rows);
  return rows;
}

/**
 * Returns cached open vacancies. Network is only hit when the cache is older
 * than 15 minutes (or empty). Stale data is served immediately while a
 * background refresh runs.
 */
export function getCachedVacancies(): {
  cached: CachedVacancy[] | null;
  fresh: boolean;
  refresh: () => Promise<CachedVacancy[]>;
} {
  const store = readStore();
  const fresh = !!store && Date.now() - store.at < VACANCIES_TTL_MS;
  const refresh = () => {
    if (!inflight) {
      inflight = fetchVacancies().finally(() => {
        inflight = null;
      });
    }
    return inflight;
  };
  return { cached: store?.rows ?? null, fresh, refresh };
}
