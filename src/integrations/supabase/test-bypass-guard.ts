/**
 * Decides whether the E2E test-mode auth bypass may be honoured.
 * Fails closed: production builds and non-local hosts can never use it,
 * even when BMK_TEST_MODE_TOKEN / BMK_TEST_USER_ID are configured.
 */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export type TestBypassInput = {
  nodeEnv: string | undefined;
  requestUrl: string | undefined;
  token: string | undefined;
  userId: string | undefined;
  presented: string | null | undefined;
};

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isTestBypassAllowed(input: TestBypassInput): boolean {
  const { nodeEnv, requestUrl, token, userId, presented } = input;
  if (nodeEnv === "production") return false;
  if (!token || token.length < 32 || !userId || !presented) return false;
  let host: string;
  try {
    host = new URL(requestUrl ?? "").hostname;
  } catch {
    return false;
  }
  if (!LOCAL_HOSTS.has(host)) return false;
  return safeEqual(presented, token);
}
