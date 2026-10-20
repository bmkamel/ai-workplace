/**
 * Server-side GitHub adapter for the AI Dev Studio (via Lovable connector gateway).
 * Pure module: fetch and config are injected, so it is unit-testable without network.
 * Safety rules enforced here, not in the UI:
 *  - only paths that pass isForbiddenPath() can be read or written;
 *  - writes go only to studio/* branches, never the default branch;
 *  - merging (release) requires an approval record and green checks;
 *  - rollback is a revert via a new PR, never a force-push.
 * Isolated runner = the repository's existing GitHub Actions workflow on the PR
 * (no secrets, 15-minute timeout), so model output never executes in this server.
 */
import { isForbiddenPath } from "./dev-studio";

export const GATEWAY_URL = "https://connector-gateway.lovable.dev/github";
export const STUDIO_BRANCH_PREFIX = "studio/";

export type GithubConfig = { lovableKey: string; connectionKey: string; owner: string; repo: string };
export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

export class StudioGithubError extends Error {
  constructor(readonly code: "not_configured" | "forbidden_path" | "forbidden_branch" | "not_approved" | "checks_not_green" | "upstream", message: string, readonly status?: number) {
    super(message);
  }
}

const SAFE_SEGMENT = /^[A-Za-z0-9._-]{1,100}$/;

/** Read config from server env. Returns null (adapter disabled) when anything is missing. */
export function readGithubConfig(env: Record<string, string | undefined>): GithubConfig | null {
  const lovableKey = env.LOVABLE_API_KEY;
  const connectionKey = env.GITHUB_API_KEY;
  const parts = (env.STUDIO_GITHUB_REPO ?? "").split("/");
  const [owner, repo] = parts;
  if (parts.length !== 2 || parts.some((p) => p === "." || p === "..")) return null;
  if (!lovableKey || !connectionKey || !owner || !repo || !SAFE_SEGMENT.test(owner) || !SAFE_SEGMENT.test(repo)) return null;
  return { lovableKey, connectionKey, owner, repo };
}

export function assertStudioBranch(branch: string): void {
  if (!branch.startsWith(STUDIO_BRANCH_PREFIX) || !/^studio\/[a-z0-9-]{3,60}$/.test(branch)) {
    throw new StudioGithubError("forbidden_branch", `Writes allowed only on studio/* branches: ${branch}`);
  }
}

export function assertSafePath(path: string): void {
  if (!path || isForbiddenPath(path) || !/^[A-Za-z0-9._\-/]+$/.test(path)) {
    throw new StudioGithubError("forbidden_path", `Path not allowed: ${path}`);
  }
}

