// Institutional portals engine (IR-01 ECS-S10-01..11).
//
// Pure, stated rules only. A portal for a university, a company or a
// government body sees only its own institution's members and records:
// foreign members and records are excluded and named, never silently
// merged. Each portal type requires its accountable role (academic
// supervisor, HR manager, auditor) before it can be called ready, and
// licensed seats are a hard cap, not a suggestion.
//
// Cohort management admits in order up to capacity and waitlists the rest;
// duplicate learner ids are refused and named. Programme customisation is
// ready only when every mandatory module is selected, every prerequisite of
// a selected module is itself selected, and the hour budget is respected.
// The dashboard weights mastery and completion by learners, never by
// cohort count. Impact reporting counts only verified employment: an
// unverified job claim is reported separately and never inflates the rate.
// A partnership is active only with a signed agreement, data-sharing
// consent and an unexpired term; each failing reason is named.
//
// Training simulation only: no real institution, learner record, agreement
// or employment outcome is claimed, and no subscription or institutional
// sale is enabled by this engine.

const round2 = (n: number) => Math.round(n * 100) / 100;

export type InstitutionType = "university" | "company" | "government";

const REQUIRED_ROLE: Record<InstitutionType, string> = {
  university: "academic-supervisor",
  company: "hr-manager",
  government: "auditor",
};

export interface PortalMember {
  id: string;
  institutionId: string;
  role: string;
}

export interface PortalRecord {
  id: string;
  institutionId: string;
}

export function assessInstitutionPortal(input: {
  institutionId: string;
  type: InstitutionType;
  licensedSeats: number;
  members: PortalMember[];
  records: PortalRecord[];
}) {
  const visible = input.members.filter((m) => m.institutionId === input.institutionId);
  const foreignMemberIds = input.members
    .filter((m) => m.institutionId !== input.institutionId)
    .map((m) => m.id);
  const visibleRecordCount = input.records.filter(
    (r) => r.institutionId === input.institutionId,
  ).length;
  const foreignRecordCount = input.records.length - visibleRecordCount;
  const requiredRole = REQUIRED_ROLE[input.type];
  const requiredRolePresent = visible.some((m) => m.role === requiredRole);
  const overSeatCount = Math.max(0, visible.length - input.licensedSeats);
  return {
    type: input.type,
    visibleMemberIds: visible.map((m) => m.id),
    foreignMemberIds,
    visibleRecordCount,
    foreignRecordCount,
    requiredRole,
    requiredRolePresent,
    seatUtilisationPct:
      input.licensedSeats > 0 ? round2((visible.length / input.licensedSeats) * 100) : null,
    overSeatCount,
    portalReady: requiredRolePresent && overSeatCount === 0 && input.licensedSeats > 0,
  };
}

export interface CohortLearner {
  id: string;
  masteryPct: number;
  attendancePct: number;
  active: boolean;
}

export function manageCohort(input: { capacity: number; learners: CohortLearner[] }) {
  const seen = new Set<string>();
  const duplicateIds: string[] = [];
  const unique: CohortLearner[] = [];
  for (const learner of input.learners) {
    if (seen.has(learner.id)) {
      duplicateIds.push(learner.id);
    } else {
      seen.add(learner.id);
      unique.push(learner);
    }
  }
  const admitted = unique.slice(0, Math.max(0, input.capacity));
  const waitlistIds = unique.slice(Math.max(0, input.capacity)).map((l) => l.id);
  const active = admitted.filter((l) => l.active);
  return {
    admittedIds: admitted.map((l) => l.id),
    waitlistIds,
    duplicateIds,
    inactiveIds: admitted.filter((l) => !l.active).map((l) => l.id),
    activeCount: active.length,
    avgMasteryActivePct:
      active.length > 0
        ? round2(active.reduce((sum, l) => sum + l.masteryPct, 0) / active.length)
        : null,
    atRiskIds: active
      .filter((l) => l.masteryPct < 50 || l.attendancePct < 70)
      .map((l) => l.id),
    completionReadyIds: active
      .filter((l) => l.masteryPct >= 70 && l.attendancePct >= 80)
      .map((l) => l.id),
  };
}

export interface ProgrammeModule {
  id: string;
  hours: number;
  mandatory: boolean;
  selected: boolean;
  prerequisiteIds: string[];
}

