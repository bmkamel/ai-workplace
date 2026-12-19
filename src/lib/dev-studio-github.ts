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

    /** Summarise CI from the isolated runner (GitHub Actions). realSuccess counts checks that actually ran and passed (skipped/neutral do not count). */
    async checks(sha: string): Promise<{ state: "pending" | "success" | "failure"; realSuccess: number; runs: Array<{ name: string; conclusion: string | null; url: string }> }> {
      const r = await call<{ check_runs: Array<{ name: string; status: string; conclusion: string | null; html_url: string }> }>(`/commits/${sha}/check-runs`);
      const runs = r.body.check_runs.map((c) => ({ name: c.name, conclusion: c.status === "completed" ? c.conclusion : null, url: c.html_url }));
      return { state: summariseChecks(runs.map((x) => x.conclusion)), realSuccess: runs.filter((x) => x.conclusion === "success").length, runs };
    },

    /** Release = merge after explicit approval of the exact head SHA and green checks (at least one check must have really run and passed). */
    async merge(prNumber: number, approval: { approvedBy: string; headSha: string } | null, currentHeadSha: string, checkState: string, realSuccess: number): Promise<string> {
      if (!approval || approval.headSha !== currentHeadSha) throw new StudioGithubError("not_approved", "Approval missing or for a different commit");
      if (checkState !== "success" || realSuccess < 1) throw new StudioGithubError("checks_not_green", "Checks must pass before merge");
      const r = await call<{ sha: string }>(`/pulls/${prNumber}/merge`, { method: "PUT", body: JSON.stringify({ sha: currentHeadSha, merge_method: "squash" }) });
      return r.body.sha;
    },

    /** Branch names for the studio branch picker (read-only). */
    async listBranches(): Promise<string[]> {
      const r = await call<Array<{ name: string }>>(`/branches?per_page=100`);
      return r.body.map((b) => b.name.slice(0, 100));
    },

    /** Recent commits on a branch (read-only; messages are untrusted data — render as text). */
    async listCommits(branch: string): Promise<Array<{ sha: string; message: string; author: string; date: string }>> {
      const r = await call<Array<{ sha: string; commit: { message: string; author: { name: string; date: string } } }>>(`/commits?sha=${encodeURIComponent(branch)}&per_page=10`);
      return r.body.map((c) => ({ sha: c.sha, message: c.commit.message.split("\n")[0].slice(0, 200), author: c.commit.author.name.slice(0, 100), date: c.commit.author.date }));
    },

    /** Latest workflow runs for a branch (the isolated runner's real state). */
    async workflowRuns(branch: string): Promise<Array<{ id: number; name: string; status: string; conclusion: string | null; url: string }>> {
      const r = await call<{ workflow_runs: Array<{ id: number; name: string; status: string; conclusion: string | null; html_url: string }> }>(`/actions/runs?branch=${encodeURIComponent(branch)}&per_page=10`);
      return r.body.workflow_runs.map((w) => ({ id: w.id, name: w.name, status: w.status, conclusion: w.conclusion, url: w.html_url }));
    },

    /** Real log excerpts of failed jobs in a workflow run. Falls back to job links when log download is unavailable. */
    async failedJobLogs(runId: number): Promise<Array<{ job: string; url: string; excerpt: string | null }>> {
      const jobs = await call<{ jobs: Array<{ id: number; name: string; conclusion: string | null; html_url: string }> }>(`/actions/runs/${runId}/jobs?per_page=30`);
      const failed = jobs.body.jobs.filter((j) => j.conclusion && !["success", "skipped", "neutral"].includes(j.conclusion)).slice(0, 3);
      const out: Array<{ job: string; url: string; excerpt: string | null }> = [];
      for (const j of failed) {
        let excerpt: string | null = null;
        try {
          const res = await fetcher(`${base}/actions/jobs/${j.id}/logs`, {
            headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${cfg.lovableKey}`, "X-Connection-Api-Key": cfg.connectionKey },
            redirect: "follow",
          });
          if (res.ok) excerpt = (await res.text()).slice(-4000);
        } catch { /* log download unavailable: keep the link */ }
        out.push({ job: j.name.slice(0, 100), url: j.html_url, excerpt });
      }
      return out;
    },

    /** Safe retry: re-run only the failed jobs of a workflow run. */
    async rerunFailedJobs(runId: number): Promise<void> {
      await call(`/actions/runs/${runId}/rerun-failed-jobs`, { method: "POST", body: "{}" }, [201]);
    },

    /** Cancel an in-progress workflow run. */
    async cancelRun(runId: number): Promise<void> {
      await call(`/actions/runs/${runId}/cancel`, { method: "POST", body: "{}" }, [202]);
    },

    /** Return a PR to draft state by closing it (branch and commits are kept). */
    async closePullRequest(prNumber: number): Promise<void> {
      // Only pull requests opened from a studio/* branch belong to the Studio flow.
      const pr = await call<{ head: { ref: string } | null }>(`/pulls/${prNumber}`);
      assertStudioBranch(String(pr.body?.head?.ref ?? ""));
      await call(`/pulls/${prNumber}`, { method: "PATCH", body: JSON.stringify({ state: "closed" }) });
    },

    /** Post an admin review comment on a PR (body is validated server-side). */
    async addPrComment(prNumber: number, body: string): Promise<string> {
      // Comments, like close/merge, belong only to Studio PRs (studio/* head).
      const pr = await call<{ head: { ref: string } | null }>(`/pulls/${prNumber}`);
      assertStudioBranch(String(pr.body?.head?.ref ?? ""));
      const r = await call<{ html_url: string }>(`/issues/${prNumber}/comments`, { method: "POST", body: JSON.stringify({ body: body.slice(0, 2000) }) });
      return r.body.html_url;
    },

    /**
     * Rollback of a merged PR: a NEW commit on a studio/* branch restoring the pre-merge tree,
     * opened as a PR. Never a force-push; the revert PR still needs green checks + explicit approval.
     */
    async createRevertPr(prNumber: number, byUser: string): Promise<{ number: number; url: string; branch: string }> {
      const pr = await call<{ merged: boolean; merge_commit_sha: string | null; title: string }>(`/pulls/${prNumber}`);
      if (!pr.body.merged || !pr.body.merge_commit_sha) throw new StudioGithubError("upstream", `PR #${prNumber} is not merged — nothing to roll back`);
      const mc = await call<{ parents: Array<{ sha: string }> }>(`/git/commits/${pr.body.merge_commit_sha}`);
      const preMergeSha = mc.body.parents[0]?.sha;
      if (!preMergeSha) throw new StudioGithubError("upstream", "Merge commit has no parent to restore");
      const preMerge = await call<{ tree: { sha: string } }>(`/git/commits/${preMergeSha}`);
      const base = await this.defaultBranch();
      const baseSha = await this.headSha(base);
      // Restoring a whole tree is only exact when nothing landed after the merge; otherwise refuse instead of silently undoing later work.
      if (baseSha !== pr.body.merge_commit_sha) throw new StudioGithubError("upstream", `main moved after PR #${prNumber} was merged — revert manually on GitHub ("Revert" button on the PR)`);
      const branch = `studio/revert-${prNumber}-${Date.now().toString(36)}`;
      await this.ensureBranch(branch, baseSha);
      const commit = await call<{ sha: string }>(`/git/commits`, {
        method: "POST",
        body: JSON.stringify({ message: `Revert PR #${prNumber} (requested by ${byUser})`.slice(0, 200), tree: preMerge.body.tree.sha, parents: [baseSha] }),
      });
      await call(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: "PATCH", body: JSON.stringify({ sha: commit.body.sha }) });
      const created = await this.openPullRequest(branch, base, `[AI Studio] Revert PR #${prNumber}`, `Rollback of PR #${prNumber}, requested by admin ${byUser}. Restores the pre-merge tree. Requires green checks and explicit approval like any other change.`);
      return { ...created, branch };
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
