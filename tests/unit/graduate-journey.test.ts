import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  authConfirmationUrl,
  deriveJourneyProgress,
  nextJourneyStage,
  onboardingSelectionComplete,
  resolvePostAuthDestination,
  safeInternalPath,
  type JourneyEvidence,
} from "@/lib/graduate-journey";
import { preferredAddressFromMetadata } from "@/lib/preferred-name";

describe("clean graduate entry (IR-18)", () => {
  it("fresh professional signup lands on onboarding, not the CV builder", () => {
    expect(resolvePostAuthDestination({ mode: "signup", track: "pro" })).toBe("/onboarding");
    expect(resolvePostAuthDestination({ mode: "signup" })).toBe("/onboarding");
  });

  it("sign-in returns to dashboard, teens keep their track, explicit redirect wins", () => {
    expect(resolvePostAuthDestination({ mode: "signin", track: "pro" })).toBe("/dashboard");
    expect(resolvePostAuthDestination({ mode: "signup", track: "teens" })).toBe("/future-leaders");
    expect(
      resolvePostAuthDestination({ mode: "signup", track: "pro", redirect: "/virtual-jobs" }),
    ).toBe("/virtual-jobs");
  });

  it("rejects open-redirect destinations", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "javascript:alert(1)", "", null, 42]) {
      expect(safeInternalPath(bad)).toBeNull();
      expect(resolvePostAuthDestination({ mode: "signup", redirect: bad })).toBe("/onboarding");
    }
    expect(safeInternalPath("/onboarding")).toBe("/onboarding");
  });

  it("confirmation email returns to the intended journey step", () => {
    const url = new URL(authConfirmationUrl("https://careersimulation.org", "/onboarding"));
    expect(url.pathname).toBe("/auth");
    expect(url.searchParams.get("mode")).toBe("signin");
    expect(url.searchParams.get("redirect")).toBe("/onboarding");
    const fallback = new URL(authConfirmationUrl("https://careersimulation.org", "https://evil.example"));
    expect(fallback.searchParams.get("redirect")).toBe("/onboarding");
  });

  it("preferred address reads back from account metadata across devices", () => {
    expect(
      preferredAddressFromMetadata({ preferred_name: "سارة خالد", address_title: "ustadha" }),
    ).toEqual({ preferredName: "سارة", title: "ustadha" });
    expect(preferredAddressFromMetadata({})).toBeNull();
    expect(preferredAddressFromMetadata(null)).toBeNull();
  });
});

const emptyEvidence: JourneyEvidence = {
  onboarding: null,
  cvAnalysisCount: 0,
  interviews: [],
  contracts: [],
  offers: [],
  workspaceSessions: [],
  certificateCount: 0,
};

describe("journey stage evidence", () => {
  it("a fresh graduate has no stage complete and starts at discover", () => {
    const progress = deriveJourneyProgress(emptyEvidence);
    expect(Object.values(progress).every((done) => done === false)).toBe(true);
    expect(nextJourneyStage(progress)).toBe("discover");
  });

  it("completed flag with null selections does not flip discover", () => {
    const progress = deriveJourneyProgress({
      ...emptyEvidence,
      onboarding: { completed: true, countryId: null, industryId: "i", jobLevelId: "l" },
    });
    expect(progress.discover).toBe(false);
    expect(
      onboardingSelectionComplete({ countryId: null, industryId: "i", levelId: "l" }),
    ).toBe(false);
  });

  it("full onboarding flips discover only", () => {
    const progress = deriveJourneyProgress({
      ...emptyEvidence,
      onboarding: { completed: true, countryId: "c", industryId: "i", jobLevelId: "l" },
    });
    expect(progress.discover).toBe(true);
    expect(nextJourneyStage(progress)).toBe("jobs");
  });

  it("accepted offer is not a signed contract", () => {
    const progress = deriveJourneyProgress({
      ...emptyEvidence,
      offers: [{ status: "accepted" }],
    });
    expect(progress.jobs).toBe(true);
    expect(progress.contract).toBe(false);
    const signed = deriveJourneyProgress({
      ...emptyEvidence,
      contracts: [{ status: "signed", signedAt: "2026-12-19T00:00:00Z", hasTrainingPath: true }],
    });
    expect(signed.contract).toBe(true);
    expect(signed.training).toBe(true);
  });

  it("opening a workspace session is not work experience", () => {
    expect(
      deriveJourneyProgress({ ...emptyEvidence, workspaceSessions: [{ tasksCompleted: 0 }] })
        .workspace,
    ).toBe(false);
    expect(
      deriveJourneyProgress({ ...emptyEvidence, workspaceSessions: [{ tasksCompleted: 3 }] })
        .workspace,
    ).toBe(true);
  });

  it("started interview does not flip interview; completed does", () => {
    const started = deriveJourneyProgress({
      ...emptyEvidence,
      interviews: [{ status: "in_progress", completedAt: null, hasTrainingPlan: false }],
    });
    expect(started.jobs).toBe(true);
    expect(started.interview).toBe(false);
    const done = deriveJourneyProgress({
      ...emptyEvidence,
      interviews: [{ status: "completed", completedAt: "2026-12-19T00:00:00Z", hasTrainingPlan: true }],
    });
    expect(done.interview).toBe(true);
    expect(done.training).toBe(true);
  });
});

describe("graduate journey E2E harness guards", () => {
  const harness = readFileSync("tests/e2e/graduate_journey.py", "utf8");

  it("refuses production without explicit owner approval and needs fresh credentials", () => {
    expect(harness).toContain("BMK_E2E_ALLOW_PRODUCTION");
    expect(harness).toContain("careersimulation.org");
    expect(harness).toContain("BMK_E2E_EMAIL");
    expect(harness).toContain("BMK_E2E_PASSWORD");
    expect(harness).toContain('"BLOCKED"');
  });

  it("records every deterministic stage and never claims AI proof", () => {
    for (const stage of ["signin", "onboarding", "journey", "virtual-jobs", "dashboard", "transcript", "certificates", "persistence-relogin"]) {
      expect(harness).toContain(stage);
    }
    expect(harness).toContain("not proven by this run");
    expect(harness).not.toMatch(/password\s*=\s*["'][^"']+["']/i);
  });
});

describe("server-validated onboarding wiring", () => {
  const onboardingFn = readFileSync("src/lib/onboarding.functions.ts", "utf8");
  const onboardingPage = readFileSync("src/routes/_authenticated/onboarding.tsx", "utf8");
  const authPage = readFileSync("src/routes/auth.tsx", "utf8");

  it("server derives user, verifies references, refuses partial completion", () => {
    expect(onboardingFn).toContain("requireSupabaseAuth");
    expect(onboardingFn).toContain("user_id: context.userId");
    expect(onboardingFn).toContain("onboardingSelectionComplete");
    expect(onboardingFn).toContain("is_active");
    expect(onboardingFn).toContain("preferred_name");
    expect(onboardingFn).not.toContain("userId: z.");
  });

  it("browser no longer upserts onboarding directly and shows load failure honestly", () => {
    expect(onboardingPage).not.toContain('.from("user_onboarding").upsert');
    expect(onboardingPage).toContain("callSaveOnboarding");
    expect(onboardingPage).toContain("loadError");
    expect(onboardingPage).toContain("syncPreferredAddressFromMetadata");
  });

  it("auth entry uses the tested destination rules", () => {
    expect(authPage).toContain("resolvePostAuthDestination");
    expect(authPage).toContain("authConfirmationUrl");
    expect(authPage).not.toContain("/cv-builder");
  });
});
