import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  assertStudioAdmin,
  buildGroundingContext,
  burstAllowed,
  checkPrompt,
  GROUNDING_SYSTEM_SUFFIX,
  REVIEW_SYSTEM_PROMPT,
  STANDARDS_SYSTEM_PROMPT,
  STANDARDS_URL_RE,
  STUDIO_SYSTEM_PROMPT,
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

/** Which adapters are really connected. Only AI planning can be live today. */
export const getStudioCapabilities = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StudioCapabilities> => {
    await assertStudioAdmin(context.supabase as never);
    const { readGithubConfig } = await import("./dev-studio-github");
    const gh = readGithubConfig(process.env) !== null;
    return {
      ai: Boolean(process.env.LOVABLE_API_KEY),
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
  .inputValidator((d: { prompt: unknown; lang?: unknown }) => d)
  .handler(async ({ data, context }): Promise<ProposalResult> => {
    await assertStudioAdmin(context.supabase as never);
    const lang = data.lang === "en" ? "en" : "ar";
    const check = checkPrompt(data.prompt);
    if (!check.ok) return { ok: false, error: check.error };
    const now = Date.now();
    if (!burstAllowed(lastCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastCall.set(context.userId, now);
    const { aiJSON, aiErrorMessage } = await import("./ai-gateway.server");
    try {
      const { data: raw, result } = await aiJSON({
        provider: "lovable",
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
        provider: "lovable",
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
  .inputValidator((d: { branch: string; lang?: unknown }) => d)
  .handler(async ({ data, context }): Promise<ReviewResult> => {
    await assertStudioAdmin(context.supabase as never);
    const lang = data.lang === "en" ? "en" : "ar";
    const now = Date.now();
    if (!burstAllowed(lastReviewCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastReviewCall.set(context.userId, now);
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
          provider: "lovable",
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
  .inputValidator((d: { path: string }) => d)
  .handler(async ({ data, context }) => {
    await assertStudioAdmin(context.supabase as never);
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
  .inputValidator((d: { body: unknown; title: unknown; url: unknown; notes: unknown }) => d)
  .handler(async ({ data, context }): Promise<StandardsSummaryResult> => {
    await assertStudioAdmin(context.supabase as never);
    const body = data.body === "IPSAS" ? "IPSAS" : data.body === "IFRS" ? "IFRS" : null;
    const title = typeof data.title === "string" ? data.title.trim().slice(0, 200) : "";
    const url = typeof data.url === "string" ? data.url.trim() : "";
    const notes = typeof data.notes === "string" ? data.notes.trim().slice(0, 4000) : "";
    if (!body || !title || !STANDARDS_URL_RE.test(url) || notes.length < 20) return { ok: false, error: "invalid_input" };
    const now = Date.now();
    if (!burstAllowed(lastStandardsCall.get(context.userId), now)) return { ok: false, error: "rate_limited" };
    lastStandardsCall.set(context.userId, now);
    const { aiJSON, aiErrorMessage } = await import("./ai-gateway.server");
    try {
      const { data: raw, result } = await aiJSON({
        provider: "lovable",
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
  console.error("dev-studio", code, (e as Error).message);
  return { ok: false as const, error: String(code) };
}

/** Write an approved-for-review proposal to a studio/* branch and open a PR (idempotent). */
export const applyProposalToBranch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { sessionId: string; title: string; files: ApplyFile[] }) => {
    if (typeof d.sessionId !== "string" || !Array.isArray(d.files) || d.files.length === 0 || d.files.length > 12) throw new Error("invalid_input");
    return d;
  })
  .handler(async ({ data, context }) => {
    await assertStudioAdmin(context.supabase as never);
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
  .inputValidator((d: { branch: string }) => d)
  .handler(async ({ data, context }) => {
    await assertStudioAdmin(context.supabase as never);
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
    await assertStudioAdmin(context.supabase as never);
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
  .inputValidator((d: { branch: string; prNumber: number; approvedHeadSha: string; confirm: string }) => d)
  .handler(async ({ data, context }) => {
    await assertStudioAdmin(context.supabase as never);
    if (data.confirm !== "APPROVE") return { ok: false as const, error: "confirmation_required" };
    try {
      const { m, gh } = await github();
      m.assertStudioBranch(data.branch);
      const headSha = await gh.headSha(data.branch);
      const checks = await gh.checks(headSha);
      const sha = await gh.merge(data.prNumber, { approvedBy: context.userId, headSha: data.approvedHeadSha }, headSha, checks.state, checks.realSuccess);
      console.info("dev-studio merge", { by: context.userId, pr: data.prNumber, sha });
      return { ok: true as const, mergeSha: sha };
    } catch (e) { return fail(e); }
  });
