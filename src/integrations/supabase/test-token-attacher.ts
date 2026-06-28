/**
 * attachTestToken — client-side function middleware.
 *
 * If the page sets `window.__BMK_TEST_TOKEN` (e.g. via a Playwright init script),
 * every outgoing `createServerFn` RPC carries an `X-BMK-Test-Token` header. The
 * server middleware `requireAuthOrTest` honors it only when the value matches
 * the server secret `BMK_TEST_MODE_TOKEN`.
 *
 * In normal browser sessions the global is undefined and no header is attached.
 */
import { createMiddleware } from "@tanstack/react-start";

declare global {
  interface Window {
    __BMK_TEST_TOKEN?: string;
  }
}

export const attachTestToken = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const token = typeof window !== "undefined" ? window.__BMK_TEST_TOKEN : undefined;
  if (!token) return next();
  return next({ headers: { "X-BMK-Test-Token": token } });
});
