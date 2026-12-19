/** Preferred form of address: first name or formal title only.
 * Persisted in auth user metadata (preferred_name/address_title) by the
 * onboarding server function so it follows the learner across devices,
 * with localStorage as an offline cache. Never address colloquially. */
export type AddressTitle = "ustadh" | "ustadha" | "none";
export type PreferredAddress = { preferredName: string; title: AddressTitle };
const KEY = "bmk-preferred-address";
export function firstNameOnly(name?: string | null): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}
export function loadPreferredAddress(fullName?: string | null): PreferredAddress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p.preferredName === "string") return { preferredName: firstNameOnly(p.preferredName), title: p.title === "ustadha" ? "ustadha" : p.title === "none" ? "none" : "ustadh" }; }
  } catch { /* storage unavailable */ }
  return { preferredName: firstNameOnly(fullName), title: "ustadh" };
}
export function savePreferredAddress(p: PreferredAddress): PreferredAddress {
  const clean = { preferredName: firstNameOnly(p.preferredName), title: p.title };
  try { localStorage.setItem(KEY, JSON.stringify(clean)); } catch { /* ignore */ }
  return clean;
}
/** Formal address, e.g. أستاذ أحمد / أستاذة سارة / أحمد. Empty when unknown. */
export function formalAddress(p: PreferredAddress, ar: boolean): string {
  const name = firstNameOnly(p.preferredName);
  if (!name) return "";
  if (!ar) return name;
  if (p.title === "ustadha") return `أستاذة ${name}`;
  if (p.title === "ustadh") return `أستاذ ${name}`;
  return name;
}
export function formalGreeting(p: PreferredAddress, ar: boolean): string {
  const who = formalAddress(p, ar);
  return ar ? (who ? `مرحباً، ${who}` : "مرحباً بكم") : (who ? `Welcome, ${who}` : "Welcome");
}

/** True only when the learner has explicitly saved a preferred address. */
export function hasPreferredAddress(): boolean {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const p = JSON.parse(raw);
    return !!(p && typeof p.preferredName === "string" && p.preferredName.trim());
  } catch { return false; }
}

/** Read the cross-device copy from auth user metadata, if present. */
export function preferredAddressFromMetadata(
  metadata: Record<string, unknown> | null | undefined,
): PreferredAddress | null {
  if (!metadata) return null;
  const name = typeof metadata.preferred_name === "string" ? firstNameOnly(metadata.preferred_name) : "";
  if (!name) return null;
  const title: AddressTitle =
    metadata.address_title === "ustadha" ? "ustadha" : metadata.address_title === "none" ? "none" : "ustadh";
  return { preferredName: name, title };
}

/** Adopt the account copy into the local cache; returns what to display. */
export function syncPreferredAddressFromMetadata(
  metadata: Record<string, unknown> | null | undefined,
  fullName?: string | null,
): PreferredAddress {
  const fromAccount = preferredAddressFromMetadata(metadata);
  if (fromAccount) return savePreferredAddress(fromAccount);
  return loadPreferredAddress(fullName);
}
