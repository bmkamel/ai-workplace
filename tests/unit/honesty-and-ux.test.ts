import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { LIBRARY } from "../../src/data/library";
import { academies, LEARNING_STANDARDS_COUNT } from "../../src/data/academies";
import { certificateHolderName, CERTIFICATE_NAME_FALLBACK, publicCertificateSummary } from "../../src/lib/certificate-name";
import { contactNotifyConfig, contactReceivedMessage } from "../../src/lib/contact-notify";
import { checkPassword, describeAuthError } from "../../src/lib/signup-rules";
import { journeyStageIndex, LEARNER_STEP_DESTINATION, nextLearnerStep } from "../../src/lib/learning-rules";
import { CAREER_TOOL_MODULES, moduleMatches } from "../../src/lib/module-search";
import { analyticsConfigured, buildEvent, canTrack, pageviewPath, parseConsent, stripPii } from "../../src/lib/analytics-consent";
import { resolveLines } from "../../src/lib/coa-templates";

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

describe("content honesty", () => {
  it("IFRS 16 year-1 entry: Dr interest 24,868 / Dr lease liability 75,132 / Cr cash 100,000", () => {
    const text = JSON.stringify(LIBRARY);
    expect(text).not.toContain("124,868");
    expect(text).toContain('["Lease liability (principal portion of the payment)","75,132","—"]');
    expect(text).toContain('["Cash (annual payment)","—","100,000"]');
    expect(text).toContain('["Interest expense","24,868","—"]');
    expect(24868 + 75132).toBe(100000);
  });
  it("academies hold 79 learning entries, never marketed as 97", () => {
    expect(LEARNING_STANDARDS_COUNT).toBe(79);
    expect(JSON.stringify(academies)).not.toMatch(/\b97\b[^"]{0,20}(standards|معيار)/);
  });
  it("pricing wording has no unlimited-AI or NFT claims while legacy keys remain", () => {
    const src = read("src/routes/pricing.tsx");
    expect(src).toContain("unlimited_ai:");
    expect(src).toContain("nft_certificates:");
    expect(src).not.toMatch(/Unlimited AI|بدون حدود|NFT certificates|شهادات NFT/);
  });
  it("jobs page never mentions RapidAPI or API keys to learners", () => {
    for (const p of ["src/components/jobs/ExternalJobsFeed.tsx", "src/routes/jobs.index.tsx"]) {
      expect(read(p)).not.toMatch(/rapidapi|api key|مفتاح/i);
    }
  });
  it("journal templates show a neutral account name for unknown codes", () => {
    const [line] = resolveLines([{ account_code: "9999", side: "debit", amount: 10, memo_en: "Lease interest" }], []);
    expect(line?.account_name_en).toBe("Lease interest");
    const [bare] = resolveLines([{ account_code: "9999", side: "debit", amount: 10 }], []);
    expect(`${bare?.account_name_en} ${bare?.account_name_ar}`).not.toMatch(/not in|غير موجود/);
  });
});

describe("certificates", () => {
  it("never uses an email as the holder name", () => {
    expect(certificateHolderName("Sara Ali")).toBe("Sara Ali");
    expect(certificateHolderName("sara@example.com")).toBe(CERTIFICATE_NAME_FALLBACK);
    expect(certificateHolderName(null)).toBe("BMK Learner");
    expect(certificateHolderName("  ")).toBe("BMK Learner");
  });
  it("public summary states simulated experience and no accreditation", () => {
    const s = publicCertificateSummary("workspace");
    expect(s.en).toMatch(/simulated/);
    expect(s.en).toMatch(/not external professional accreditation/);
    expect(s.ar).toMatch(/محاكاة/);
  });
});

describe("contact notification hook", () => {
  const full = { CONTACT_NOTIFY_EMAIL: "info@careersimulation.org", RESEND_API_KEY: "k", LOVABLE_API_KEY: "l", RESEND_FROM_EMAIL: "BMK <notify@careersimulation.org>" };
  it("is a no-op unless the sending variables are set; recipient defaults to info@careersimulation.org", () => {
    expect(contactNotifyConfig({})).toBeNull();
    for (const k of ["RESEND_API_KEY", "LOVABLE_API_KEY", "RESEND_FROM_EMAIL"]) expect(contactNotifyConfig({ ...full, [k]: "" })).toBeNull();
    expect(contactNotifyConfig({ ...full, CONTACT_NOTIFY_EMAIL: "" })?.to).toBe("info@careersimulation.org");
    expect(contactNotifyConfig({ ...full, CONTACT_NOTIFY_EMAIL: "owner@example.org" })?.to).toBe("owner@example.org");
    expect(contactNotifyConfig(full)?.to).toBe("info@careersimulation.org");
  });
  it("tells the visitor the message was received, never that an email was sent", () => {
    expect(contactReceivedMessage(false)).toMatch(/received/);
    expect(`${contactReceivedMessage(false)} ${contactReceivedMessage(true)}`).not.toMatch(/email|sent|أُرسل|بريد/i);
  });
});

describe("sign-up rules", () => {
  it("requires 8+ characters with a letter and a number", () => {
    expect(checkPassword("abc12").ok).toBe(false);
    expect(checkPassword("abcdefgh").ok).toBe(false);
    expect(checkPassword("12345678").ok).toBe(false);
    expect(checkPassword("abcd1234").ok).toBe(true);
    expect(checkPassword("كلمةسر12").ok).toBe(true);
  });
  it("explains a rate limit instead of leaving it as the only feedback", () => {
    const f = describeAuthError({ message: "email rate limit exceeded", status: 429 });
    expect(f.kind).toBe("rate_limit");
    expect(f.en).toMatch(/check your inbox/);
    expect(describeAuthError({ message: "User already registered" }).kind).toBe("exists");
  });
  it("every Start-free link opens create-account mode", () => {
    expect(read("src/components/site/SiteHeader.tsx")).toMatch(/to="\/auth"\s+search=\{\{ mode: "signup" \}\}[\s\S]{0,300}Start free/);
  });
});

describe("journey", () => {
  it("the assessment step goes to /assessment", () => {
    expect(nextLearnerStep({ onboarded: true, assessed: false, hasPlan: false, hasTask: false, tasksDone: 0, lessonsPassed: 0 })).toBe("assessment");
    expect(LEARNER_STEP_DESTINATION.assessment).toBe("/assessment");
  });
  it("maps each step to its journey stage", () => {
    expect(["onboarding", "assessment", "plan", "task", "practice", "portfolio"].map((s) => journeyStageIndex(s as never))).toEqual([0, 1, 2, 3, 3, 4]);
  });
  it("quest links point to pages that exist and never loop back to the dashboard for work tasks", () => {
    const routes = new Set([...read("src/routeTree.gen.ts").matchAll(/fullPath: '([^']+)'/g)].flatMap((m) => [m[1], m[1]!.replace(/\/$/, "")]));
    for (const p of ["src/data/journey-quests.ts", "src/components/QuestMascot.tsx"]) {
      for (const m of read(p).matchAll(/to: "(\/[^"]*)"/g)) expect(routes.has(m[1]!), `${p} → ${m[1]}`).toBe(true);
    }
    expect(read("src/data/journey-quests.ts")).not.toMatch(/open_workspace[^\n]*to: "\/dashboard"/);
  });
  it("module search surfaces CV builder, email training, Excel tasks and the competency transcript", () => {
    const find = (q: string) => CAREER_TOOL_MODULES.filter((m) => moduleMatches(m, q)).map((m) => m.to);
    expect(find("cv")).toContain("/cv-builder");
    expect(find("سيرة")).toContain("/cv-builder");
    expect(find("email")).toContain("/office-skills");
    expect(find("بريد")).toContain("/office-skills");
    expect(find("excel")).toContain("/office-skills");
    expect(find("إكسل")).toContain("/office-skills");
    expect(find("transcript")).toContain("/transcript");
    expect(find("كفاءات")).toContain("/transcript");
  });
});

describe("analytics consent", () => {
  const on = { enabled: "true", key: "k", host: "https://a.example" };
  it("stays off without flag, key and explicit consent", () => {
    expect(analyticsConfigured({ enabled: "false", key: "k" })).toBe(false);
    expect(analyticsConfigured({ enabled: "true" })).toBe(false);
    expect(canTrack(on, null)).toBe(false);
    expect(canTrack(on, "denied")).toBe(false);
    expect(canTrack(on, "granted")).toBe(true);
    expect(buildEvent(on, "denied", "x")).toBeNull();
    expect(buildEvent({ enabled: "true" }, "granted", "x")).toBeNull();
    expect(parseConsent("yes")).toBeNull();
  });
  it("strips personal data and keeps page views path-only", () => {
    expect(stripPii({ email: "a@b.c", full_name: "A", user_id: "1", plan: "free", note: "me@x.y", n: 2 })).toEqual({ plan: "free", n: 2 });
    expect(pageviewPath("https://careersimulation.org/verify/BMK-1?print=1&email=a@b.c#x")).toBe("/verify/BMK-1");
    expect(buildEvent(on, "granted", "$pageview", { path: "/jobs", email: "a@b.c" })).toEqual({ event: "$pageview", properties: { path: "/jobs" } });
  });
});
