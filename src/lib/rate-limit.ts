/** Small in-memory fixed-window rate limiter for public endpoints.
 * Per-instance only (serverless replicas each keep their own window), so it
 * blunts abuse/spam floods but is not a distributed quota. Never throws. */
const windows = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const w = windows.get(key);
  if (!w || now >= w.resetAt) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    if (windows.size > 10000) {
      for (const [k, v] of windows) if (now >= v.resetAt) windows.delete(k);
    }
    return true;
  }
  if (w.count >= limit) return false;
  w.count += 1;
  return true;
}

export function clientIp(headers: Headers): string {
  // Edge-set headers first: a caller can spoof x-forwarded-for to rotate
  // rate-limit buckets, but cannot set cf-connecting-ip through Cloudflare.
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const fwd = headers.get("x-forwarded-for");
  if (fwd) {
    // Last hop is the one appended by the nearest proxy; earlier entries
    // are caller-controlled.
    const hops = fwd.split(",").map((h) => h.trim()).filter(Boolean);
    if (hops.length) return hops[hops.length - 1];
  }
  return "unknown";
}
