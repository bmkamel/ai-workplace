import { describe, expect, it } from "vitest";
import { createGithubAdapter, readGithubConfig, summariseChecks, studioBranchName, StudioGithubError } from "@/lib/dev-studio-github";

const cfg = { token: "test-token", owner: "o", repo: "r" };
type Call = { url: string; init?: RequestInit };
function fake(responses: Array<[number, unknown]>) {
  const calls: Call[] = [];
  const fetcher = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const [status, body] = responses.shift() ?? [500, { message: "no more" }];
    return new Response(body === null ? "" : JSON.stringify(body), { status });
  };
  return { calls, fetcher };
}

describe("github adapter config", () => {
  it("is disabled without a direct GitHub token", () => { expect(readGithubConfig({ LOVABLE_API_KEY: "x", GITHUB_API_KEY: "y", STUDIO_GITHUB_REPO: "o/r" })).toBeNull(); });
  it("accepts direct GitHub configuration", () => { expect(readGithubConfig({ STUDIO_GITHUB_TOKEN: "test-token", STUDIO_GITHUB_REPO: "o/r" })).toEqual(cfg); });
  it("rejects unsafe repo names", () => { expect(readGithubConfig({ STUDIO_GITHUB_TOKEN: "test-token", STUDIO_GITHUB_REPO: "o/../r" })).toBeNull(); });
});

describe("github adapter safety", () => {
  it("never writes to the default branch", async () => {
    const { fetcher, calls } = fake([]);
    await expect(createGithubAdapter(cfg, fetcher).writeFile("main", "src/a.ts", "x", "m")).rejects.toMatchObject({ code: "forbidden_branch" });
    expect(calls).toHaveLength(0);
  });
  it("never reads secrets or migrations", async () => {
    const { fetcher, calls } = fake([]);
    const gh = createGithubAdapter(cfg, fetcher);
    await expect(gh.readFile(".env")).rejects.toBeInstanceOf(StudioGithubError);
    await expect(gh.readFile("supabase/migrations/x.sql")).rejects.toBeInstanceOf(StudioGithubError);
    expect(calls).toHaveLength(0);
  });
  it("refuses merge without approval of the exact commit", async () => {
    const { fetcher } = fake([]);
    const gh = createGithubAdapter(cfg, fetcher);
    await expect(gh.merge(1, null, "abc", "success", 1)).rejects.toMatchObject({ code: "not_approved" });
    await expect(gh.merge(1, { approvedBy: "u", headSha: "old" }, "abc", "success", 1)).rejects.toMatchObject({ code: "not_approved" });
  });
  it("refuses merge when checks are not green", async () => {
    const { fetcher } = fake([]);
    await expect(createGithubAdapter(cfg, fetcher).merge(1, { approvedBy: "u", headSha: "abc" }, "abc", "pending", 0)).rejects.toMatchObject({ code: "checks_not_green" });
  });
});