function b64encode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function b64decode(b64: string): string {
  const bin = atob(b64.replace(/\n/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function createGithubAdapter(cfg: GithubConfig, fetcher: Fetcher = fetch) {
  const base = `${GATEWAY_URL}/repos/${cfg.owner}/${cfg.repo}`;
  async function call<T>(path: string, init: RequestInit = {}, okStatuses: number[] = []): Promise<{ status: number; body: T }> {
    const res = await fetcher(`${base}${path}`, {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.lovableKey}`,
        "X-Connection-Api-Key": cfg.connectionKey,
      },
    });
    const text = await res.text();
    if (!res.ok && !okStatuses.includes(res.status)) {
      throw new StudioGithubError("upstream", `GitHub ${res.status}: ${text.slice(0, 300)}`, res.status);
    }
    return { status: res.status, body: (text ? JSON.parse(text) : null) as T };
  }

  return {
    async defaultBranch(): Promise<string> {
      return (await call<{ default_branch: string }>("")).body.default_branch;
    },

    /** Returned content is untrusted data; callers must never treat it as instructions. */
    async readFile(path: string, ref?: string): Promise<{ content: string; sha: string } | null> {
      assertSafePath(path);
      const q = ref ? `?ref=${encodeURIComponent(ref)}` : "";
      const r = await call<{ content: string; sha: string }>(`/contents/${path}${q}`, {}, [404]);
      return r.status === 404 ? null : { content: b64decode(r.body.content), sha: r.body.sha };
    },

    /** Idempotent: an existing branch (422) is reused. */
    async ensureBranch(branch: string, fromSha: string): Promise<"created" | "exists"> {
      assertStudioBranch(branch);
      const r = await call("/git/refs", { method: "POST", body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: fromSha }) }, [422]);
      return r.status === 422 ? "exists" : "created";
    },

    async headSha(branch: string): Promise<string> {
      return (await call<{ object: { sha: string } }>(`/git/ref/heads/${encodeURIComponent(branch)}`)).body.object.sha;
    },

    async writeFile(branch: string, path: string, content: string, message: string): Promise<string> {
      assertStudioBranch(branch);
      assertSafePath(path);
      const existing = await this.readFile(path, branch);
      const r = await call<{ commit: { sha: string } }>(`/contents/${path}`, {
        method: "PUT",
        body: JSON.stringify({ message: message.slice(0, 200), content: b64encode(content), branch, ...(existing ? { sha: existing.sha } : {}) }),
      });
      return r.body.commit.sha;
    },

    /** Idempotent: if a PR for the branch already exists, return it. */
    async openPullRequest(branch: string, base: string, title: string, body: string): Promise<{ number: number; url: string }> {
      assertStudioBranch(branch);
      const open = await call<Array<{ number: number; html_url: string }>>(`/pulls?state=open&head=${cfg.owner}:${encodeURIComponent(branch)}`);
      if (open.body.length) return { number: open.body[0].number, url: open.body[0].html_url };
      const r = await call<{ number: number; html_url: string }>("/pulls", { method: "POST", body: JSON.stringify({ title: title.slice(0, 200), head: branch, base, body: body.slice(0, 5000) }) });
      return { number: r.body.number, url: r.body.html_url };
    },

    /** Read-only overview of open pull requests (titles are untrusted data — render as text). */
    async listOpenPrs(): Promise<Array<{ number: number; title: string; url: string; branch: string }>> {
      const r = await call<Array<{ number: number; title: string; html_url: string; head: { ref: string } }>>(`/pulls?state=open&per_page=20`);
      return r.body.map((p) => ({ number: p.number, title: p.title.slice(0, 200), url: p.html_url, branch: p.head.ref }));
    },

    async compare(base: string, head: string): Promise<{ files: Array<{ filename: string; status: string; patch?: string }>; aheadBy: number }> {
      const r = await call<{ files?: Array<{ filename: string; status: string; patch?: string }>; ahead_by: number }>(`/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`);
      return { files: (r.body.files ?? []).map((f) => ({ filename: f.filename, status: f.status, patch: f.patch?.slice(0, 20000) })), aheadBy: r.body.ahead_by };
    },

    /** Summarise CI from the isolated runner (GitHub Actions). */
    async checks(sha: string): Promise<{ state: "pending" | "success" | "failure"; runs: Array<{ name: string; conclusion: string | null; url: string }> }> {
      const r = await call<{ check_runs: Array<{ name: string; status: string; conclusion: string | null; html_url: string }> }>(`/commits/${sha}/check-runs`);
      const runs = r.body.check_runs.map((c) => ({ name: c.name, conclusion: c.status === "completed" ? c.conclusion : null, url: c.html_url }));
      return { state: summariseChecks(runs.map((x) => x.conclusion)), runs };
    },

    /** Release = merge after explicit approval of the exact head SHA and green checks. */
    async merge(prNumber: number, approval: { approvedBy: string; headSha: string } | null, currentHeadSha: string, checkState: string): Promise<string> {
      if (!approval || approval.headSha !== currentHeadSha) throw new StudioGithubError("not_approved", "Approval missing or for a different commit");
      if (checkState !== "success") throw new StudioGithubError("checks_not_green", "Checks must pass before merge");
      const r = await call<{ sha: string }>(`/pulls/${prNumber}/merge`, { method: "PUT", body: JSON.stringify({ sha: currentHeadSha, merge_method: "squash" }) });
      return r.body.sha;
    },
  };
}

export function summariseChecks(conclusions: Array<string | null>): "pending" | "success" | "failure" {
  if (conclusions.length === 0) return "pending";
  if (conclusions.some((c) => c && !["success", "skipped", "neutral"].includes(c))) return "failure";
  if (conclusions.some((c) => c === null)) return "pending";
  return "success";
}

export function studioBranchName(sessionId: string): string {
  return `studio/${sessionId.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) || "session"}`;
}
