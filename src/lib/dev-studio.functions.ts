import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  aiConfigured,
  buildGroundingContext,
  burstAllowed,
  checkPrompt,
  studioProvider,
  GROUNDING_SYSTEM_SUFFIX,
  REVIEW_SYSTEM_PROMPT,
  STANDARDS_SYSTEM_PROMPT,
  STANDARDS_URL_RE,
  STUDIO_SYSTEM_PROMPT,
  validateComment,
  validateProposal,
  validateReview,
  validateStandardsSummary,
  type GroundingFile,
  type StudioCapabilities,
  type StudioProposal,
  type StudioReview,
  type StandardsSummary,
} from "./dev-studio";

const lastCall = new Map<string, number>();
/** Admin gate for every Studio surface, inlined in each handler: the exact
 * (user_id = caller, role = 'admin') row is read with the caller's own
 * RLS-bound client; no such row means Forbidden, fail-closed. */
/** Hard daily ceiling for Dev Studio AI spend, reserved atomically in the
 * shared ai_usage_daily counter BEFORE any provider call. Unlike the old
 * per-instance in-memory window, replicas/restarts cannot reset it, and a
 * counter-store failure denies the call (fail-closed) instead of spending.
 * The gateway increments the same counter again per call, so the effective
 * Studio allowance is at most this ceiling, never above it. */
export const STUDIO_AI_DAILY_CALL_CEILING = 20;
async function reserveStudioAiQuota(userId: string, calls = 1): Promise<boolean> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const day = new Date().toISOString().slice(0, 10);
    for (let attempt = 0; attempt < 32; attempt++) {
      const { data, error } = await supabaseAdmin
        .from("ai_usage_daily")
        .select("call_count")
        .eq("user_id", userId)
        .eq("day", day)
        .maybeSingle();
      if (error) return false;
      const current = (data as { call_count?: number } | null)?.call_count ?? null;
      if (current !== null && (!Number.isInteger(current) || current < 0)) return false;
      const count = current ?? 0;
      if (count + calls > STUDIO_AI_DAILY_CALL_CEILING) return false;
      const updated_at = new Date().toISOString();
      const write = current === null
        ? supabaseAdmin.from("ai_usage_daily")
            .upsert({ user_id: userId, day, call_count: calls, updated_at }, { onConflict: "user_id,day", ignoreDuplicates: true })
            .select("call_count")
        : supabaseAdmin.from("ai_usage_daily")
            .update({ call_count: count + calls, updated_at })
            .eq("user_id", userId)
            .eq("day", day)
            .eq("call_count", count)
            .select("call_count");
      const { data: written, error: writeError } = await write;
      if (writeError) return false;
      if (Array.isArray(written) && written.length === 1) return true;
      // Another replica won the CAS race: re-read and re-decide.
    }
    return false; // contention exhausted: fail closed, never spend uncounted
  } catch {
    return false;
  }
}

/** Which adapters are really connected. AI planning runs via any configured provider. */
export const getStudioCapabilities = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StudioCapabilities> => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    const { readGithubConfig } = await import("./dev-studio-github");
    const { PROVIDER_DEFAULTS } = await import("./ai-gateway.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: savedKeys } = await supabaseAdmin.from("ai_provider_keys").select("code").limit(1);
    const gh = readGithubConfig(process.env) !== null;
    return {
      ai: aiConfigured(PROVIDER_DEFAULTS) || Boolean(savedKeys?.length),
      repoRead: gh,
      applyPatch: gh,
      sandboxTests: gh,
      ciControl: gh,
      rollbackPr: gh,
      deploy: false,
      rollback: false,
    };
  });

export type ProposalResult =
  | { ok: true; proposal: StudioProposal; blockedFiles: string[]; injectionFlags: string[]; model: string; grounded: boolean }
  | { ok: false; error: string };

/** Fetch current contents of the files a proposal wants to modify/delete. Fail-soft per file. */
async function readGroundingFiles(files: Array<{ path: string; action: string }>): Promise<GroundingFile[]> {
  try {
    const { gh } = await github();
    const base = await gh.defaultBranch();
    const out: GroundingFile[] = [];
    for (const f of files.filter((x) => x.action !== "create").slice(0, 8)) {
      try {
        const cur = await gh.readFile(f.path, base);
        if (cur) out.push({ path: f.path, content: cur.content });
      } catch { /* unreadable file: skip grounding for it */ }
    }
    return out;
  } catch {
    return []; // GitHub not configured: ungrounded proposal
  }
}

