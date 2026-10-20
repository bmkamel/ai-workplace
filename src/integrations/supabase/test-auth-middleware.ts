/**
 * requireAuthOrTest
 * ------------------
 * Drop-in replacement for `requireSupabaseAuth` that adds an opt-in Test Mode bypass
 * for end-to-end testing (Playwright/CI).
 *
 * Activation (BOTH must be true):
 *   1. Server env `BMK_TEST_MODE_TOKEN` is set (non-empty).
 *   2. Incoming request includes header `X-BMK-Test-Token` whose value EXACTLY matches it.
 *
 * On activation, the middleware skips Supabase JWT validation and provides:
 *   - `context.userId`   → value of `BMK_TEST_USER_ID` (must exist in auth.users)
 *   - `context.supabase` → service-role client (RLS bypassed; test writes are scoped to test user)
 *   - `context.claims`   → minimal stub claims for the test user
 *
 * If either condition is unmet, behavior is IDENTICAL to `requireSupabaseAuth`
 * (same error messages, same Supabase client shape). This makes it safe to swap.
 *
 * SECURITY:
 * - The token is generated as a 64-char random secret and stored only on the server.
 * - It is NEVER exposed to client bundles. Tests inject it via Playwright env.
 * - Without the matching header, production traffic follows the normal auth path.
 */
import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient, type User } from "@supabase/supabase-js";
import type { Database } from "./types";
import { isTestBypassAllowed } from "./test-bypass-guard";

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

export const requireAuthOrTest = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    const missing = [
      ...(!SUPABASE_URL ? ["SUPABASE_URL"] : []),
      ...(!SUPABASE_PUBLISHABLE_KEY ? ["SUPABASE_PUBLISHABLE_KEY"] : []),
    ];
    throw new Error(
      `Missing Supabase environment variable(s): ${missing.join(", ")}. Connect Supabase in Lovable Cloud.`,
    );
  }

  const request = getRequest();
  if (!request?.headers) {
    throw new Error("Unauthorized: No request headers available");
  }

  // ── Test Mode bypass (never in production builds or on non-local hosts) ──
  const testUserId = process.env.BMK_TEST_USER_ID;
  const bypass = isTestBypassAllowed({
    nodeEnv: process.env.NODE_ENV,
    requestUrl: request.url,
    token: process.env.BMK_TEST_MODE_TOKEN,
    userId: testUserId,
    presented: request.headers.get("x-bmk-test-token"),
  });

  if (bypass && testUserId) {
    const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!SERVICE_KEY) {
      throw new Error("Test mode requires SUPABASE_SERVICE_ROLE_KEY on the server");
    }
    const supabase = createClient<Database>(SUPABASE_URL, SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: createSupabaseFetch(SERVICE_KEY) },
    });
    console.warn("[BMK] requireAuthOrTest: test-mode bypass active for user", testUserId);
    return next({
      context: {
        supabase,
        userId: testUserId,
        claims: {
          id: testUserId,
          email: "playwright-test@bmk.local",
          role: "authenticated",
          aud: "authenticated",
          app_metadata: {},
          user_metadata: {},
          created_at: new Date().toISOString(),
        } as unknown as User,
      },
    });
  }

  // ── Normal Supabase JWT path (mirrors auth-middleware.ts) ─────────
  const authHeader = request.headers.get("authorization");
  if (!authHeader) throw new Error("Unauthorized: No authorization header provided");
  if (!authHeader.startsWith("Bearer ")) throw new Error("Unauthorized: Only Bearer tokens are supported");
  const token = authHeader.replace("Bearer ", "");
  if (!token) throw new Error("Unauthorized: No token provided");
  if (token.split(".").length !== 3) throw new Error("Unauthorized: Invalid token");

  const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: {
      fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY),
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.getUser(token);
  const authedUser = data?.user;
  if (error || !authedUser) {
    throw new Error(`Unauthorized: ${error?.message ?? "Invalid session"}`);
  }

  return next({
    context: {
      supabase,
      userId: authedUser.id,
      claims: authedUser,
    },
  });
});
