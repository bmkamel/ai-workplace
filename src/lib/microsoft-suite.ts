/** Deterministic grader for Microsoft-suite practical tasks. Same code runs
 * in the panel (instant feedback) and on the server (evidence re-scoring),
 * so a client score is never trusted. */
import type { Bilingual, MicrosoftTask } from "@/data/microsoft-suite";

export type MicrosoftSubmission = { text: string; fileName?: string };
export type MicrosoftGrade = {
  score: number; passed: boolean;
  checks: { id: string; label: Bilingual; passed: boolean; weight: number }[];
  feedback: Bilingual[];
};
export const MICROSOFT_PASS = 70;

const norm = (s: string) => s.toLowerCase().replace(/[ً-ٰٟ]/g, "");
export function countHeadings(text: string): number {
  return text.split(/\n/).filter((l) => /^\s*(#|slide\s*\d|شريحة|\d+[.)]\s|[^:\n]{2,40}:\s*$|[^,\n]{2,40},)/i.test(l.trim()) && l.trim().length > 1).length;
}
export function gradeMicrosoftTask(task: MicrosoftTask, sub: MicrosoftSubmission): MicrosoftGrade {
  const text = (sub.text ?? "").slice(0, 20000);
  const hay = norm(text);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const checks = task.checks.map((c) => {
    let passed = false;
    if (c.kind === "keywords") passed = (c.terms ?? []).some((t) => hay.includes(norm(t)));
    else if (c.kind === "minWords") passed = words >= (c.min ?? 60);
    else if (c.kind === "number") passed = /\d/.test(text);
    else if (c.kind === "headings") passed = countHeadings(text) >= (c.min ?? 3);
    else if (c.kind === "file") passed = !sub.fileName || sub.fileName.toLowerCase().endsWith(`.${task.fileExt}`) || /\.(txt|md|csv)$/i.test(sub.fileName);
    return { id: c.id, label: c.label, passed, weight: c.weight };
  });
  const total = checks.reduce((s, c) => s + c.weight, 0) || 1;
  const score = Math.round((checks.filter((c) => c.passed).reduce((s, c) => s + c.weight, 0) / total) * 100);
  const missed = checks.filter((c) => !c.passed);
  const feedback: Bilingual[] = missed.length
    ? missed.map((c) => ({ ar: `ناقص: ${c.label.ar} — أضفه ثم أعد التسليم.`, en: `Missing: ${c.label.en} — add it and resubmit.` }))
    : [{ ar: "مخرج مكتمل وفق معايير المهمة. سيتابعه مديرك في اجتماع الفريق.", en: "Deliverable complete against the task rubric. Your manager will follow up in the team meeting." }];
  return { score, passed: score >= MICROSOFT_PASS, checks, feedback };
}
export function suiteProgress(passedIds: string[]) {
  const apps = ["excel","word","outlook","powerpoint","teams","onedrive","sharepoint","powerbi"] as const;
  return apps.map((app) => ({ app, passed: passedIds.filter((id) => id.startsWith(app === "powerbi" ? "powerbi-" : `${app}-`)).length, total: 3 }));
}
