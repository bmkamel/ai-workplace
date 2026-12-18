/**
 * Referral codes are signed by the server so a new user can only credit the
 * person whose invite link they actually received. A bare account id (which is
 * visible on public profiles) is not accepted.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function signature(userId: string): Promise<string | null> {
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!secret) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(`bmk-referral:${userId.toLowerCase()}`));
  return Array.from(new Uint8Array(mac).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function referralCodeFor(userId: string): Promise<string | null> {
  const sig = await signature(userId);
  return sig ? `${userId.toLowerCase()}.${sig}` : null;
}

/** Returns the referrer's id when the code was issued by this server, else null. */
export async function referrerFromCode(code: string): Promise<string | null> {
  const [id, sig, ...rest] = code.trim().split(".");
  if (!id || !sig || rest.length > 0 || !UUID.test(id)) return null;
  const expected = await signature(id);
  return expected && expected === sig.toLowerCase() ? id.toLowerCase() : null;
}
