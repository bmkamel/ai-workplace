import type { StandardRow } from "./standards-admin.functions";

export const REGISTRY_STATUSES = ["active", "superseded", "not_yet_effective"] as const;
export type RegistryStatus = (typeof REGISTRY_STATUSES)[number];

/** Registry status is authoritative; historical effective dates do not revive superseded rows. */
export function filterStandards(
  rows: StandardRow[],
  filters: { status: string; framework: string; q: string },
) {
  const query = filters.q.trim().toLocaleLowerCase();
  return rows.filter((row) =>
    (filters.status === "all" || row.status === filters.status) &&
    (filters.framework === "all" || row.framework === filters.framework) &&
    (!query || [row.standard_code, row.name_ar, row.name_en].some((value) => value.toLocaleLowerCase().includes(query))),
  ).sort((a, b) => a.framework.localeCompare(b.framework) || a.standard_code.localeCompare(b.standard_code, "en", { numeric: true }));
}

export function officialStandardUrl(raw: string | null) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const official = ["ifrs.org", "ipsasb.org", "ifac.org"].some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
    return url.protocol === "https:" && official ? url.href : null;
  } catch { return null; }
}