export function customiseProgramme(input: {
  hourBudget: number;
  modules: ProgrammeModule[];
}) {
  const selected = input.modules.filter((m) => m.selected);
  const selectedIds = new Set(selected.map((m) => m.id));
  const totalSelectedHours = selected.reduce((sum, m) => sum + m.hours, 0);
  const missingMandatoryIds = input.modules
    .filter((m) => m.mandatory && !m.selected)
    .map((m) => m.id);
  const missingPrerequisiteIds = [
    ...new Set(
      selected.flatMap((m) => m.prerequisiteIds.filter((p) => !selectedIds.has(p))),
    ),
  ];
  const overBudgetHours = Math.max(0, totalSelectedHours - input.hourBudget);
  return {
    selectedIds: selected.map((m) => m.id),
    totalSelectedHours,
    missingMandatoryIds,
    missingPrerequisiteIds,
    overBudgetHours,
    ready:
      selected.length > 0 &&
      missingMandatoryIds.length === 0 &&
      missingPrerequisiteIds.length === 0 &&
      overBudgetHours === 0,
  };
}

export interface CohortAggregate {
  id: string;
  learners: number;
  avgMasteryPct: number;
  completionPct: number;
  atRiskLearners: number;
}

export function institutionDashboard(cohorts: CohortAggregate[]) {
  const totalLearners = cohorts.reduce((sum, c) => sum + c.learners, 0);
  const weighted = (pick: (c: CohortAggregate) => number) =>
    totalLearners > 0
      ? round2(cohorts.reduce((sum, c) => sum + pick(c) * c.learners, 0) / totalLearners)
      : null;
  const weakest = cohorts.reduce<CohortAggregate | null>(
    (worst, c) => (worst === null || c.avgMasteryPct < worst.avgMasteryPct ? c : worst),
    null,
  );
  const atRiskLearners = cohorts.reduce((sum, c) => sum + c.atRiskLearners, 0);
  return {
    totalLearners,
    weightedMasteryPct: weighted((c) => c.avgMasteryPct),
    weightedCompletionPct: weighted((c) => c.completionPct),
    atRiskLearners,
    atRiskSharePct:
      totalLearners > 0 ? round2((atRiskLearners / totalLearners) * 100) : null,
    weakestCohortId: weakest?.id ?? null,
  };
}

export function impactReport(input: {
  enrolled: number;
  graduates: number;
  employedVerified: number;
  employedUnverified: number;
  masteryBeforePct: number;
  masteryAfterPct: number;
  totalCostCents: number;
}) {
  const rate = (num: number, den: number) => (den > 0 ? round2((num / den) * 100) : null);
  return {
    graduationRatePct: rate(input.graduates, input.enrolled),
    verifiedEmploymentRatePct: rate(input.employedVerified, input.graduates),
    unverifiedEmploymentExcluded: input.employedUnverified,
    masteryGainPoints: round2(input.masteryAfterPct - input.masteryBeforePct),
    costPerGraduateCents:
      input.graduates > 0 ? Math.round(input.totalCostCents / input.graduates) : null,
    costPerVerifiedEmployedCents:
      input.employedVerified > 0
        ? Math.round(input.totalCostCents / input.employedVerified)
        : null,
  };
}

export interface Partnership {
  id: string;
  agreementSigned: boolean;
  expiresOn: string;
  dataSharingConsent: boolean;
  seatsCommitted: number;
  seatsUsed: number;
}

export function assessPartnerships(input: { asOf: string; partners: Partnership[] }) {
  const reasonsByPartner: Record<string, string[]> = {};
  const active: Partnership[] = [];
  for (const partner of input.partners) {
    const reasons: string[] = [];
    if (!partner.agreementSigned) reasons.push("unsigned");
    if (!partner.dataSharingConsent) reasons.push("no-consent");
    if (partner.expiresOn < input.asOf) reasons.push("expired");
    reasonsByPartner[partner.id] = reasons;
    if (reasons.length === 0) active.push(partner);
  }
  const seatsCommitted = active.reduce((sum, p) => sum + p.seatsCommitted, 0);
  const seatsUsed = active.reduce((sum, p) => sum + p.seatsUsed, 0);
  return {
    activePartnerIds: active.map((p) => p.id),
    inactiveReasonsByPartner: reasonsByPartner,
    activeSeatsCommitted: seatsCommitted,
    activeSeatsUsed: seatsUsed,
    seatUtilisationPct:
      seatsCommitted > 0 ? round2((seatsUsed / seatsCommitted) * 100) : null,
    overUsedPartnerIds: active.filter((p) => p.seatsUsed > p.seatsCommitted).map((p) => p.id),
  };
}

