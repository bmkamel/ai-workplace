/**
 * Experience certificate / competency transcript builder (pure).
 * Honest wording: documented simulated experience with tested competencies,
 * verifiable on the platform — not external accreditation, no job guarantee.
 */
import type { PracticeEvidenceSummary } from "@/lib/practice-evidence";
import { practiceCompetencyRows } from "@/lib/practice-evidence";
import type { TrackEvidenceRow } from "@/lib/career-tracks";

export type TranscriptSummary = {
  completed_tasks: number; journal_entries: number; invoices: number;
  emails: number; meetings: number; reviews: number; certificates: number;
  work_hours: string | number;
};
export type CompetencyRow = {
  current_level: number;
  accuracy_score?: number | null;
  evidence_count?: number | null;
  last_updated?: string | null;
  competencies: { name_en?: string; name_ar?: string; category?: string } | null;
};
export type CertificateRow = {
  id: string; title_en: string; title_ar?: string; reference_no: string;
  issued_at?: string | null;
};

export function competencyBand(level: number): "foundation" | "practising" | "advanced" {
  if (level >= 4) return "advanced";
  if (level >= 2) return "practising";
  return "foundation";
}

export function buildExperienceCertificate(input: {
  summary: TranscriptSummary;
  competencies: CompetencyRow[];
  certificates: CertificateRow[];
  progression: { level_code: string; promoted_at: string }[];
  practiceEvidence?: PracticeEvidenceSummary | null;
  trackEvidence?: TrackEvidenceRow[];
}) {
  const tested = input.competencies
    .filter((c) => c.current_level > 0)
    .map((c) => ({
      name_en: c.competencies?.name_en ?? "—",
      name_ar: c.competencies?.name_ar ?? c.competencies?.name_en ?? "—",
      category: c.competencies?.category ?? "",
      level: Math.min(5, Math.max(0, c.current_level)),
      band: competencyBand(c.current_level),
      accuracyScore: c.accuracy_score ?? null,
      evidenceCount: c.evidence_count ?? null,
      lastUpdated: c.last_updated ?? null,
    }))
    .sort((a, b) => b.level - a.level);
  const workHours = Number(input.summary.work_hours) || 0;
  return {
    headline: {
      ar: "شهادة خبرة افتراضية موثقة — BMK Career Simulation",
      en: "Documented Virtual Experience Certificate — BMK Career Simulation",
    },
    honesty: {
      ar: "خبرة محاكاة موثقة داخل منصة BMK بكفاءات مختبرة، قابلة للتحقق برقم الشهادة. ليست اعتماداً خارجياً ولا تضمن توظيفاً.",
      en: "Documented simulation experience inside BMK with tested competencies, verifiable by certificate reference. Not external accreditation and no employment guarantee.",
    },
    evidence: {
      completedTasks: input.summary.completed_tasks,
      journalEntries: input.summary.journal_entries,
      invoices: input.summary.invoices,
      emails: input.summary.emails,
      meetings: input.summary.meetings,
      reviews: input.summary.reviews,
      workHours,
      promotions: input.progression.length,
      practiceAttempts: input.practiceEvidence?.totalAttempts ?? 0,
      practiceItemsPassed: input.practiceEvidence?.itemsPassed ?? 0,
      practiceItemsAttempted: input.practiceEvidence?.itemsAttempted ?? 0,
      currentLevel: input.progression.at(-1)?.level_code ?? "graduate",
      trackMockAttempts: (input.trackEvidence ?? []).reduce((n, t) => n + t.mockAttempts, 0),
      trackReadinessGatesPassed: (input.trackEvidence ?? []).filter((t) => t.readinessGatePassed).length,
    },
    testedCompetencies: tested,
    // Legacy competency scores have no writer; passed non-self-reported
    // practice competencies are tested evidence and count honestly.
    testedCompetencyCount:
      tested.length +
      (input.practiceEvidence
        ? practiceCompetencyRows(input.practiceEvidence).filter(
            (r) => r.itemsPassed > 0 && !r.selfReported,
          ).length
        : 0),
    practiceCompetencies: input.practiceEvidence
      ? practiceCompetencyRows(input.practiceEvidence)
      : [],
    practiceEvidence: input.practiceEvidence
      ? {
          byKind: input.practiceEvidence.byKind,
          items: input.practiceEvidence.items,
        }
      : { byKind: [], items: [] },
    trackEvidence: input.trackEvidence ?? [],
    certificates: input.certificates.map((c) => ({
      title_en: c.title_en,
      title_ar: c.title_ar ?? c.title_en,
      reference_no: c.reference_no,
      issued_at: c.issued_at ?? null,
      verifyPath: `/verify/${c.reference_no}`,
    })),
    readyForEmployerReview:
      (tested.length > 0 ||
        (input.practiceEvidence
          ? practiceCompetencyRows(input.practiceEvidence).some((r) => r.itemsPassed > 0 && !r.selfReported)
          : false)) &&
      input.summary.completed_tasks >= 3,
  };
}
