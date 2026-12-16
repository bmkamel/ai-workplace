/**
 * Experience certificate with competency transcript. A pure builder: it only
 * arranges what the learner has actually done on the platform and never
 * invents evidence.
 */
import type { Bi } from "@/data/country-packs";
import { certificateHolderName } from "@/lib/certificate-name";

export type CompetencyInput = { name_en?: string | null; name_ar?: string | null; category?: string | null; level: number; evidence?: number | null };
export type ExperienceInput = {
  fullName: string | null | undefined;
  competencies: CompetencyInput[];
  evidence: {
    tasks?: number | null; journalEntries?: number | null; invoices?: number | null;
    meetings?: number | null; hours?: number | string | null; promotions?: number | null;
  };
  certificates: { reference_no: string; title_en?: string | null; title_ar?: string | null }[];
};

export type RankedCompetency = { rank: number; name: Bi; category: string | null; level: number; levelLabel: Bi; evidence: number };
export type EvidenceLine = { key: string; label: Bi; value: number };
export type VerificationLink = { reference: string; title: Bi; path: string };
export type ExperienceCertificate = {
  holder: string;
  competencies: RankedCompetency[];
  evidence: EvidenceLine[];
  verification: VerificationLink[];
  hasEvidence: boolean;
  statement: Bi;
  disclaimer: Bi;
};

const LEVELS: Bi[] = [
  { ar: "غير مُقيَّم", en: "Not assessed" },
  { ar: "مبتدئ", en: "Beginner" },
  { ar: "أساسي", en: "Basic" },
  { ar: "متوسط", en: "Intermediate" },
  { ar: "متقدم", en: "Advanced" },
  { ar: "خبير", en: "Expert" },
];
export function competencyLevelLabel(level: number): Bi {
  const i = Math.max(0, Math.min(5, Math.round(Number.isFinite(level) ? level : 0)));
  return LEVELS[i] ?? { ar: "غير مُقيَّم", en: "Not assessed" };
}

const EVIDENCE_LABELS: [keyof ExperienceInput["evidence"], Bi][] = [
  ["tasks", { ar: "مهام عمل منجزة", en: "Work tasks completed" }],
  ["journalEntries", { ar: "قيود يومية مسجّلة", en: "Journal entries recorded" }],
  ["invoices", { ar: "فواتير صادرة", en: "Invoices issued" }],
  ["meetings", { ar: "اجتماعات محاكاة", en: "Simulated meetings" }],
  ["hours", { ar: "ساعات عمل محاكاة (تقديرية)", en: "Simulated work hours (estimated)" }],
  ["promotions", { ar: "ترقيات داخل المحاكاة", en: "Promotions in the simulation" }],
];

export const EXPERIENCE_DISCLAIMER: Bi = {
  ar: "خبرة محاكاة موثّقة على منصة BMK. ليست اعتمادًا مهنيًا خارجيًا ولا شهادة من جهة مانحة، ولا تضمن الحصول على وظيفة.",
  en: "Documented simulated experience on the BMK platform. It is not external professional accreditation or a qualification from an awarding body, and it does not guarantee a job.",
};

export function buildExperienceCertificate(input: ExperienceInput): ExperienceCertificate {
  const competencies = input.competencies
    .filter((c) => Number(c.level) > 0 && (c.name_en || c.name_ar))
    .map((c) => ({ c, level: Math.max(1, Math.min(5, Math.round(Number(c.level)))), evidence: Math.max(0, Number(c.evidence ?? 0) || 0) }))
    .sort((a, b) => b.level - a.level || b.evidence - a.evidence || String(a.c.name_en ?? a.c.name_ar).localeCompare(String(b.c.name_en ?? b.c.name_ar)))
    .map(({ c, level, evidence }, i) => ({
      rank: i + 1,
      name: { ar: (c.name_ar || c.name_en || "").trim(), en: (c.name_en || c.name_ar || "").trim() },
      category: c.category ?? null,
      level,
      levelLabel: competencyLevelLabel(level),
      evidence,
    }));

  const evidence: EvidenceLine[] = [];
  for (const [key, label] of EVIDENCE_LABELS) {
    const value = Number(input.evidence[key] ?? 0);
    if (Number.isFinite(value) && value > 0) evidence.push({ key, label, value });
  }

  const seen = new Set<string>();
  const verification: VerificationLink[] = [];
  for (const c of input.certificates) {
    const ref = (c.reference_no ?? "").trim();
    if (!ref || seen.has(ref)) continue;
    seen.add(ref);
    verification.push({
      reference: ref,
      title: { ar: (c.title_ar || c.title_en || ref).trim(), en: (c.title_en || c.title_ar || ref).trim() },
      path: `/verify/${encodeURIComponent(ref)}`,
    });
  }

  const hasEvidence = competencies.length > 0 || evidence.length > 0 || verification.length > 0;
  const holder = certificateHolderName(input.fullName);
  return {
    holder, competencies, evidence, verification, hasEvidence,
    statement: hasEvidence
      ? { ar: `يوثّق هذا السجل ما أنجزه ${holder} داخل محاكاة BMK: ${competencies.length} من الكفاءات المختبَرة و${evidence.length} من بنود أدلة العمل.`, en: `This record documents what ${holder} completed inside the BMK simulation: ${competencies.length} tested competenc${competencies.length === 1 ? "y" : "ies"} and ${evidence.length} line(s) of work evidence.` }
      : { ar: "لا توجد أدلة مسجّلة بعد. أنجز مهمة عمل أو تقييمًا ليبدأ سجلك.", en: "No evidence is recorded yet. Complete a work task or an assessment to start your record." },
    disclaimer: EXPERIENCE_DISCLAIMER,
  };
}