describe("github adapter behaviour", () => {
  it("sends direct GitHub headers and decodes file content", async () => {
    const { fetcher, calls } = fake([[200, { content: btoa("hello"), sha: "s1" }]]);
    expect(await createGithubAdapter(cfg, fetcher).readFile("src/a.ts")).toEqual({ content: "hello", sha: "s1" });
    const h = calls[0].init?.headers as Record<string, string>;
    expect(h.Authorization).toBe("Bearer test-token");
    expect(h["X-GitHub-Api-Version"]).toBe("2022-11-28");
    expect(h["X-Connection-Api-Key"]).toBeUndefined();
    expect(calls[0].url).toBe("https://api.github.com/repos/o/r/contents/src/a.ts");
  });
  it("treats an existing branch as idempotent success", async () => {
    const { fetcher } = fake([[422, { message: "Reference already exists" }]]);
    expect(await createGithubAdapter(cfg, fetcher).ensureBranch("studio/abc-123", "sha")).toBe("exists");
  });
  it("reuses an open pull request instead of creating a duplicate", async () => {
    const { fetcher, calls } = fake([[200, [{ number: 7, html_url: "u" }]]]);
    expect(await createGithubAdapter(cfg, fetcher).openPullRequest("studio/abc-123", "main", "t", "b")).toEqual({ number: 7, url: "u" });
    expect(calls).toHaveLength(1);
  });
  it("lists open pull requests read-only", async () => {
    const { fetcher, calls } = fake([[200, [{ number: 3, title: "t", html_url: "u", head: { ref: "studio/x-1" } }]]]);
    expect(await createGithubAdapter(cfg, fetcher).listOpenPrs()).toEqual([{ number: 3, title: "t", url: "u", branch: "studio/x-1" }]);
    expect(calls[0].init?.method ?? "GET").toBe("GET");
  });
  it("surfaces upstream failures instead of claiming success", async () => {
    const { fetcher } = fake([[403, { message: "Resource not accessible" }]]);
    await expect(createGithubAdapter(cfg, fetcher).defaultBranch()).rejects.toMatchObject({ code: "upstream", status: 403 });
  });
  it("summarises checks conservatively", () => {
    expect(summariseChecks([])).toBe("pending");
    expect(summariseChecks(["success", null])).toBe("pending");
    expect(summariseChecks(["success", "failure"])).toBe("failure");
    expect(summariseChecks(["success", "skipped"])).toBe("success");
  });
  it("builds safe branch names", () => { expect(studioBranchName("AB/../c d-1")).toBe("studio/abcd-1"); });
});

describe("studio CI, comments and rollback", () => {
  it("refuses merge when every check was skipped (nothing really ran)", async () => {
    const { fetcher, calls } = fake([]);
    await expect(createGithubAdapter(cfg, fetcher).merge(1, { approvedBy: "u", headSha: "abc" }, "abc", "success", 0)).rejects.toMatchObject({ code: "checks_not_green" });
    expect(calls).toHaveLength(0);
  });
  it("merges only the approved SHA when a check really passed", async () => {
    const { fetcher, calls } = fake([[200, { sha: "m1" }]]);
    expect(await createGithubAdapter(cfg, fetcher).merge(4, { approvedBy: "u", headSha: "abc" }, "abc", "success", 1)).toBe("m1");
    expect(JSON.parse(String(calls[0].init?.body)).sha).toBe("abc");
  });
  it("counts only real successes", async () => {
    const { fetcher } = fake([[200, { check_runs: [
      { name: "qa", status: "completed", conclusion: "success", html_url: "a" },
      { name: "e2e", status: "completed", conclusion: "skipped", html_url: "b" },
    ] }]]);
    const r = await createGithubAdapter(cfg, fetcher).checks("abc");
    expect(r.state).toBe("success");
    expect(r.realSuccess).toBe(1);
  });
  it("re-runs only failed jobs", async () => {
    const { fetcher, calls } = fake([[201, null]]);
    await createGithubAdapter(cfg, fetcher).rerunFailedJobs(99);
    expect(calls[0].url).toMatch(/\/actions\/runs\/99\/rerun-failed-jobs$/);
    expect(calls[0].init?.method).toBe("POST");
  });
  it("refuses rollback of an unmerged PR", async () => {
    const { fetcher } = fake([[200, { merged: false, merge_commit_sha: null, title: "t" }]]);
    await expect(createGithubAdapter(cfg, fetcher).createRevertPr(5, "u")).rejects.toMatchObject({ code: "upstream" });
  });
  it("refuses rollback when main moved after the merge (no silent undo of later work)", async () => {
    const { fetcher, calls } = fake([
      [200, { merged: true, merge_commit_sha: "m1", title: "t" }],
      [200, { parents: [{ sha: "p0" }] }],
      [200, { tree: { sha: "t0" } }],
      [200, { default_branch: "main" }],
      [200, { object: { sha: "later" } }],
    ]);
    await expect(createGithubAdapter(cfg, fetcher).createRevertPr(5, "u")).rejects.toMatchObject({ code: "upstream" });
    expect(calls.every((c) => (c.init?.method ?? "GET") === "GET")).toBe(true);
  });
});