/** Ask the AI for a plan + proposed diff, then refine it against the real repository when connected. Nothing is written, applied or deployed. */
export const generateDevProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ prompt: z.string().min(1).max(8000), lang: z.enum(["ar", "en"]).optional() }).strict().parse(d))
  .handler(async ({ data, context }): Promise<ProposalResult> => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    const lang = data.lang === "en" ? "en" : "ar";
    const check = checkPrompt(data.prompt);
    if (!check.ok) return { ok: false, error: check.error };
    const now = Date.now();
    if (!burstAllowed(lastCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastCall.set(context.userId, now);
    if (!(await reserveStudioAiQuota(context.userId, 2))) return { ok: false, error: "rate_limited" };
    const { aiJSON, aiErrorMessage } = await import("./ai-gateway.server");
    try {
      const { data: raw, result } = await aiJSON({
        provider: studioProvider(),
        maxRetries: 0,
        userId: context.userId,
        agentCode: "dev_studio",
        operation: "dev_studio_proposal",
        metadata: { injection_flags: check.injectionFlags },
        messages: [
          { role: "system", content: STUDIO_SYSTEM_PROMPT },
          { role: "user", content: `<admin_request lang="${lang}">\n${check.prompt}\n</admin_request>` },
        ],
      });
      const v = validateProposal(raw);
      if (!v.ok) return { ok: false, error: v.error };
      if (v.proposal.refused || v.proposal.files.length === 0) {
        return { ok: true, proposal: v.proposal, blockedFiles: v.blockedFiles, injectionFlags: check.injectionFlags, model: result.model, grounded: false };
      }
      // Second pass: ground the proposal in the real repository contents when GitHub is linked.
      const grounding = await readGroundingFiles(v.proposal.files);
      if (grounding.length === 0) {
        return { ok: true, proposal: v.proposal, blockedFiles: v.blockedFiles, injectionFlags: check.injectionFlags, model: result.model, grounded: false };
      }
      const { data: raw2, result: result2 } = await aiJSON({
        provider: studioProvider(),
        maxRetries: 0,
        userId: context.userId,
        agentCode: "dev_studio",
        operation: "dev_studio_proposal_grounded",
        metadata: { injection_flags: check.injectionFlags, grounded_files: grounding.map((g) => g.path) },
        messages: [
          { role: "system", content: STUDIO_SYSTEM_PROMPT + GROUNDING_SYSTEM_SUFFIX },
          { role: "user", content: `<admin_request lang="${lang}">\n${check.prompt}\n</admin_request>\n\n<first_proposal>\n${JSON.stringify(v.proposal).slice(0, 20000)}\n</first_proposal>\n\n${buildGroundingContext(grounding)}` },
        ],
      });
      const v2 = validateProposal(raw2);
      if (!v2.ok) {
        // Grounding pass failed validation: fall back to the ungrounded proposal, say so honestly.
        return { ok: true, proposal: v.proposal, blockedFiles: v.blockedFiles, injectionFlags: check.injectionFlags, model: result.model, grounded: false };
      }
      return { ok: true, proposal: v2.proposal, blockedFiles: [...new Set([...v.blockedFiles, ...v2.blockedFiles])], injectionFlags: check.injectionFlags, model: result2.model, grounded: true };
    } catch (e) {
      return { ok: false, error: aiErrorMessage(e, lang) };
    }
  });

const lastReviewCall = new Map<string, number>();

export type ReviewResult =
  | { ok: true; review: StudioReview; model: string; headSha: string }
  | { ok: false; error: string };

/** Advisory AI review of the REAL diff on a studio branch. Never approves, merges or changes status. */
export const reviewBranchWithAI = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/), lang: z.enum(["ar", "en"]).optional() }).strict().parse(d))
  .handler(async ({ data, context }): Promise<ReviewResult> => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    const lang = data.lang === "en" ? "en" : "ar";
    const now = Date.now();
    if (!burstAllowed(lastReviewCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastReviewCall.set(context.userId, now);
    if (!(await reserveStudioAiQuota(context.userId))) return { ok: false, error: "rate_limited" };
    try {
      const { m, gh } = await github();
      m.assertStudioBranch(data.branch);
      const base = await gh.defaultBranch();
      const headSha = await gh.headSha(data.branch);
      const diff = await gh.compare(base, data.branch);
      const diffText = diff.files.map((f) => `--- ${f.filename} (${f.status})\n${f.patch ?? "(binary/large)"}`).join("\n\n").slice(0, 30000);
      if (!diffText.trim()) return { ok: false, error: "empty_diff" };
      const { aiJSON, aiErrorMessage } = await import("./ai-gateway.server");
      try {
        const { data: raw, result } = await aiJSON({
          provider: studioProvider(),
          maxRetries: 0,
          userId: context.userId,
          agentCode: "dev_studio",
          operation: "dev_studio_review",
          metadata: { branch: data.branch, head_sha: headSha },
          messages: [
            { role: "system", content: REVIEW_SYSTEM_PROMPT },
            { role: "user", content: `<branch_diff branch="${data.branch}" sha="${headSha}" lang="${lang}">\n${diffText}\n</branch_diff>` },
          ],
        });
        const v = validateReview(raw);
        if (!v.ok) return { ok: false, error: v.error };
        return { ok: true, review: v.review, model: result.model, headSha };
      } catch (e) {
        return { ok: false, error: aiErrorMessage(e, lang) };
      }
    } catch (e) { return fail(e); }
  });

/** Read the current content of one file from the default branch (path safety enforced server-side). */
export const readRepoFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ path: z.string().min(1).max(300) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { m, gh } = await github();
      m.assertSafePath(data.path);
      const base = await gh.defaultBranch();
      const f = await gh.readFile(data.path, base);
      if (!f) return { ok: true as const, content: null as string | null };
      return { ok: true as const, content: f.content.slice(0, 50000) };
    } catch (e) { return fail(e); }
  });