// --- S10-09 isolated live demo, S10-10 youth programme, S10-11 pitch pack ---

export interface DemoRecord { id: string; origin: "seed" | "real" }
export interface DemoWrite { id: string; target: "demo" | "production" }

export function assessDemoSandbox(input: {
  asOf: string;
  expiresOn: string;
  labelledAsDemo: boolean;
  seedRecordCount: number;
  records: DemoRecord[];
  attemptedWrites: DemoWrite[];
  externalSends: number;
  recordCountAfterReset: number;
}) {
  const realRecordIds = input.records.filter((r) => r.origin === "real").map((r) => r.id);
  const productionWriteIds = input.attemptedWrites
    .filter((w) => w.target === "production").map((w) => w.id);
  const expired = input.expiresOn < input.asOf;
  const blockers: string[] = [];
  if (!input.labelledAsDemo) blockers.push("unlabelled");
  if (expired) blockers.push("expired");
  if (realRecordIds.length > 0) blockers.push("real-records");
  if (productionWriteIds.length > 0) blockers.push("production-writes");
  if (input.externalSends > 0) blockers.push("external-sends");
  return {
    realRecordIds,
    productionWriteIds,
    expired,
    blockers,
    resetVerified: input.recordCountAfterReset === input.seedRecordCount,
    demoReady: blockers.length === 0 && input.recordCountAfterReset === input.seedRecordCount,
  };
}

export interface YouthParticipant {
  id: string;
  isGraduateOrYouth: boolean;
  completedStageIds: string[];
  assessmentPassed: boolean;
  verifiedEmployment: boolean;
}

export function assessYouthProgramme(input: {
  capacity: number;
  stages: { id: string; mandatory: boolean }[];
  participants: YouthParticipant[];
}) {
  const mandatoryIds = input.stages.filter((s) => s.mandatory).map((s) => s.id);
  const ineligibleIds = input.participants.filter((p) => !p.isGraduateOrYouth).map((p) => p.id);
  const eligible = input.participants.filter((p) => p.isGraduateOrYouth);
  const admitted = eligible.slice(0, Math.max(0, input.capacity));
  const waitlistIds = eligible.slice(Math.max(0, input.capacity)).map((p) => p.id);
  const qualified = admitted.filter(
    (p) => p.assessmentPassed && mandatoryIds.every((id) => p.completedStageIds.includes(id)),
  );
  const verifiedEmployed = qualified.filter((p) => p.verifiedEmployment).length;
  return {
    admittedIds: admitted.map((p) => p.id),
    waitlistIds,
    ineligibleIds,
    qualifiedIds: qualified.map((p) => p.id),
    qualificationRatePct: admitted.length > 0 ? round2((qualified.length / admitted.length) * 100) : null,
    verifiedEmploymentRatePct:
      qualified.length > 0 ? round2((verifiedEmployed / qualified.length) * 100) : null,
  };
}

export const PITCH_PACK_SECTIONS = [
  "problem", "solution", "evidence", "impact", "legal-ip", "roadmap", "live-demo",
] as const;

export function assessOfficialPitchPack(input: {
  asOf: string;
  maxSectionAgeDays: number;
  sections: { id: string; updatedOn: string; hasSource: boolean }[];
  claims: { id: string; hasEvidence: boolean }[];
  subscriptionsStateDeclared: boolean;
}) {
  const present = new Map(input.sections.map((s) => [s.id, s]));
  const missingSectionIds = PITCH_PACK_SECTIONS.filter((id) => !present.has(id));
  const unsourcedSectionIds = input.sections.filter((s) => !s.hasSource).map((s) => s.id);
  const dayMs = 86_400_000;
  const staleSectionIds = input.sections
    .filter((s) => (Date.parse(input.asOf) - Date.parse(s.updatedOn)) / dayMs > input.maxSectionAgeDays)
    .map((s) => s.id);
  const unsupportedClaimIds = input.claims.filter((c) => !c.hasEvidence).map((c) => c.id);
  const completenessPct = round2(
    ((PITCH_PACK_SECTIONS.length - missingSectionIds.length) / PITCH_PACK_SECTIONS.length) * 100,
  );
  return {
    missingSectionIds,
    unsourcedSectionIds,
    staleSectionIds,
    unsupportedClaimIds,
    completenessPct,
    packReady:
      missingSectionIds.length === 0 && unsourcedSectionIds.length === 0 &&
      staleSectionIds.length === 0 && unsupportedClaimIds.length === 0 &&
      input.subscriptionsStateDeclared,
  };
}
