import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");
describe("panel 00:27 workspace AI steering", () => {
  it("workspace task evaluation delimits brief and submission", () => {
    const w = read("src/lib/workspace.functions.ts");
    expect(w).toContain('untrustedBlock("employee_submission"');
    expect(w).toContain('untrustedBlock("task_brief"');
    expect(w).not.toContain("${data.submission}");
    expect(w).toContain("UNTRUSTED_DATA_RULE");
  });
  it("daily/manager-call fields are flattened labels", () => {
    expect(read("src/lib/workspace-daily.server.ts")).toContain("promptField(opts.jobTitle");
    expect(read("src/lib/manager-call.functions.ts")).toContain('untrustedBlock("call_transcript"');
    expect(read("src/lib/manager-call.functions.ts")).toContain("promptField(sess?.job_title");
  });
  it("cv/onboarding/kb delimit learner text", () => {
    expect(read("src/lib/cv-ai.functions.ts")).toContain('untrustedBlock("cv_context"');
    expect(read("src/lib/cv-ai.functions.ts")).not.toContain('"""${data.context}"""');
    expect(read("src/lib/onboarding.functions.ts")).toContain('untrustedBlock("cv_text"');
    expect(read("src/lib/kb.functions.ts")).toContain('untrustedBlock("sources"');
  });
});