export type StandardsSummaryResult =
  | { ok: true; summary: StandardsSummary; model: string }
  | { ok: false; error: string };

const lastStandardsCall = new Map<string, number>();

/** Summarise an IFRS/IPSAS update from the admin's own notes. No web access; never invents provisions. */
export const summariseStandardUpdate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ body: z.enum(["IFRS", "IPSAS"]), title: z.string().min(1).max(200), url: z.string().url().max(500), notes: z.string().min(20).max(4000) }).strict().parse(d))
  .handler(async ({ data, context }): Promise<StandardsSummaryResult> => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    const body = data.body === "IPSAS" ? "IPSAS" : data.body === "IFRS" ? "IFRS" : null;
    const title = typeof data.title === "string" ? data.title.trim().slice(0, 200) : "";
    const url = typeof data.url === "string" ? data.url.trim() : "";
    const notes = typeof data.notes === "string" ? data.notes.trim().slice(0, 4000) : "";
    if (!body || !title || !STANDARDS_URL_RE.test(url) || notes.length < 20) return { ok: false, error: "invalid_input" };
    const now = Date.now();
    if (!burstAllowed(lastStandardsCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastStandardsCall.set(context.userId, now);
    if (!(await reserveStudioAiQuota(context.userId))) return { ok: false, error: "rate_limited" };
    const { aiJSON, aiErrorMessage } = await import("./ai-gateway.server");
    try {
      const { data: raw, result } = await aiJSON({
        provider: studioProvider(),
        maxRetries: 0,
        userId: context.userId,
        agentCode: "dev_studio",
        operation: "dev_studio_standards_summary",
        metadata: { body, url },
        messages: [
          { role: "system", content: STANDARDS_SYSTEM_PROMPT },
          { role: "user", content: `<standard_update body="${body}">\n<title>${title}</title>\n<url>${url}</url>\n<admin_notes>\n${notes}\n</admin_notes>\n</standard_update>` },
        ],
      });
      const v = validateStandardsSummary(raw);
      if (!v.ok) return { ok: false, error: v.error };
      return { ok: true, summary: v.summary, model: result.model };
    } catch (e) {
      return { ok: false, error: aiErrorMessage(e, "ar") };
    }
  });

type ApplyFile = { path: string; action: "create" | "modify" | "delete"; content: string | null };

async function github() {
  const m = await import("./dev-studio-github");
  const cfg = m.readGithubConfig(process.env);
  if (!cfg) throw new Error("not_configured");
  return { m, gh: m.createGithubAdapter(cfg) };
}

function fail(e: unknown) {
  const code = (e as { code?: string }).code ?? (e as Error).message;
  console.error("dev-studio", String(code).slice(0, 80));
  return { ok: false as const, error: String(code) };
}

/** Write an approved-for-review proposal to a studio/* branch and open a PR (idempotent). */
export const applyProposalToBranch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      sessionId: z.string().min(1).max(120),
      title: z.string().min(1).max(200),
      files: z.array(z.object({
        path: z.string().min(1).max(300),
        action: z.enum(["create", "modify", "delete"]),
        content: z.string().max(100000).nullable(),
      }).strict()).min(1).max(12),
    }).strict().parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { m, gh } = await github();
      const writable = data.files.filter((f) => f.action !== "delete" && typeof f.content === "string");
      if (writable.length === 0) return { ok: false as const, error: "no_applicable_files" };
      writable.forEach((f) => m.assertSafePath(f.path));
      const base = await gh.defaultBranch();
      const branch = m.studioBranchName(data.sessionId);
      await gh.ensureBranch(branch, await gh.headSha(base));
      for (const f of writable) await gh.writeFile(branch, f.path, f.content as string, `studio: ${f.path} (by ${context.userId})`);
      const pr = await gh.openPullRequest(branch, base, `[AI Studio] ${data.title}`, `Generated by BMK AI Dev Studio. Requested by admin ${context.userId}. Unreviewed AI output — do not merge without passing checks and explicit approval.`);
      return { ok: true as const, branch, base, pr, skipped: data.files.length - writable.length };
    } catch (e) { return fail(e); }
  });

/** Real diff + CI results from the isolated runner for a studio branch. */
export const getBranchStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { m, gh } = await github();
      m.assertStudioBranch(data.branch);
      const base = await gh.defaultBranch();
      const headSha = await gh.headSha(data.branch);
      const [diff, checks] = await Promise.all([gh.compare(base, data.branch), gh.checks(headSha)]);
      return { ok: true as const, headSha, diff, checks };
    } catch (e) { return fail(e); }
  });

export type RepoInfo = { fullName: string; defaultBranch: string; headSha: string; openPrs: Array<{ number: number; title: string; url: string; branch: string }> };

/** Live repository overview for the Studio connection panel. Read-only; fails closed when unconfigured. */
export const getStudioRepoInfo = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { gh } = await github();
      const base = await gh.defaultBranch();
      const headSha = await gh.headSha(base);
      const r = await gh.listOpenPrs();
      const fullName = `${(process.env.STUDIO_GITHUB_REPO ?? "").trim()}`;
      return { ok: true as const, info: { fullName, defaultBranch: base, headSha, openPrs: r } satisfies RepoInfo };
    } catch (e) { return fail(e); }
  });

/** Explicit admin approval of an exact commit, then merge. Refuses unless checks are green. */
export const approveAndMerge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/), prNumber: z.number().int().positive(), approvedHeadSha: z.string().regex(/^[0-9a-f]{40}$/), confirm: z.literal("APPROVE") }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    if (data.confirm !== "APPROVE") return { ok: false as const, error: "confirmation_required" };
    try {
      const { m, gh } = await github();
      m.assertStudioBranch(data.branch);
      const headSha = await gh.headSha(data.branch);
      const checks = await gh.checks(headSha);
      const sha = await gh.merge(data.prNumber, { approvedBy: context.userId, headSha: data.approvedHeadSha }, headSha, checks.state, checks.realSuccess);
      console.info("dev-studio merge", { pr: data.prNumber });
      return { ok: true as const, mergeSha: sha };
    } catch (e) { return fail(e); }
  });

/* ── Repository browsing, CI control, comments and rollback ────────────── */

/** Branch names for the studio branch picker. Read-only. */
export const listRepoBranches = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { gh } = await github();
      return { ok: true as const, branches: await gh.listBranches() };
    } catch (e) { return fail(e); }
  });

/** Recent commits on a branch (history view). Read-only. */
export const listBranchCommits = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { gh } = await github();
      return { ok: true as const, commits: await gh.listCommits(data.branch) };
    } catch (e) { return fail(e); }
  });

/** Real CI state per branch: workflow runs + log excerpts of failed jobs. Read-only. */
export const getBranchRunLogs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    try {
      const { gh } = await github();
      const runs = await gh.workflowRuns(data.branch);
      const withLogs = await Promise.all(runs.slice(0, 3).map(async (r) => ({
        ...r,
        failedLogs: r.conclusion && !["success", "skipped", "neutral"].includes(r.conclusion) ? await gh.failedJobLogs(r.id) : [],
      })));
      return { ok: true as const, runs: withLogs };
    } catch (e) { return fail(e); }
  });

const lastCiControl = new Map<string, number>();

/** Safe retry: re-run only failed jobs of the latest failed run on a branch. Rate-limited. */
export const rerunFailedChecks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    const now = Date.now();
    if (!burstAllowed(lastCiControl.get(context.userId), now)) return { ok: false as const, error: "rate_limited" };
    lastCiControl.set(context.userId, now);
    try {
      const { m, gh } = await github();
      m.assertStudioBranch(String(data.branch ?? ""));
      const runs = await gh.workflowRuns(data.branch);
      const target = runs.find((r) => r.conclusion && !["success", "skipped", "neutral"].includes(r.conclusion));
      if (!target) return { ok: false as const, error: "no_failed_run" };
      await gh.rerunFailedJobs(target.id);
      return { ok: true as const, runId: target.id, name: target.name };
    } catch (e) { return fail(e); }
  });

/** Cancel the newest in-progress run on a branch. Rate-limited. */
export const cancelBranchRun = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ branch: z.string().regex(/^studio\/[a-z0-9-]{3,60}$/) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    const now = Date.now();
    if (!burstAllowed(lastCiControl.get(context.userId), now)) return { ok: false as const, error: "rate_limited" };
    lastCiControl.set(context.userId, now);
    try {
      const { m, gh } = await github();
      // CI control is limited to the Studio's own branches, like every other branch action.
      m.assertStudioBranch(String(data.branch ?? ""));
      const runs = await gh.workflowRuns(data.branch);
      const target = runs.find((r) => r.status !== "completed");
      if (!target) return { ok: false as const, error: "no_running_run" };
      await gh.cancelRun(target.id);
      return { ok: true as const, runId: target.id, name: target.name };
    } catch (e) { return fail(e); }
  });

/** Close a studio PR (return to draft; branch and commits are kept). */
export const closeStudioPr = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ prNumber: z.number().int().positive() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    if (!Number.isInteger(data.prNumber) || data.prNumber < 1) return { ok: false as const, error: "invalid_input" };
    try {
      const { gh } = await github();
      await gh.closePullRequest(data.prNumber);
      return { ok: true as const };
    } catch (e) { return fail(e); }
  });

/** Post an admin review comment on a PR. Body is validated (bounded plain text). */
export const commentOnPr = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ prNumber: z.number().int().positive(), body: z.string().min(1).max(4000) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    if (!Number.isInteger(data.prNumber) || data.prNumber < 1) return { ok: false as const, error: "invalid_input" };
    const v = validateComment(data.body);
    if (!v.ok) return { ok: false as const, error: v.error };
    try {
      const { gh } = await github();
      const url = await gh.addPrComment(data.prNumber, v.body);
      return { ok: true as const, url };
    } catch (e) { return fail(e); }
  });

/**
 * Rollback a merged PR: creates a revert PR on a studio/* branch restoring the pre-merge tree.
 * Only exact when main has not moved since the merge; otherwise refuses with guidance.
 * The revert PR still needs green checks and explicit approval — never a force-push.
 */
export const requestRollback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ prNumber: z.number().int().positive() }).strict().parse(d))
  .handler(async ({ data, context }) => {
    const { data: studioRole, error: studioRoleError } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (studioRoleError || studioRole?.role !== "admin") throw new Error("Forbidden: admin only");
    if (!Number.isInteger(data.prNumber) || data.prNumber < 1) return { ok: false as const, error: "invalid_input" };
    const now = Date.now();
    if (!burstAllowed(lastCiControl.get(context.userId), now)) return { ok: false as const, error: "rate_limited" };
    lastCiControl.set(context.userId, now);
    try {
      const { gh } = await github();
      const pr = await gh.createRevertPr(data.prNumber, context.userId);
      console.info("dev-studio rollback PR", { reverts: data.prNumber, pr: pr.number });
      return { ok: true as const, pr };
    } catch (e) { return fail(e); }
  });
