import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { assessAiSystem, assessPlatform, assessSecurity, gradeStandardsCase } from "@/lib/mega-batch-1";
import { assessCommandCenter, assessGrowth, assessPersonalAssistant, simulateDigitalTwin } from "@/lib/mega-batch-2";
import { useLang } from "@/i18n/LanguageProvider";
import { straightLine, decliningBalance, vat, loanPayment } from "@/lib/calculators";
import { budgetVariance, computePayroll } from "@/lib/payroll-budget";
import { closePeriod } from "@/lib/period-close";
import { assessBoardMeeting, assessBusinessPlan, assessFeasibility, assessFinancialLeadership, forecastLiquidity, modelExpansion, simulateExecutiveDecision, startupProgress, volumeScenarios } from "@/lib/entrepreneurship";
import { exportToCSV } from "@/lib/export-csv";
import { assessApprovalChain, assessPromotionReadiness, assessTeamSimulation, simulateDecisionImpact } from "@/lib/virtual-workplace";
import { assessCounterparties, assessOrgStructure, executiveBrief, foundVirtualCompany, simulateCrisis } from "@/lib/virtual-company";
import { assessArchive, assessAttachmentPackage, assessCalendar, assessProjectPlan } from "@/lib/office-operations";
import { analyseCv, assessCareerPath, assessInterview, assessPerformance } from "@/lib/career-outcomes";
import { assessContentUnit, diagnoseLearner, planRetraining, runAdaptiveSession } from "@/lib/learning-engine";
import { assessExperiencePassport, assessIndependence, placeInVirtualCompany, recommendCareerActions, searchTalent } from "@/lib/career-placement";
import { assessAcademyCatalogue, assessInCompanyTraining, assessMultimodalLesson, gradeAcademyUnit } from "@/lib/academy-curriculum";
import { assessDemoSandbox, assessInstitutionPortal, assessOfficialPitchPack, assessPartnerships, assessYouthProgramme, customiseProgramme, impactReport, institutionDashboard, manageCohort } from "@/lib/institutional-portals";

const T = "حاسبات محاسبية مجانية: الإهلاك والضريبة والقروض | BMK";
const D = "أدوات محاسبية مجانية بالعربية والإنجليزية: جدول إهلاك القسط الثابت والمتناقص، حاسبة ضريبة القيمة المضافة، وحاسبة قسط القرض — بدون تسجيل.";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: T },
      { name: "description", content: D },
      { property: "og:title", content: T },
      { property: "og:description", content: D },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://careersimulation.org/tools" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/tools" }],
  }),
  component: ToolsPage,
});

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

function Num({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block text-sm text-cream/70">
      {label}
      <input
        type="number"
        className="mt-1 w-full rounded-md border border-gold/20 bg-background px-3 py-2 text-cream"
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </label>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gold/20 bg-card/40 p-5">
      <h2 className="font-display text-xl text-cream mb-4">{title}</h2>
      {children}
    </section>
  );
}

function ToolsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [cost, setCost] = useState(100000);
  const [res, setRes] = useState(10000);
  const [life, setLife] = useState(5);
  const [method, setMethod] = useState<"sl" | "ddb">("sl");
  const rows = useMemo(() => (method === "sl" ? straightLine(cost, res, life) : decliningBalance(cost, res, life)), [cost, res, life, method]);

  const [amt, setAmt] = useState(1000);
  const [rate, setRate] = useState(5);
  const [mode, setMode] = useState<"add" | "extract">("add");
  const v = vat(amt, rate, mode);

  const [pr, setPr] = useState(50000);
  const [ir, setIr] = useState(8);
  const [mo, setMo] = useState(36);
  const l = loanPayment(pr, ir, mo);

  const [gross, setGross] = useState(15000);
  const [empRate, setEmpRate] = useState(15);
  const [eeRate, setEeRate] = useState(11);
  const [taxW, setTaxW] = useState(0);
  const pay = useMemo(() => {
    try {
      return computePayroll({ gross, employerRatePct: empRate, employeeRatePct: eeRate, taxWithheld: taxW });
    } catch { return null; }
  }, [gross, empRate, eeRate, taxW]);

  const [revB, setRevB] = useState(500000);
  const [revA, setRevA] = useState(460000);
  const [expB, setExpB] = useState(300000);
  const [expA, setExpA] = useState(285000);
  const bud = useMemo(() => {
    try {
      return budgetVariance([
        { account: "4011", kind: "revenue", budget: revB, actual: revA },
        { account: "6010", kind: "expense", budget: expB, actual: expA },
      ]);
    } catch { return null; }
  }, [revB, revA, expB, expA]);

  const [closeRev, setCloseRev] = useState(95000);
  const [closeExp, setCloseExp] = useState(65000);
  const [closeCap, setCloseCap] = useState(80000);
  const [closeLiab, setCloseLiab] = useState(40000);
  const [closeRetained, setCloseRetained] = useState(10000);
  const close = useMemo(() => {
    const bank = closeLiab + closeCap + closeRetained + closeRev - closeExp;
    if (bank < 0) return null;
    try {
      return closePeriod([
        { code: "1020", labelEn: "Bank", labelAr: "البنك", type: "asset", debit: bank, credit: 0 },
        { code: "2010", labelEn: "Payables and loans", labelAr: "الموردون والقروض", type: "liability", debit: 0, credit: closeLiab },
        { code: "3010", labelEn: "Share capital", labelAr: "رأس المال", type: "equity", debit: 0, credit: closeCap },
        { code: "3020", labelEn: "Retained earnings", labelAr: "الأرباح المحتجزة", type: "equity", debit: closeRetained < 0 ? -closeRetained : 0, credit: closeRetained > 0 ? closeRetained : 0 },
        { code: "4011", labelEn: "Revenue", labelAr: "الإيرادات", type: "revenue", debit: 0, credit: closeRev },
        { code: "6010", labelEn: "Expenses", labelAr: "المصروفات", type: "expense", debit: closeExp, credit: 0 },
      ]);
    } catch { return null; }
  }, [closeRev, closeExp, closeCap, closeLiab, closeRetained]);

  const [feasInvest, setFeasInvest] = useState(120000);
  const [feasFixed, setFeasFixed] = useState(18000);
  const [feasPrice, setFeasPrice] = useState(250);
  const [feasVar, setFeasVar] = useState(150);
  const [feasUnits, setFeasUnits] = useState(300);
  const feasInput = { initialInvestment: feasInvest, monthlyFixedCosts: feasFixed, pricePerUnit: feasPrice, variableCostPerUnit: feasVar, unitsPerMonth: Math.max(0, Math.round(feasUnits)), discountRatePct: 10, horizonYears: 3 };
  const feas = useMemo(() => { try { return assessFeasibility(feasInput); } catch { return null; } }, [feasInvest, feasFixed, feasPrice, feasVar, feasUnits]);
  const feasScenarios = useMemo(() => { try { return volumeScenarios(feasInput, 50); } catch { return null; } }, [feasInvest, feasFixed, feasPrice, feasVar, feasUnits]);
  const liq = useMemo(() => forecastLiquidity({ openingCash: 50000, monthlyReceipts: feas ? feas.monthlyRevenueCents / 100 : 0, monthlyPayments: feasFixed + feasVar * Math.max(0, Math.round(feasUnits)), months: 6 }), [feas, feasFixed, feasVar, feasUnits]);

  const [expGrowth, setExpGrowth] = useState(50);
  const [expCapacity, setExpCapacity] = useState(400);
  const [expStepFixed, setExpStepFixed] = useState(6000);
  const expansion = useMemo(() => {
    try {
      return modelExpansion({
        pricePerUnit: feasPrice, variableCostPerUnit: feasVar,
        currentUnitsPerMonth: Math.max(0, Math.round(feasUnits)), growthPct: expGrowth,
        capacityUnitsPerMonth: Math.max(0, Math.round(expCapacity)),
        currentMonthlyFixedCosts: feasFixed, additionalMonthlyFixedCosts: expStepFixed,
        workingCapitalPctOfRevenue: 15,
      });
    } catch { return null; }
  }, [feasPrice, feasVar, feasUnits, feasFixed, expGrowth, expCapacity, expStepFixed]);
  const plan = useMemo(() => assessBusinessPlan(
    { "executive-summary": true, market: true, operations: true, marketing: true, financials: true, risks: true, team: true },
    { initialInvestment: feasInvest, workingCapital: 30000, ownFunds: 60000, loan: 70000, investorFunds: 20000 },
    feas?.viable ?? false,
  ), [feasInvest, feas]);
  const startup = startupProgress({ idea: true, validation: true, registration: true });

  const [execPriceChange, setExecPriceChange] = useState(10);
  const [execVolumeChange, setExecVolumeChange] = useState(-10);
  const execDecision = useMemo(() => {
    try {
      return simulateExecutiveDecision({
        openingCash: 50000, unitsPerMonth: Math.max(0, Math.round(feasUnits)),
        pricePerUnit: feasPrice, variableCostPerUnit: feasVar, monthlyFixedCosts: feasFixed,
        priceChangePct: execPriceChange, volumeChangePct: execVolumeChange, fixedCostChangePct: 0, months: 3,
      });
    } catch { return null; }
  }, [feasUnits, feasPrice, feasVar, feasFixed, execPriceChange, execVolumeChange]);
  const board = assessBoardMeeting({
    totalDirectors: 7, presentDirectors: 6, conflictedDirectors: 1,
    votesFor: 3, votesAgainst: 2, abstentions: 0, reservedMatter: false,
    actionItems: 5, actionItemsWithOwnerAndDueDate: 4,
  });
  const [approvalAmount, setApprovalAmount] = useState(75000);
  const approval = useMemo(() => {
    try {
      return assessApprovalChain({
        amount: approvalAmount, requesterId: "learner",
        steps: [
          { role: "manager", approverId: "manager-1", decision: "approved" },
          { role: "finance", approverId: "finance-1", decision: "approved" },
        ],
      });
    } catch { return null; }
  }, [approvalAmount]);
  const decisionImpact = simulateDecisionImpact({
    openingCash: 20000, baselineMonthlyProfit: 2000, months: 6,
    decisions: [
      { name: "hire", startMonth: 2, monthlyProfitDelta: -1500, oneOffCashDelta: -6000 },
      { name: "price-rise", startMonth: 4, monthlyProfitDelta: 4000 },
    ],
  });
  const promotion = assessPromotionReadiness({
    competencies: [
      { name: "accounting", score: 85, required: 80 },
      { name: "excel", score: 70, required: 75 },
      { name: "leadership", score: 60, required: 60 },
    ],
    tenureMonths: 14, requiredTenureMonths: 12,
    performanceRating: 4, requiredPerformanceRating: 3.5,
    openDisciplinaryCase: false,
  });
  const team = assessTeamSimulation({
    members: [
      { id: "a", capacityHours: 40, assignedHours: 45, skills: ["vat", "payroll"] },
      { id: "b", capacityHours: 40, assignedHours: 30, skills: ["vat"] },
      { id: "c", capacityHours: 20, assignedHours: 20, skills: ["excel"] },
    ],
    requiredSkills: ["vat", "payroll", "excel", "audit"],
  });

  const founding = foundVirtualCompany({
    capital: 200000, monthlyFixedCosts: 40000,
    activities: [
      { id: "trading", monthlyRevenue: 100000, monthlyDirectCost: 60000 },
      { id: "services", monthlyRevenue: 50000, monthlyDirectCost: 20000 },
    ],
  });
  const org = assessOrgStructure([
    { id: "executive", parentId: null, headId: "ceo", staff: 2, monthlyCost: 30000 },
    { id: "finance", parentId: "executive", headId: "cfo", staff: 8, monthlyCost: 40000 },
    { id: "sales", parentId: "executive", headId: null, staff: 6, monthlyCost: 25000 },
  ]);
  const brief = executiveBrief({
    monthlyRevenue: 90000, priorMonthlyRevenue: 100000, monthlyProfit: 3600,
    cash: 60000, monthlyFixedCosts: 40000, receivables: 120000, payables: 70000,
  });
  const counterparties = assessCounterparties({
    customers: [
      { id: "cust-a", balance: 60000, creditLimit: 50000, overdueDays: 10 },
      { id: "cust-b", balance: 40000, creditLimit: 80000, overdueDays: 0 },
    ],
    suppliers: [
      { id: "sup-x", balance: 30000, dueInDays: 5 },
      { id: "sup-y", balance: 20000, dueInDays: 30 },
    ],
    bank: { balance: 25000, facilityLimit: 100000, drawn: 40000 },
  });
  const [crisisDrop, setCrisisDrop] = useState(40);
  const crisis = useMemo(() => {
    try {
      return simulateCrisis({
        openingCash: 50000, monthlyRevenue: 100000, monthlyDirectCost: 60000,
        monthlyFixedCosts: 30000, revenueDropPct: crisisDrop, directCostSpikePct: 10,
        durationMonths: 6,
      });
    } catch { return null; }
  }, [crisisDrop]);

  const attachments = assessAttachmentPackage({
    maxFileBytes: 10_000_000, maxTotalBytes: 25_000_000, allowedExtensions: ["pdf", "docx", "xlsx"],
    files: [
      { id: "invoice", name: "invoice.pdf", sizeBytes: 2_000_000, checksum: "aaa", linkedDocumentId: "INV-1", scanStatus: "clean" },
      { id: "contract", name: "contract.docx", sizeBytes: 3_000_000, checksum: "bbb", linkedDocumentId: "CON-1", scanStatus: "clean" },
      { id: "invoice-copy", name: "invoice-copy.pdf", sizeBytes: 2_000_000, checksum: "aaa", linkedDocumentId: "INV-1", scanStatus: "clean" },
      { id: "setup", name: "setup.exe", sizeBytes: 500_000, checksum: "ccc", linkedDocumentId: null, scanStatus: "infected" },
      { id: "scan", name: "scan.pdf", sizeBytes: 12_000_000, checksum: "ddd", linkedDocumentId: "INV-2", scanStatus: "pending" },
    ],
  });
  const archive = assessArchive({
    asOf: "2026-12-18",
    documents: [
      { id: "inv-2019", issuedDate: "2019-12-18", retentionYears: 7, legalHold: false, version: 1, supersededById: null },
      { id: "contract-2020", issuedDate: "2020-01-15", retentionYears: 10, legalHold: false, version: 1, supersededById: null },
      { id: "dispute-2018", issuedDate: "2018-06-01", retentionYears: 5, legalHold: true, version: 1, supersededById: null },
      { id: "policy-v1", issuedDate: "2024-02-29", retentionYears: 1, legalHold: false, version: 1, supersededById: "policy-v2" },
      { id: "policy-v2", issuedDate: "2025-03-01", retentionYears: 5, legalHold: false, version: 2, supersededById: null },
    ],
  });
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const calendar = useMemo(() => {
    try {
      return assessCalendar({
        workingStartHourUtc: 9, workingEndHourUtc: 17, minBufferMinutes: bufferMinutes,
        focusAttendeeId: "a",
        windowStart: "2026-12-21T09:00:00Z", windowEnd: "2026-12-21T17:00:00Z",
        events: [
          { id: "standup", attendeeIds: ["a", "b"], start: "2026-12-21T09:00:00Z", end: "2026-12-21T09:30:00Z" },
          { id: "review", attendeeIds: ["a"], start: "2026-12-21T09:15:00Z", end: "2026-12-21T10:00:00Z" },
          { id: "focus-block", attendeeIds: ["a"], start: "2026-12-21T10:05:00Z", end: "2026-12-21T11:05:00Z" },
          { id: "client", attendeeIds: ["b"], start: "2026-12-21T11:00:00Z", end: "2026-12-21T12:00:00Z" },
          { id: "early", attendeeIds: ["c"], start: "2026-12-21T07:30:00Z", end: "2026-12-21T08:30:00Z" },
          { id: "late", attendeeIds: ["a"], start: "2026-12-21T16:30:00Z", end: "2026-12-21T17:30:00Z" },
        ],
      });
    } catch { return null; }
  }, [bufferMinutes]);
  const project = assessProjectPlan({
    todayDay: 6,
    tasks: [
      { id: "design", durationDays: 3, dependsOn: [], ownerId: "x", percentComplete: 100, dueDay: 2 },
      { id: "build", durationDays: 2, dependsOn: ["design"], ownerId: "y", percentComplete: 50, dueDay: 5 },
      { id: "docs", durationDays: 4, dependsOn: ["design"], ownerId: null, percentComplete: 0, dueDay: 9 },
      { id: "launch", durationDays: 1, dependsOn: ["build", "docs"], ownerId: "x", percentComplete: 0, dueDay: 8 },
    ],
  });

  const cv = analyseCv({
    requiredSkills: [
      { id: "excel", weight: 3, requiredLevel: 4, critical: false },
      { id: "vat", weight: 2, requiredLevel: 3, critical: false },
      { id: "erp", weight: 3, requiredLevel: 4, critical: true },
      { id: "english", weight: 2, requiredLevel: 3, critical: false },
    ],
    candidateLevels: { excel: 4, vat: 3, erp: 2, english: 3 },
    requiredSections: ["summary", "experience", "education", "skills", "certifications", "projects"],
    presentSections: ["summary", "experience", "education", "skills", "certifications", "projects"],
    achievementsTotal: 5, achievementsQuantified: 3,
  });
  const interview = assessInterview({
    criteria: [
      { id: "technical", weight: 40, score: 80 },
      { id: "communication", weight: 25, score: 60 },
      { id: "problem-solving", weight: 20, score: 70 },
      { id: "ethics", weight: 15, score: 100, ethics: true },
    ],
    answers: [
      { situation: true, task: true, action: true, result: true },
      { situation: true, task: true, action: true, result: false },
      { situation: true, task: false, action: true, result: true },
    ],
  });
  const careerPath = assessCareerPath({
    levels: ["junior", "accountant", "senior", "chief"],
    currentLevel: "accountant", targetLevel: "senior",
    nextLevelRequirements: [
      { id: "erp-level-4", weight: 40, met: false, monthsToClose: 8 },
      { id: "vat", weight: 20, met: true, monthsToClose: 0 },
      { id: "tenure-12-months", weight: 20, met: false, monthsToClose: 3 },
      { id: "certification", weight: 20, met: false, monthsToClose: 6 },
    ],
  });
  const performance = assessPerformance({
    kpis: [
      { id: "close-timeliness", weight: 30, attainmentPct: 90 },
      { id: "accuracy", weight: 40, attainmentPct: 100 },
      { id: "collections", weight: 30, attainmentPct: 80 },
    ],
    previousScorePct: 84, selfScorePct: 95, managerScorePct: 91,
  });

  const diagnosis = diagnoseLearner([
    { id: "basics", weight: 2, correct: 8, total: 10, prerequisiteIds: [] },
    { id: "journals", weight: 3, correct: 5, total: 10, prerequisiteIds: ["basics"] },
    { id: "vat", weight: 2, correct: 2, total: 5, prerequisiteIds: ["journals"] },
    { id: "payroll", weight: 3, correct: 9, total: 10, prerequisiteIds: ["journals"] },
  ]);
  const retraining = planRetraining({
    errors: [
      { id: "e1", topicId: "vat", cause: "concept", explanationRecorded: true, correctiveActionRecorded: true },
      { id: "e2", topicId: "vat", cause: "concept", explanationRecorded: true, correctiveActionRecorded: true },
      { id: "e3", topicId: "vat", cause: "concept", explanationRecorded: true, correctiveActionRecorded: true },
      { id: "e4", topicId: "journals", cause: "calculation", explanationRecorded: true, correctiveActionRecorded: true },
      { id: "e5", topicId: "journals", cause: "calculation", explanationRecorded: false, correctiveActionRecorded: true },
      { id: "e6", topicId: "payroll", cause: "reading", explanationRecorded: true, correctiveActionRecorded: true },
    ],
    retrainResults: { vat: [true, true, true], journals: [true, true], payroll: [false, true, true, true] },
  });
  const adaptive = runAdaptiveSession({
    startLevel: 2,
    results: [true, true, false, true, true, true],
    bank: [
      { id: "a", topicId: "vat", difficulty: 3 },
      { id: "b", topicId: "vat", difficulty: 3 },
      { id: "c", topicId: "journals", difficulty: 5 },
      { id: "d", topicId: "journals", difficulty: 3 },
      { id: "e", topicId: "payroll", difficulty: 2 },
    ],
    seenItemIds: ["a", "b"],
  });
  const placement = placeInVirtualCompany({
    seats: 2, minMasteryPct: 70, minInterviewPct: 60,
    requirements: [
      { skillId: "accounting", weight: 3, minLevel: 4 },
      { skillId: "excel", weight: 2, minLevel: 3 },
      { skillId: "tax", weight: 1, minLevel: 3 },
    ],
    candidates: [
      { id: "a", masteryPct: 80, interviewPct: 75, skillLevels: { accounting: 5, excel: 4, tax: 2 } },
      { id: "b", masteryPct: 90, interviewPct: 88, skillLevels: { accounting: 4, excel: 5, tax: 4 } },
      { id: "c", masteryPct: 65, interviewPct: 90, skillLevels: { accounting: 5, excel: 5, tax: 5 } },
      { id: "d", masteryPct: 80, interviewPct: 80, skillLevels: { accounting: 5, excel: 3, tax: 3 } },
      { id: "e", masteryPct: 75, interviewPct: 70, skillLevels: { accounting: 4, excel: 4, tax: 3 } },
    ],
  });
  const independence = assessIndependence([
    { id: "t1", complexityWeight: 2, assistance: "independent", firstAttemptCorrect: true, critical: false },
    { id: "t2", complexityWeight: 3, assistance: "hint", firstAttemptCorrect: true, critical: false },
    { id: "t3", complexityWeight: 1, assistance: "guided", firstAttemptCorrect: false, critical: false },
    { id: "t4", complexityWeight: 4, assistance: "independent", firstAttemptCorrect: true, critical: true },
  ]);
  const passport = assessExperiencePassport({
    asOf: "2026-12-18", requiredCompetencyIds: ["journals", "vat", "excel"], minVerifiedHours: 80,
    entries: [
      { id: "e1", competencyId: "journals", hours: 40, assessedScorePct: 90, evidenceId: "ev1", verified: true, expiresOn: "2027-06-01" },
      { id: "e2", competencyId: "vat", hours: 30, assessedScorePct: 80, evidenceId: "ev2", verified: true, expiresOn: "2027-01-01" },
      { id: "e3", competencyId: "excel", hours: 20, assessedScorePct: 70, evidenceId: "ev3", verified: false, expiresOn: "2027-06-01" },
      { id: "e4", competencyId: "journals", hours: 10, assessedScorePct: 85, evidenceId: "ev1", verified: true, expiresOn: "2027-06-01" },
      { id: "e5", competencyId: "payroll", hours: 15, assessedScorePct: 88, evidenceId: "ev5", verified: true, expiresOn: "2026-01-01" },
    ],
  });
  const talent = searchTalent({
    asOf: "2026-12-18", countryCode: "EG", minMasteryPct: 75, limit: 1,
    requiredSkills: [{ skillId: "accounting", minLevel: 4 }, { skillId: "excel", minLevel: 3 }],
    candidates: [
      { anonymousId: "p1", countryCode: "EG", masteryPct: 90, skillLevels: { accounting: 5, excel: 4 }, consentExpiresOn: "2027-01-01", available: true },
      { anonymousId: "p2", countryCode: "EG", masteryPct: 80, skillLevels: { accounting: 4, excel: 5 }, consentExpiresOn: "2027-01-01", available: true },
      { anonymousId: "p3", countryCode: "EG", masteryPct: 95, skillLevels: { accounting: 5, excel: 5 }, consentExpiresOn: "2026-01-01", available: true },
    ],
  });
  const recommendation = recommendCareerActions([
    { skillId: "accounting", currentLevel: 3, requiredLevel: 5, weight: 3, weeksPerLevel: 4, prerequisiteSkillIds: [] },
    { skillId: "vat", currentLevel: 2, requiredLevel: 4, weight: 2, weeksPerLevel: 3, prerequisiteSkillIds: ["accounting"] },
    { skillId: "excel", currentLevel: 4, requiredLevel: 4, weight: 1, weeksPerLevel: 2, prerequisiteSkillIds: [] },
    { skillId: "payroll", currentLevel: 1, requiredLevel: 3, weight: 2, weeksPerLevel: 2, prerequisiteSkillIds: [] },
  ]);
  const academyCatalogue = assessAcademyCatalogue();
  const academyUnit = gradeAcademyUnit({
    academyId: "audit-tax", unitId: "uae-corporate-tax",
    passedUnitIds: ["materiality"],
    answers: { ct: 11250, "ct-below": 0 },
  });
  const multimodal = assessMultimodalLesson({
    voice: { narrationRecorded: true, transcriptAr: true, transcriptEn: true },
    text: { lessonAr: true, lessonEn: true, workedExample: true },
    visual: { diagramPresent: true, altTextAr: true, altTextEn: false, captions: false },
    videoState: "planned",
  });
  const inCompany = assessInCompanyTraining({
    rotations: [
      { id: "accounting", departmentId: "finance", hours: 40, mentorName: "أستاذة سارة", mentorSignedOff: true, criticalTaskPassed: true, assessedScorePct: 85 },
      { id: "payroll", departmentId: "hr", hours: 30, mentorName: null, mentorSignedOff: true, criticalTaskPassed: true, assessedScorePct: 80 },
      { id: "procurement", departmentId: "operations", hours: 30, mentorName: "أستاذ عمر", mentorSignedOff: true, criticalTaskPassed: false, assessedScorePct: 90 },
    ],
  });
  const megaPlatform = assessPlatform({independentHost:false,envs:["development","production"],backupAgeHours:30,restoreDrillPassed:false,healthChecks:[{name:"api",ok:true,latencyMs:100},{name:"db",ok:false,latencyMs:300}]});
const megaSecurity = assessSecurity({codeObfuscated:true,secretsEncrypted:true,secretAgeDays:10,promptLeakBlocked:true,crossTenantAttempts:4,crossTenantBlocked:4,requestsPerMinute:500,rateLimit:120,attachments:[{name:"b.exe",scanClean:false,sizeMb:40}],auditEvents:[{id:"1",prev:"0",hash:"h1"},{id:"2",prev:"x",hash:"h2"}]});
const megaAi = assessAiSystem({providers:[{name:"free",healthy:true,costPerCall:0}],steps:[{id:"plan",dependsOn:[],costCredits:2},{id:"act",dependsOn:["plan"],costCredits:3}],budgetCredits:10,userMemoryItems:7,institutionMemoryItems:3,institutionId:"i1",memoryInstitutionId:"i1",citations:[{source:"FTA",official:true}],proactiveTriggers:["deadline"],voiceLanguages:["ar","en"]});
const megaIpsas = gradeStandardsCase({framework:"IPSAS",cashRevenue:1000,receivables:200,payables:150,depreciation:50,answers:[1,2,3],key:[1,2,9],criticalIndex:2});
const megaGrowth = assessGrowth({freeFeatures:8,totalFeatures:10,plans:[{name:"pro",price:19}],paymentEnabled:false,legalEntity:false,seo:{title:true,description:true,canonical:true,hreflang:true},referrals:[{id:"r1",selfReferral:false,verified:true},{id:"r2",selfReferral:true,verified:true}],funnel:{visits:1000,signups:100,activated:60},mobile:{tapTargetPx:48,horizontalScroll:false},i18n:{arKeys:100,enKeys:100},brandAssets:["logo"],notifications:{sent:200,opened:50}});
const megaTwin = simulateDigitalTwin({cash:12000,monthlyRevenue:10000,monthlyCost:9000,revenueShockPct:50,months:3});
const megaCommand = assessCommandCenter({modules:[{name:"erp",health:90,alerts:1},{name:"ai",health:50,alerts:3}]});
const megaAssistant = assessPersonalAssistant({tasks:[{id:"t1",priority:5,minutes:30},{id:"t2",priority:9,minutes:45}],availableMinutes:75,scenarioStore:[{id:"s1",price:0,published:true}],skills:[{name:"VAT",current:80,target:100,weight:2},{name:"Excel",current:50,target:50,weight:1}],contentDrafts:[{id:"d1",reviewed:true,sources:2}]});
const uniPortal = assessInstitutionPortal({
    institutionId: "uni-1", type: "university", licensedSeats: 4,
    members: [
      { id: "a", institutionId: "uni-1", role: "admin" },
      { id: "b", institutionId: "uni-1", role: "academic-supervisor" },
      { id: "c", institutionId: "uni-1", role: "learner" },
      { id: "d", institutionId: "uni-1", role: "learner" },
      { id: "e", institutionId: "uni-2", role: "learner" },
    ],
    records: [
      { id: "r1", institutionId: "uni-1" }, { id: "r2", institutionId: "uni-1" },
      { id: "r3", institutionId: "uni-1" }, { id: "r4", institutionId: "uni-2" },
    ],
  });
  const cohort = manageCohort({
    capacity: 4,
    learners: [
      { id: "L1", masteryPct: 80, attendancePct: 90, active: true },
      { id: "L2", masteryPct: 40, attendancePct: 90, active: true },
      { id: "L3", masteryPct: 65, attendancePct: 60, active: true },
      { id: "L4", masteryPct: 90, attendancePct: 95, active: false },
      { id: "L5", masteryPct: 75, attendancePct: 85, active: true },
    ],
  });
  const programme = customiseProgramme({
    hourBudget: 40,
    modules: [
      { id: "core-accounting", hours: 20, mandatory: true, selected: true, prerequisiteIds: [] },
      { id: "vat", hours: 10, mandatory: true, selected: true, prerequisiteIds: ["core-accounting"] },
      { id: "payroll", hours: 15, mandatory: false, selected: true, prerequisiteIds: ["hr-basics"] },
      { id: "hr-basics", hours: 5, mandatory: false, selected: false, prerequisiteIds: [] },
      { id: "audit", hours: 10, mandatory: true, selected: false, prerequisiteIds: [] },
    ],
  });
  const instDashboard = institutionDashboard([
    { id: "A", learners: 30, avgMasteryPct: 70, completionPct: 60, atRiskLearners: 6 },
    { id: "B", learners: 10, avgMasteryPct: 50, completionPct: 40, atRiskLearners: 4 },
  ]);
  const impact = impactReport({
    enrolled: 200, graduates: 160, employedVerified: 96, employedUnverified: 20,
    masteryBeforePct: 35, masteryAfterPct: 78, totalCostCents: 4800000,
  });
  const partnerships = assessPartnerships({
    asOf: "2026-12-18",
    partners: [
      { id: "p1", agreementSigned: true, expiresOn: "2027-06-30", dataSharingConsent: true, seatsCommitted: 100, seatsUsed: 80 },
      { id: "p2", agreementSigned: true, expiresOn: "2026-12-17", dataSharingConsent: true, seatsCommitted: 50, seatsUsed: 10 },
      { id: "p3", agreementSigned: false, expiresOn: "2027-06-30", dataSharingConsent: true, seatsCommitted: 30, seatsUsed: 0 },
      { id: "p4", agreementSigned: true, expiresOn: "2027-06-30", dataSharingConsent: false, seatsCommitted: 20, seatsUsed: 25 },
    ],
  });
  const demoSandbox = assessDemoSandbox({
    asOf: "2026-12-18", expiresOn: "2026-12-31", labelledAsDemo: true,
    seedRecordCount: 12,
    records: [{ id: "d1", origin: "seed" }, { id: "u9", origin: "real" }],
    attemptedWrites: [{ id: "w2", target: "production" }],
    externalSends: 0, recordCountAfterReset: 12,
  });
  const youthProgramme = assessYouthProgramme({
    capacity: 3,
    stages: [
      { id: "foundations", mandatory: true },
      { id: "erp", mandatory: true },
      { id: "elective", mandatory: false },
    ],
    participants: [
      { id: "y1", isGraduateOrYouth: true, completedStageIds: ["foundations", "erp"], assessmentPassed: true, verifiedEmployment: true },
      { id: "y2", isGraduateOrYouth: true, completedStageIds: ["foundations", "elective"], assessmentPassed: true, verifiedEmployment: true },
      { id: "y3", isGraduateOrYouth: true, completedStageIds: ["foundations", "erp", "elective"], assessmentPassed: true, verifiedEmployment: false },
      { id: "y4", isGraduateOrYouth: true, completedStageIds: ["foundations", "erp"], assessmentPassed: true, verifiedEmployment: true },
    ],
  });
  const pitchPack = assessOfficialPitchPack({
    asOf: "2026-12-18", maxSectionAgeDays: 180,
    sections: [
      { id: "problem", updatedOn: "2026-12-01", hasSource: true },
      { id: "solution", updatedOn: "2026-12-01", hasSource: true },
      { id: "evidence", updatedOn: "2026-12-01", hasSource: true },
      { id: "impact", updatedOn: "2026-12-01", hasSource: false },
      { id: "legal-ip", updatedOn: "2026-12-01", hasSource: true },
    ],
    claims: [{ id: "c1", hasEvidence: true }, { id: "c2", hasEvidence: false }],
    subscriptionsStateDeclared: true,
  });
  const contentGate = assessContentUnit({
    id: "uae-gpssa", claimedPublished: true, objectivesRecorded: true,
    sectionsTotal: 6, sectionsComplete: 6, gradedTasksTotal: 4, gradedTasksWithVerifiedKeys: 3,
    officialSourcesCited: true, arabicComplete: true, englishComplete: false,
    reviewerName: null, reviewedDate: null, videoState: "planned",
  });

  const leadership = assessFinancialLeadership({
    currentAssets: 200000, currentLiabilities: 100000, totalDebt: 150000, equity: 300000,
    annualRevenue: 1200000, grossProfit: 480000, netProfit: 120000,
    cash: 60000, monthlyCashOutflow: 30000, receivables: 100000,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-12 space-y-6" dir={ar ? "rtl" : "ltr"}>
      <div>
        <p className="text-xs uppercase tracking-widest text-gold">{ar ? "أدوات مجانية" : "Free tools"}</p>
        <h1 className="font-display text-3xl md:text-4xl text-cream mt-2">
          {ar ? "حاسبات محاسبية مجانية بدون تسجيل" : "Free accounting calculators — no sign-up"}
        </h1>
      </div>

      <Card title={ar ? "جدول الإهلاك" : "Depreciation schedule"}>
        <div className="grid gap-3 md:grid-cols-4">
          <Num label={ar ? "التكلفة" : "Cost"} value={cost} onChange={setCost} />
          <Num label={ar ? "القيمة المتبقية" : "Residual value"} value={res} onChange={setRes} />
          <Num label={ar ? "العمر (سنوات)" : "Useful life (years)"} value={life} onChange={(n) => setLife(Math.min(50, Math.max(0, Math.round(n))))} />
          <label className="block text-sm text-cream/70">
            {ar ? "الطريقة" : "Method"}
            <select className="mt-1 w-full rounded-md border border-gold/20 bg-background px-3 py-2 text-cream" value={method} onChange={(e) => setMethod(e.target.value as "sl" | "ddb")}>
              <option value="sl">{ar ? "القسط الثابت" : "Straight-line"}</option>
              <option value="ddb">{ar ? "القسط المتناقص المضاعف" : "Double-declining"}</option>
            </select>
          </label>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm text-cream/80">
            <thead><tr className="text-gold">
              <th className="p-2 text-start">{ar ? "السنة" : "Year"}</th>
              <th className="p-2 text-start">{ar ? "المصروف" : "Expense"}</th>
              <th className="p-2 text-start">{ar ? "المجمع" : "Accumulated"}</th>
              <th className="p-2 text-start">{ar ? "القيمة الدفترية" : "Book value"}</th>
            </tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.year} className="border-t border-gold/10">
                <td className="p-2">{r.year}</td><td className="p-2">{fmt(r.expense)}</td><td className="p-2">{fmt(r.accumulated)}</td><td className="p-2">{fmt(r.bookValue)}</td>
              </tr>
            ))}</tbody>
          </table>
          {!rows.length && <p className="text-sm text-cream/60 mt-2">{ar ? "تحقق من المدخلات." : "Check your inputs."}</p>}
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title={ar ? "ضريبة القيمة المضافة" : "VAT calculator"}>
          <div className="grid gap-3 grid-cols-2">
            <Num label={ar ? "المبلغ" : "Amount"} value={amt} onChange={setAmt} />
            <Num label={ar ? "النسبة %" : "Rate %"} value={rate} onChange={setRate} />
          </div>
          <div className="mt-3 flex gap-2">
            {(["add", "extract"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`rounded-md px-3 py-1.5 text-sm border ${mode === m ? "border-gold bg-gold/15 text-gold" : "border-gold/20 text-cream/70"}`}>
                {m === "add" ? (ar ? "إضافة الضريبة" : "Add VAT") : (ar ? "استخراج الضريبة" : "Extract VAT")}
              </button>
            ))}
          </div>
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "الصافي" : "Net"}</dt><dd>{fmt(v.net)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "الضريبة" : "VAT"}</dt><dd>{fmt(v.tax)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "الإجمالي" : "Gross"}</dt><dd>{fmt(v.gross)}</dd></div>
          </dl>
        </Card>
        <Card title={ar ? "قسط القرض" : "Loan payment"}>
          <div className="grid gap-3 grid-cols-3">
            <Num label={ar ? "المبلغ" : "Principal"} value={pr} onChange={setPr} />
            <Num label={ar ? "الفائدة السنوية %" : "Annual rate %"} value={ir} onChange={setIr} />
            <Num label={ar ? "الأشهر" : "Months"} value={mo} onChange={setMo} />
          </div>
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between text-gold"><dt>{ar ? "القسط الشهري" : "Monthly payment"}</dt><dd>{fmt(l.payment)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "إجمالي الفائدة" : "Total interest"}</dt><dd>{fmt(l.totalInterest)}</dd></div>
          </dl>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title={ar ? "قيد الرواتب والتأمينات الاجتماعية" : "Payroll and social-insurance journal"}>
          <div className="grid gap-3 grid-cols-2">
            <Num label={ar ? "إجمالي الراتب" : "Gross pay"} value={gross} onChange={setGross} />
            <Num label={ar ? "حصة صاحب العمل %" : "Employer share %"} value={empRate} onChange={setEmpRate} />
            <Num label={ar ? "حصة الموظف %" : "Employee share %"} value={eeRate} onChange={setEeRate} />
            <Num label={ar ? "ضريبة مستقطعة" : "Tax withheld"} value={taxW} onChange={setTaxW} />
          </div>
          {pay ? (
            <dl className="mt-4 space-y-1 text-cream/80 text-sm">
              <div className="flex justify-between"><dt>{ar ? "صافي الراتب المستحق (2070)" : "Net pay payable (2070)"}</dt><dd>{fmt(pay.netPayCents / 100)}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "تأمينات مستحقة (2071)" : "Social insurance payable (2071)"}</dt><dd>{fmt(pay.socialPayableCents / 100)}</dd></div>
              <div className="flex justify-between text-gold"><dt>{ar ? "إجمالي تكلفة صاحب العمل" : "Total employer cost"}</dt><dd>{fmt(pay.totalEmployerCostCents / 100)}</dd></div>
            </dl>
          ) : (
            <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات: لا تتجاوز الاستقطاعات إجمالي الراتب." : "Check your inputs: deductions must not exceed gross pay."}</p>
          )}
          <p className="text-xs text-cream/50 mt-3">{ar ? "النسب مدخلات تضعها وفق نظام بلدك، مثل NOSI في مصر أو GPSSA في الإمارات، ولا تُحتسب هنا ضريبة دخل." : "Rates are inputs you set under your country's scheme, such as NOSI in Egypt or GPSSA in the UAE; no income tax is computed here."}</p>
        </Card>
        <Card title={ar ? "انحرافات الموازنة" : "Budget variances"}>
          <div className="grid gap-3 grid-cols-2">
            <Num label={ar ? "إيراد موازني" : "Budgeted revenue"} value={revB} onChange={setRevB} />
            <Num label={ar ? "إيراد فعلي" : "Actual revenue"} value={revA} onChange={setRevA} />
            <Num label={ar ? "مصروف موازني" : "Budgeted expense"} value={expB} onChange={setExpB} />
            <Num label={ar ? "مصروف فعلي" : "Actual expense"} value={expA} onChange={setExpA} />
          </div>
          {bud ? (
            <dl className="mt-4 space-y-1 text-cream/80 text-sm">
              <div className="flex justify-between"><dt>{ar ? "انحراف الإيراد" : "Revenue variance"}</dt><dd>{fmt(bud.lines[0].varianceCents / 100)} ({bud.lines[0].favourable ? (ar ? "ملائم" : "favourable") : (ar ? "غير ملائم" : "adverse")})</dd></div>
              <div className="flex justify-between"><dt>{ar ? "انحراف المصروف" : "Expense variance"}</dt><dd>{fmt(bud.lines[1].varianceCents / 100)} ({bud.lines[1].favourable ? (ar ? "ملائم" : "favourable") : (ar ? "غير ملائم" : "adverse")})</dd></div>
              <div className="flex justify-between text-gold"><dt>{ar ? "انحراف الربح" : "Profit variance"}</dt><dd>{fmt(bud.profitVarianceCents / 100)}</dd></div>
            </dl>
          ) : (
            <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات." : "Check your inputs."}</p>
          )}
          <p className="text-xs text-cream/50 mt-3">{ar ? "إشارة الانحراف وحدها لا تحدد الملاءمة: نقص الإيراد غير ملائم، ونقص المصروف ملائم." : "The sign alone does not decide favourability: a revenue shortfall is adverse, an expense saving is favourable."}</p>
        </Card>
      </div>


      <Card title={ar ? "إقفال الفترة والقوائم المالية" : "Period close and financial statements"}>
        <div className="grid gap-3 md:grid-cols-5">
          <Num label={ar ? "إيرادات الفترة" : "Period revenue"} value={closeRev} onChange={setCloseRev} />
          <Num label={ar ? "مصروفات الفترة" : "Period expenses"} value={closeExp} onChange={setCloseExp} />
          <Num label={ar ? "رأس المال (3010)" : "Share capital (3010)"} value={closeCap} onChange={setCloseCap} />
          <Num label={ar ? "الالتزامات" : "Liabilities"} value={closeLiab} onChange={setCloseLiab} />
          <Num label={ar ? "أرباح محتجزة أول الفترة (3020)" : "Opening retained earnings (3020)"} value={closeRetained} onChange={setCloseRetained} />
        </div>
        {close ? (
          <>
            <dl className="mt-4 space-y-1 text-cream/80 text-sm">
              <div className="flex justify-between"><dt>{ar ? (close.netIncomeCents >= 0 ? "صافي ربح الفترة" : "صافي خسارة الفترة") : (close.netIncomeCents >= 0 ? "Net profit for the period" : "Net loss for the period")}</dt><dd>{fmt(Math.abs(close.netIncomeCents) / 100)}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "الأرباح المحتجزة بعد الإقفال (3020)" : "Retained earnings after close (3020)"}</dt><dd>{fmt(close.retainedEarningsAfterCloseCents / 100)}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "إجمالي حقوق الملكية بعد الإقفال" : "Total equity after close"}</dt><dd>{fmt(close.equityAfterCloseCents / 100)}</dd></div>
              <div className="flex justify-between text-gold"><dt>{ar ? "ميزان المراجعة بعد الإقفال (مدين = دائن)" : "Post-close trial balance (debit = credit)"}</dt><dd>{fmt(close.postCloseDebitCents / 100)}</dd></div>
            </dl>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm text-cream/80">
                <thead><tr className="text-gold">
                  <th className="p-2 text-start">{ar ? "قيد الإقفال — الحساب" : "Closing journal — account"}</th>
                  <th className="p-2 text-start">{ar ? "مدين" : "Debit"}</th>
                  <th className="p-2 text-start">{ar ? "دائن" : "Credit"}</th>
                </tr></thead>
                <tbody>{close.closingJournal.map((line) => (
                  <tr key={line.account} className="border-t border-gold/10">
                    <td className="p-2">{line.account} — {ar ? line.labelAr : line.labelEn}</td>
                    <td className="p-2">{line.debitCents ? fmt(line.debitCents / 100) : "—"}</td>
                    <td className="p-2">{line.creditCents ? fmt(line.creditCents / 100) : "—"}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <button
              onClick={() => exportToCSV("period-close-journal", close.closingJournal.map((line) => ({
                account: line.account,
                label: ar ? line.labelAr : line.labelEn,
                debit: line.debitCents / 100,
                credit: line.creditCents / 100,
              })))}
              className="mt-4 rounded-md border border-gold/40 px-4 py-2 text-sm text-gold"
            >
              {ar ? "تنزيل قيد الإقفال CSV" : "Download closing journal (CSV)"}
            </button>
          </>
        ) : (
          <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات: يجب ألا يكون رصيد البنك المشتق سالباً، ولا تُقبل مبالغ سالبة للإيرادات والمصروفات." : "Check your inputs: the derived bank balance must not be negative, and revenue and expenses cannot be negative."}</p>
        )}
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة، وليست ترحيلاً في دفتر أستاذ: يُصفَّر كل حساب إيراد ومصروف في الأرباح المحتجزة 3020، ويبقى ميزان ما بعد الإقفال لحسابات المركز المالي فقط." : "A labelled training simulation, not a ledger posting: every revenue and expense account is zeroed into retained earnings 3020, leaving a balance-sheet-only post-close trial balance."}</p>
      </Card>


      <Card title={ar ? "دراسة جدوى مشروع وقرار استثماري" : "Project feasibility and investment decision"}>
        <div className="grid gap-3 md:grid-cols-5">
          <Num label={ar ? "الاستثمار الأولي" : "Initial investment"} value={feasInvest} onChange={setFeasInvest} />
          <Num label={ar ? "تكاليف ثابتة شهرياً" : "Monthly fixed costs"} value={feasFixed} onChange={setFeasFixed} />
          <Num label={ar ? "سعر الوحدة" : "Price per unit"} value={feasPrice} onChange={setFeasPrice} />
          <Num label={ar ? "تكلفة متغيرة للوحدة" : "Variable cost per unit"} value={feasVar} onChange={setFeasVar} />
          <Num label={ar ? "وحدات شهرياً" : "Units per month"} value={feasUnits} onChange={setFeasUnits} />
        </div>
        {feas ? (
          <>
            <dl className="mt-4 space-y-1 text-cream/80 text-sm">
              <div className="flex justify-between"><dt>{ar ? "هامش المساهمة للوحدة" : "Contribution per unit"}</dt><dd>{fmt(feas.contributionPerUnitCents / 100)} ({feas.contributionMarginPct}%)</dd></div>
              <div className="flex justify-between"><dt>{ar ? "نقطة التعادل (وحدة شهرياً)" : "Break-even (units per month)"}</dt><dd>{feas.breakEvenUnitsPerMonth}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "الربح الشهري" : "Monthly profit"}</dt><dd>{fmt(feas.monthlyProfitCents / 100)}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "فترة الاسترداد (شهر)" : "Payback (months)"}</dt><dd>{feas.paybackMonths ?? (ar ? "لا استرداد عند هذا الربح" : "No payback at this profit")}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "صافي القيمة الحالية (خصم 10%، 3 سنوات)" : "Net present value (10%, 3 years)"}</dt><dd>{fmt(feas.npvCents / 100)}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "معدل العائد الداخلي" : "Internal rate of return"}</dt><dd>{feas.irrPct === null ? "—" : `${feas.irrPct}%`}</dd></div>
              <div className="flex justify-between text-gold"><dt>{ar ? "القرار عند هذه المدخلات" : "Decision at these inputs"}</dt><dd>{feas.viable ? (ar ? "مجدٍ" : "Viable") : (ar ? "غير مجدٍ" : "Not viable")}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "أدنى رصيد نقدي خلال 6 أشهر (افتتاحي 50,000)" : "Lowest cash balance over 6 months (opening 50,000)"}</dt><dd>{fmt(liq.minimumBalanceCents / 100)}</dd></div>
              <div className="flex justify-between"><dt>{ar ? "فجوة التمويل اللازمة" : "Funding gap required"}</dt><dd>{fmt(liq.fundingGapCents / 100)}</dd></div>
            </dl>
            {feasScenarios && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm text-cream/80">
                  <thead><tr className="text-gold">
                    <th className="p-2 text-start">{ar ? "سيناريو حجم المبيعات" : "Sales-volume scenario"}</th>
                    <th className="p-2 text-start">{ar ? "وحدات شهرياً" : "Units per month"}</th>
                    <th className="p-2 text-start">{ar ? "الربح الشهري" : "Monthly profit"}</th>
                    <th className="p-2 text-start">{ar ? "صافي القيمة الحالية" : "Net present value"}</th>
                  </tr></thead>
                  <tbody>{feasScenarios.map((s) => (
                    <tr key={s.name} className="border-t border-gold/10">
                      <td className="p-2">{s.name === "downside" ? (ar ? "انخفاض 50%" : "Downside -50%") : s.name === "upside" ? (ar ? "ارتفاع 50%" : "Upside +50%") : (ar ? "الأساسي" : "Base")}</td>
                      <td className="p-2">{s.unitsPerMonth}</td>
                      <td className="p-2">{fmt(s.monthlyProfitCents / 100)}</td>
                      <td className="p-2">{fmt(s.npvCents / 100)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات: يجب أن يتجاوز سعر الوحدة تكلفتها المتغيرة، وإلا لا يحقق أي حجم مبيعات التعادل." : "Check your inputs: price must exceed variable cost per unit, otherwise no sales volume breaks even."}</p>
        )}
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية بمدخلات تضعها أنت، وليست توقعاً للسوق ولا نصيحة استثمارية أو عرض تمويل." : "A training simulation using your inputs, not a market forecast, investment advice, or a financing offer."}</p>
      </Card>

      <Card title={ar ? "خطة العمل والتوسع بعد دراسة الجدوى" : "Business plan and expansion after feasibility"}>
        <div className="grid gap-3 md:grid-cols-3">
          <Num label={ar ? "نمو الحجم المستهدف %" : "Target volume growth %"} value={expGrowth} onChange={setExpGrowth} />
          <Num label={ar ? "الطاقة القصوى (وحدة شهرياً)" : "Capacity (units per month)"} value={expCapacity} onChange={setExpCapacity} />
          <Num label={ar ? "تكاليف ثابتة إضافية شهرياً" : "Additional monthly fixed costs"} value={expStepFixed} onChange={setExpStepFixed} />
        </div>
        {expansion ? (
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "الحجم المستهدف / القابل للبيع فعلياً" : "Target units / actually sellable"}</dt><dd>{expansion.targetUnitsPerMonth} / {expansion.projectedUnitsPerMonth}{expansion.capacityConstrained ? (ar ? ` (طلب غير ملبى: ${expansion.unservedUnitsPerMonth})` : ` (unserved demand: ${expansion.unservedUnitsPerMonth})`) : ""}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "الربح الشهري الحالي / بعد التوسع" : "Monthly profit now / after expansion"}</dt><dd>{fmt(expansion.currentMonthlyProfitCents / 100)} / {fmt(expansion.projectedMonthlyProfitCents / 100)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "نقطة التعادل الجديدة (وحدة شهرياً)" : "New break-even (units per month)"}</dt><dd>{expansion.newBreakEvenUnitsPerMonth}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "رأس مال عامل إضافي (15% من الإيراد)" : "Extra working capital (15% of revenue)"}</dt><dd>{fmt(expansion.incrementalWorkingCapitalCents / 100)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "صافي نقد الشهر الأول بعد رأس المال العامل" : "First-month net cash after working capital"}</dt><dd>{fmt(expansion.firstMonthNetCashCents / 100)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "هل يضيف التوسع ربحاً؟" : "Does expansion add profit?"}</dt><dd>{expansion.worthwhile ? (ar ? "نعم عند هذه المدخلات" : "Yes at these inputs") : (ar ? "لا، تلتهم التكاليف الإضافية النمو" : "No, step costs absorb the growth")}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "اكتمال خطة العمل (الأقسام السبعة)" : "Business-plan completeness (seven sections)"}</dt><dd>{plan.completenessPct}%</dd></div>
            <div className="flex justify-between"><dt>{ar ? "استخدامات التمويل / مصادره" : "Funding uses / sources"}</dt><dd>{fmt(plan.usesCents / 100)} / {fmt(plan.sourcesCents / 100)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "فجوة التمويل" : "Funding gap"}</dt><dd>{fmt(plan.fundingGapCents / 100)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "جاهزية الخطة للمراجعة" : "Plan ready for review"}</dt><dd>{plan.readyForReview ? (ar ? "جاهزة" : "Ready") : (ar ? "غير جاهزة بعد" : "Not yet")}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "محاكاة التأسيس: مراحل مكتملة بالتتابع" : "Startup simulation: sequential stages complete"}</dt><dd>{startup.completedStages.length}/6 ({startup.progressPct}%)</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات: يجب أن يتجاوز سعر الوحدة تكلفتها المتغيرة قبل أي توسع." : "Check your inputs: price must exceed variable cost before any expansion."}</p>
        )}
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية: النمو مقيد بالطاقة الفعلية، ومراحل التأسيس لا تُتخطى، وخطة بفجوة تمويل لا تُعد جاهزة مهما اكتملت أقسامها." : "A training simulation: growth is capped by real capacity, startup stages cannot be skipped, and a plan with a funding gap is never ready however complete its sections."}</p>
      </Card>

      <Card title={ar ? "محاكاة الإدارة التنفيذية ومجلس الإدارة والقيادة المالية" : "Executive, board and financial-leadership simulation"}>
        <div className="grid gap-3 md:grid-cols-2">
          <Num label={ar ? "تغير السعر %" : "Price change %"} value={execPriceChange} onChange={setExecPriceChange} />
          <Num label={ar ? "تغير حجم المبيعات %" : "Sales-volume change %"} value={execVolumeChange} onChange={setExecVolumeChange} />
        </div>
        {execDecision ? (
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "الربح الشهري قبل القرار / بعده" : "Monthly profit before / after the decision"}</dt><dd>{fmt(execDecision.baselineMonthlyProfitCents / 100)} / {fmt(execDecision.projectedMonthlyProfitCents / 100)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "الإيراد الشهري بعد القرار وهامشه" : "Revenue after the decision and its margin"}</dt><dd>{fmt(execDecision.projectedMonthlyRevenueCents / 100)} ({execDecision.projectedMarginPct}%)</dd></div>
            <div className="flex justify-between"><dt>{ar ? "النقد بعد 3 أشهر (افتتاحي 50,000)" : "Cash after 3 months (opening 50,000)"}</dt><dd>{fmt(execDecision.cashAfterPeriodCents / 100)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "حكم القرار" : "Decision verdict"}</dt><dd>{execDecision.verdict === "improves-profit" ? (ar ? "يزيد الربح عند هذه المدخلات" : "Improves profit at these inputs") : execDecision.verdict === "destroys-profit" ? (ar ? "يدمر الربح رغم أي نمو في الإيراد" : "Destroys profit despite any revenue growth") : (ar ? "لا تغيير في الربح" : "No change in profit")}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "مجلس إدارة من 7: حاضر 6، متعارض المصالح 1، مؤيد 3 ومعارض 2" : "Board of 7: 6 present, 1 conflicted, 3 for and 2 against"}</dt><dd>{ar ? `النصاب ${board.quorumRequired}، المؤهلون ${board.eligibleDirectors}، القرار ${board.motionPassed ? "نافذ" : "غير نافذ"}` : `Quorum ${board.quorumRequired}, eligible ${board.eligibleDirectors}, motion ${board.motionPassed ? "passed" : "not passed"}`}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "اكتمال سجل إجراءات المجلس (مسؤول وموعد)" : "Board action register complete (owner and due date)"}</dt><dd>{board.actionRegisterCompletePct}%</dd></div>
            <div className="flex justify-between"><dt>{ar ? "القيادة المالية: نسبة التداول / الدين إلى حقوق الملكية" : "Financial leadership: current ratio / debt to equity"}</dt><dd>{leadership.currentRatio} / {leadership.debtToEquity}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "هامش صافي الربح / أشهر تغطية النقد / أيام التحصيل" : "Net margin / cash runway months / collection days"}</dt><dd>{leadership.netMarginPct}% / {leadership.cashRunwayMonths} / {leadership.receivablesDays}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "درجة القيادة المالية وأضعف مجال" : "Financial-leadership score and weakest area"}</dt><dd>{leadership.scorePct}% — {leadership.weakestArea === "cash-runway" ? (ar ? "تغطية النقد" : "cash runway") : leadership.weakestArea}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات: يجب أن يكون تغير السعر والحجم أعلى من ‎-100%‎." : "Check your inputs: price and volume changes must be above -100%."}</p>
        )}
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة: قرار تنفيذي يُسعَّر في الربح والنقد معاً، وعضو مجلس متعارض المصالح لا يُحتسب في النصاب ولا يصوت، وبلا نصاب لا ينفذ أي قرار مهما كان الإجماع." : "A labelled training simulation: an executive decision is priced through profit and cash together, a conflicted director counts toward neither quorum nor votes, and without quorum no motion is valid however unanimous."}</p>
      </Card>

      <Card title={ar ? "محاكاة الشركة الافتراضية: الموافقات والقرارات والترقية والفريق" : "Virtual-company simulation: approvals, decisions, promotion and team"}>
        <div className="grid gap-3 md:grid-cols-2">
          <Num label={ar ? "مبلغ طلب الاعتماد" : "Approval request amount"} value={approvalAmount} onChange={setApprovalAmount} />
        </div>
        {approval ? (
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "سلسلة الاعتماد المطلوبة لهذا المبلغ" : "Required approval chain for this amount"}</dt><dd>{approval.requiredRoles.join(" ← ")}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "بعد اعتماد المدير والمالية: الحالة والخطوة التالية" : "After manager and finance approval: status and next step"}</dt><dd>{approval.status === "approved" ? (ar ? "معتمد" : "Approved") : approval.status === "pending" ? (ar ? `قيد الانتظار: ${approval.nextRole}` : `Pending: ${approval.nextRole}`) : approval.status}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "قرارا توظيف ورفع سعر: ربح 6 أشهر قبل / بعد" : "Hiring and price decisions: 6-month profit before / after"}</dt><dd>{fmt(decisionImpact.baselineProfitCents / 100)} / {fmt(decisionImpact.projectedProfitCents / 100)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "أدنى نقد شهري وأشهره، والنقد الختامي" : "Lowest monthly cash and its month, ending cash"}</dt><dd>{fmt(decisionImpact.minimumCashCents / 100)} ({ar ? "الشهر" : "month"} {decisionImpact.minimumCashMonth}) / {fmt(decisionImpact.endingCashCents / 100)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "جاهزية الترقية والفجوة المانعة" : "Promotion readiness and the blocking gap"}</dt><dd>{promotion.readinessPct}% — {promotion.eligible ? (ar ? "مؤهل" : "Eligible") : promotion.gaps.join(", ")}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "الفريق: الاستغلال، الحمل الزائد، مهارة غير مغطاة" : "Team: utilisation, overload, uncovered skill"}</dt><dd>{team.utilisationPct}% — {team.overloadedMemberIds.join(", ") || "—"} — {team.uncoveredSkills.join(", ") || "—"}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-cream/60 mt-4">{ar ? "تحقق من المدخلات: يجب أن يكون مبلغ الاعتماد موجباً." : "Check your inputs: the approval amount must be positive."}</p>
        )}
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة داخل الشركة الافتراضية، وليست اعتماداً أو ترقية حقيقية: طالب الاعتماد لا يعتمد طلبه، ولا يمنح الشخص نفسه اعتمادين، والترقية تُحجب بأي بوابة غير مستوفاة مهما ارتفعت الدرجة الإجمالية." : "A labelled training simulation inside the virtual company, not a real approval or promotion: a requester never approves their own request, one person never grants two approvals, and any unmet gate blocks promotion however high the overall score."}</p>
      </Card>

      <Card title={ar ? "تأسيس الشركة الافتراضية وهيكلها وأطرافها وأزمتها" : "Virtual-company founding, structure, counterparties and crisis"}>
        <div className="grid gap-3 md:grid-cols-2">
          <Num label={ar ? "انخفاض الإيراد في الأزمة % (6 أشهر، تكلفة مباشرة +10%)" : "Crisis revenue drop % (6 months, direct cost +10%)"} value={crisisDrop} onChange={setCrisisDrop} />
        </div>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "نشاطان (تجارة 100 ألف وخدمات 50 ألفاً): الربح الشهري وتركيز الإيراد" : "Two activities (trading 100k, services 50k): monthly profit and revenue concentration"}</dt><dd>{fmt(founding.monthlyProfitCents / 100)} — {founding.concentrationIndex}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "الهيكل التنظيمي: الموظفون والتكلفة الشهرية وإدارة بلا رئيس" : "Org structure: staff, monthly cost and the headless department"}</dt><dd>{org.totalStaff} — {fmt(org.monthlyCostCents / 100)} — {org.headlessDepartmentIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "موجز القيادة بقواعد معلنة: النمو والهامش وأشهر تغطية النقد" : "Rule-based executive brief: growth, margin and cash runway months"}</dt><dd>{brief.revenueGrowthPct}% / {brief.netMarginPct}% / {brief.cashRunwayMonths}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "العملاء والموردون والبنك: المتأخر، والمستحق خلال أسبوع، وهامش التسهيل" : "Customers, suppliers and bank: overdue, due within a week, facility headroom"}</dt><dd>{fmt(counterparties.overdueReceivablesCents / 100)} / {fmt(counterparties.payablesDueWithinWeekCents / 100)} / {fmt(counterparties.facilityHeadroomCents / 100)}</dd></div>
          {crisis ? (
            <div className="flex justify-between text-gold"><dt>{ar ? "الأزمة من نقد افتتاحي 50 ألفاً: شهر كسر النقد وفجوة التمويل" : "Crisis from 50k opening cash: cash-breach month and funding gap"}</dt><dd>{crisis.cashBreachMonth ?? (ar ? "لا كسر" : "no breach")} — {fmt(crisis.fundingGapCents / 100)}</dd></div>
          ) : (
            <p className="text-sm text-cream/60">{ar ? "تحقق من المدخلات: يجب أن يكون انخفاض الإيراد بين 0% و100%." : "Check your inputs: the revenue drop must be between 0% and 100%."}</p>
          )}
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة داخل الشركة الافتراضية، وليست تأسيساً حقيقياً ولا قراراً من مساعدك الذكي: موجز القيادة قواعد محددة على مدخلات محددة، وإدارة بلا رئيس مسمّى تُبطل سلامة الهيكل، وعميل يتجاوز حد ائتمانه يُسمّى صراحة." : "A labelled training simulation inside the virtual company, not a real incorporation or a decision by your smart assistant: the executive brief is stated rules over stated inputs, a department without a named head invalidates the structure, and a customer beyond their credit limit is named explicitly."}</p>
      </Card>

      <Card title={ar ? "المكتب الافتراضي: المرفقات والأرشفة والتقويم والمهام والمشروعات" : "Virtual office: attachments, archiving, calendar, tasks and projects"}>
        <div className="grid gap-3 md:grid-cols-2">
          <Num label={ar ? "الحد الأدنى للفاصل بين الاجتماعات (دقائق)" : "Minimum buffer between meetings (minutes)"} value={bufferMinutes} onChange={setBufferMinutes} />
        </div>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "حزمة مرفقات من 5 ملفات: المقبول والمرفوض وحجم المقبول" : "Five-file attachment package: accepted, rejected and accepted size"}</dt><dd>{attachments.acceptedIds.length} / {attachments.rejectedIds.length} — {fmt(attachments.acceptedBytes / 1_000_000)} MB</dd></div>
          <div className="flex justify-between"><dt>{ar ? "الأرشفة حتى 2026-12-18: مؤهل للإتلاف، ومحتجَز قانونياً، وأقرب انتهاء احتفاظ قادم" : "Archive as of 2026-12-18: eligible for disposal, on legal hold, next retention expiry"}</dt><dd>{archive.eligibleForDisposalIds.length} / {archive.heldPastRetentionIds.length} — {archive.nextDisposalDate}</dd></div>
          {calendar ? (
            <div className="flex justify-between"><dt>{ar ? "التقويم: التعارضات، ومخالفات الفاصل، وانشغال الحاضر الأول، وأطول فراغ" : "Calendar: conflicts, buffer breaches, first attendee busy minutes, longest free gap"}</dt><dd>{calendar.conflictPairs.length} / {calendar.bufferViolations.length} — {calendar.busyMinutesByAttendee.a} — {calendar.longestFreeGapMinutes}</dd></div>
          ) : (
            <p className="text-sm text-cream/60">{ar ? "تحقق من المدخلات: يجب ألا يكون الفاصل سالباً." : "Check your inputs: the buffer must not be negative."}</p>
          )}
          <div className="flex justify-between text-gold"><dt>{ar ? "المشروع: مدة المسار الحرج، والمهام الحرجة، والتقدم الموزون، والمتأخر" : "Project: critical-path days, critical tasks, weighted progress, overdue"}</dt><dd>{project.projectDurationDays} — {project.criticalTaskIds.join(", ")} — {project.progressPct}% — {project.overdueTaskIds.join(", ")}</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة داخل المكتب الافتراضي، وليست إرسالاً أو أرشفة أو جدولة حقيقية: المرفق غير المفحوص أو المصاب يُرفض ولا يُفترض آمناً، والمستند المحتجَز قانونياً لا يصبح مؤهلاً للإتلاف مهما قدم، ودورة الاعتماد بين المهام تُبطل الجدولة وتُسمّى صراحة." : "A labelled training simulation inside the virtual office, not real sending, archiving or scheduling: an unscanned or infected attachment is refused and never assumed safe, a document on legal hold never becomes eligible for disposal however old it is, and a task dependency cycle invalidates the schedule and is named explicitly."}</p>
      </Card>


      <Card title={ar ? "النتائج المهنية: السيرة والمقابلة والمسار وتقييم الأداء" : "Career outcomes: CV, interview, career path and performance"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "سيرة ذاتية كاملة الأقسام: مطابقة المهارات والدرجة وفجوة ERP الحرجة" : "Complete-section CV: skill match, score and the critical ERP gap"}</dt><dd>{cv.skillMatchPct}% — {cv.scorePct}% — {cv.criticalGapSkillIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "مقابلة موزونة: الإجمالي وأضعف معيار وإجابات STAR الكاملة" : "Weighted interview: total, weakest criterion and complete STAR answers"}</dt><dd>{interview.totalPct}% — {interview.weakestCriterionId} — {interview.starCompleteAnswers}/{interview.starTotalAnswers}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "المسار من محاسب إلى محاسب أول: الجاهزية وأشهر إغلاق الفجوات بالتوازي" : "Accountant to senior: readiness and months to close gaps in parallel"}</dt><dd>{careerPath.readinessPct}% — {careerPath.estimatedMonthsToNextLevel}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "تقييم الأداء: الدرجة والتقدير والاتجاه عن الفترة السابقة" : "Performance: score, rating and trend versus the previous period"}</dt><dd>{performance.scorePct}% — {performance.rating} — +{performance.trendPoints}</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة بقواعد محددة، وليست قرار توظيف أو ترقية حقيقياً ولا تقييماً معتمداً: فجوة مهارة حرجة تحجب جاهزية السيرة مهما ارتفعت الدرجة، ودرجة أخلاقيات دون 60 تحجب اجتياز المقابلة، ولا يُتخطى مستوى مهني، ومؤشر أداء دون 60 يفرض خطة تحسين." : "A labelled training simulation with stated rules, not a real hiring or promotion decision or an accredited assessment: a critical skill gap blocks CV readiness however high the score, an ethics score below 60 blocks passing the interview, no career level is skipped, and a KPI below 60 forces an improvement plan."}</p>
      </Card>

      <Card title={ar ? "محرك التعلم: التشخيص وإعادة التدريب والاختبار التكيفي وبوابة المحتوى" : "Learning engine: diagnostic, retraining, adaptive test and content gate"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "تشخيص أربعة مواضيع: الإتقان الموزون وموضوع البدء والمحجوب بمتطلب سابق" : "Four-topic diagnostic: weighted mastery, start topic and prerequisite-blocked topic"}</dt><dd>{diagnosis.overallPct}% — {diagnosis.startTopicId} — {diagnosis.blockedTopicIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "إعادة التدريب: السبب الغالب والمواضيع المُجازة وما زال قيد التدريب" : "Retraining: dominant cause, cleared topics and topics still in training"}</dt><dd>{retraining.dominantCause} — {retraining.clearedTopicIds.length} — {retraining.stillTrainingTopicIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "اختبار تكيفي من المستوى 2: المستوى النهائي والدقة والحالة الجديدة التالية" : "Adaptive test from level 2: final level, accuracy and the next new case"}</dt><dd>{adaptive.finalLevel} — {adaptive.accuracyPct}% — {adaptive.nextItemId}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "بوابة جودة وحدة تدّعي النشر: الاكتمال وعدد الفجوات وحالة النشر المُبلَّغة" : "Quality gate on a unit claiming publication: completeness, gap count and reported state"}</dt><dd>{contentGate.completenessPct}% — {contentGate.gaps.length} — {contentGate.reportedPublished ? (ar ? "منشورة" : "published") : (ar ? "غير منشورة" : "not published")}</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "قواعد معلنة قابلة للفحص، وليست تشخيصاً معتمداً ولا نشراً فعلياً: تشخيص بأقل من عشر إجابات غير حاسم، وموضوع محجوب بمتطلب سابق لا يبدأ، ولا يُجاز موضوع إلا بثلاث حالات جديدة صحيحة متتالية بعد شرح كل خطأ، ولا تتكرر حالة في الاختبار التكيفي، ووحدة تدّعي النشر وتفشل في أي بوابة تُبلَّغ غير منشورة. الفيديو المخطط يبقى مخططاً غير منشور حتى يجتاز بوابته." : "Stated, checkable rules, not an accredited diagnosis or real publication: a diagnostic under ten answers is inconclusive, a prerequisite-blocked topic cannot start, a topic clears only after three consecutive correct new cases once every error is explained, no adaptive case repeats, and a unit claiming publication that fails any gate reports as not published. A planned video stays planned, not published, until it passes its gate."}</p>
      </Card>

      <Card title={ar ? "التعيين والاستقلالية وجواز الخبرة وبوابة الكفاءات والتوصيات" : "Placement, independence, experience passport, talent portal and recommendations"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "تعيين افتراضي لمقعدين: المُعيَّنون وقائمة الانتظار وأعلى درجة" : "Virtual placement, two seats: placed, waitlist and top score"}</dt><dd>{placement.placedIds.join(", ")} — {placement.waitlistIds.join(", ")} — {placement.scorePctByCandidate.b}%</dd></div>
          <div className="flex justify-between"><dt>{ar ? "الاستقلالية والكفاءة العملية والمستوى" : "Independence, practical competence and level"}</dt><dd>{independence.autonomyPct}% — {independence.practicalCompetencePct}% — {independence.level}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "جواز الخبرة: التغطية والساعات الموثقة والكفاءة الناقصة" : "Experience passport: coverage, verified hours and missing competency"}</dt><dd>{passport.coveragePct}% — {passport.verifiedHours} — {passport.missingCompetencyIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "بوابة الكفاءات: القائمة المختصرة المجهولة وسبب استبعاد الأقوى" : "Talent portal: anonymous shortlist and why the strongest was excluded"}</dt><dd>{talent.shortlistIds.join(", ")} — {talent.exclusionReasonsByCandidate.p3.join(", ")}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "التوصيات الشخصية: الجاهزية والخطوة التالية وأسابيع الإغلاق بالتوازي" : "Personal recommendations: readiness, next action and parallel weeks"}</dt><dd>{recommendation.readinessPct}% — {recommendation.nextActionSkillId} — {recommendation.parallelWeeks}</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة بقواعد محددة، وليست تعييناً أو اعتماداً أو تواصلاً حقيقياً: حد أدنى فاشل في مهارة أو إتقان يحجب التعيين مهما ارتفعت الدرجة، ومهمة حرجة بمساعدة تحجب وصف الاستقلالية، وجواز الخبرة يحتسب الموثق غير المنتهي فريد الدليل فقط، وبوابة الكفاءات تعرض معرفات مجهولة بموافقة سارية فقط والتواصل عبر المنصة، والتوصية تتبع الفجوة المقاسة ومتطلباتها السابقة." : "A labelled training simulation with stated rules, not a real appointment, accreditation or contact: a failed skill or mastery minimum blocks placement however high the score, a critical task done with help blocks the autonomous label, the passport counts only verified unexpired unique-evidence entries, the talent portal shows anonymous ids only under valid consent with contact through the platform, and recommendations follow the measured gap and its prerequisites."}</p>
      </Card>


      <Card title={ar ? "الأكاديميات والتعليم متعدد الوسائط والتدريب داخل الشركة" : "Academies, multimodal learning and in-company training"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "خمس أكاديميات: الوحدات والمهام المقيمة والعناصر الحرجة" : "Five academies: units, graded items and critical items"}</dt><dd>{academyCatalogue.unitCount} — {academyCatalogue.gradedItemCount} — {academyCatalogue.criticalItemCount}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "وحدة ضريبة شركات الإمارات بإجابات صحيحة ومتطلب سابق ناقص: الدرجة والاجتياز" : "UAE corporate-tax unit, correct answers, prerequisite missing: score and pass"}</dt><dd>{academyUnit.scorePct}% — {academyUnit.passed ? (ar ? "مجتازة" : "passed") : (ar ? "غير مجتازة" : "not passed")} — {academyUnit.blockedByPrerequisiteIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "درس صوت ونص ورسوم بلا ترجمة مرئية: الاكتمال والقناة الناقصة وحالة الفيديو" : "Voice, text and visual lesson without captions: completeness, missing channel and video state"}</dt><dd>{multimodal.completenessPct}% — {multimodal.missingChannels.join(", ")} — {multimodal.videoState === "planned" ? (ar ? "مخطط، غير منشور بعد" : "planned, not yet published") : multimodal.videoState}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "تدريب داخل الشركة الافتراضية: ساعات موقعة من مرشد ونسبة الإكمال" : "In-company training: mentor-signed hours and completion"}</dt><dd>{inCompany.signedHours}/{inCompany.totalHours} — {inCompany.completionPct}%</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "قواعد معلنة قابلة للفحص بمفاتيح إجابة محسوبة ومتحقق منها، وليست مؤهلاً معتمداً: وحدة محجوبة بمتطلب سابق لا تُحتسب مهما بلغت درجتها، وعنصر حرج خاطئ يحجب الاجتياز، ودرس تنقصه قناة لا يُنشر، والفيديو المخطط يبقى مخططاً غير منشور بعد، ودورة تدريب بلا توقيع مرشد مسمّى أو بمهمة حرجة راسبة لا تُحتسب ساعاتها. مساعدك الذكي يشرح، والمفتاح المتحقق منه يحكم." : "Stated, checkable rules with hand-computed verified answer keys, not an accredited qualification: a prerequisite-blocked unit never counts however high its score, a wrong critical item blocks passing, a lesson missing a channel is not published, a planned video stays planned and not yet published, and a rotation without a named mentor sign-off or with a failed critical task never counts its hours. Your smart assistant explains; the verified key decides."}</p>
      </Card>


      <Card title={ar ? "البوابات المؤسسية: العزل والمجموعات والبرامج والأثر والشراكات" : "Institutional portals: isolation, cohorts, programmes, impact and partnerships"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "بوابة جامعة بأربعة مقاعد: الأعضاء الظاهرون والمستبعد الأجنبي واستغلال المقاعد" : "University portal, four seats: visible members, excluded foreign member and seat use"}</dt><dd>{uniPortal.visibleMemberIds.length} — {uniPortal.foreignMemberIds.join(", ")} — {uniPortal.seatUtilisationPct}%</dd></div>
          <div className="flex justify-between"><dt>{ar ? "مجموعة بسعة 4: المقبولون وقائمة الانتظار ومتوسط إتقان النشطين والمعرضون للخطر" : "Cohort of capacity 4: admitted, waitlist, active mastery average and at-risk"}</dt><dd>{cohort.admittedIds.length} — {cohort.waitlistIds.join(", ")} — {cohort.avgMasteryActivePct}% — {cohort.atRiskIds.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "برنامج مخصص بميزانية 40 ساعة: الساعات المختارة والإلزامي الناقص والتجاوز" : "Customised programme, 40-hour budget: selected hours, missing mandatory and overrun"}</dt><dd>{programme.totalSelectedHours} — {programme.missingMandatoryIds.join(", ")} — +{programme.overBudgetHours}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "لوحة مؤسسية لمجموعتين: الإتقان والإكمال الموزونان بالمتدربين وحصة الخطر" : "Institution dashboard, two cohorts: learner-weighted mastery, completion and at-risk share"}</dt><dd>{instDashboard.weightedMasteryPct}% — {instDashboard.weightedCompletionPct}% — {instDashboard.atRiskSharePct}%</dd></div>
          <div className="flex justify-between"><dt>{ar ? "تقرير أثر: التخرج والتوظيف الموثق فقط ومكسب الإتقان وتكلفة الخريج" : "Impact report: graduation, verified employment only, mastery gain and cost per graduate"}</dt><dd>{impact.graduationRatePct}% — {impact.verifiedEmploymentRatePct}% — +{impact.masteryGainPoints} — {fmt((impact.costPerGraduateCents ?? 0) / 100)}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "عرض تجريبي معزول فيه سجل حقيقي وكتابة إنتاجية: العوائق والجاهزية" : "Isolated demo with a real record and a production write: blockers and readiness"}</dt><dd>{demoSandbox.blockers.join(", ")} — {demoSandbox.demoReady ? (ar ? "جاهز" : "ready") : (ar ? "غير جاهز" : "not ready")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "برنامج تأهيل خريجين بسعة 3: المؤهلون ونسبة التأهيل والتوظيف الموثق" : "Graduate programme, capacity 3: qualified, qualification rate and verified employment"}</dt><dd>{youthProgramme.qualifiedIds.join(", ")} — {youthProgramme.qualificationRatePct}% — {youthProgramme.verifiedEmploymentRatePct}%</dd></div>
          <div className="flex justify-between"><dt>{ar ? "حقيبة عرض رسمية: الاكتمال والقسم الناقص والادعاء بلا دليل والجاهزية" : "Official pitch pack: completeness, missing section, unsupported claim and readiness"}</dt><dd>{pitchPack.completenessPct}% — {pitchPack.missingSectionIds.join(", ")} — {pitchPack.unsupportedClaimIds.join(", ")} — {pitchPack.packReady ? (ar ? "جاهزة" : "ready") : (ar ? "غير جاهزة" : "not ready")}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "الشراكات في 2026-12-18: النشطة واستغلال مقاعدها وأسباب إيقاف الباقي" : "Partnerships as of 2026-12-18: active, seat use and why the rest are inactive"}</dt><dd>{partnerships.activePartnerIds.join(", ")} — {partnerships.seatUtilisationPct}% — {partnerships.inactiveReasonsByPartner.p2.join(", ")}/{partnerships.inactiveReasonsByPartner.p3.join(", ")}/{partnerships.inactiveReasonsByPartner.p4.join(", ")}</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "محاكاة تدريبية معلنة بقواعد محددة، وليست بوابة مؤسسية حقيقية ولا بيعاً مؤسسياً: عضو أو سجل من مؤسسة أخرى يُستبعد ويُسمّى، وبوابة بلا الدور المسؤول أو فوق مقاعدها المرخصة لا تُعد جاهزة، ومكرر في المجموعة يُرفض، وبرنامج ينقصه إلزامي أو متطلب سابق أو يتجاوز ميزانيته لا يُعتمد، وتقرير الأثر يحتسب التوظيف الموثق فقط ويستبعد غير الموثق صراحة، وشراكة غير موقعة أو منتهية أو بلا موافقة مشاركة بيانات ليست نشطة. مساعدك الذكي يشرح، والقاعدة المعلنة تحكم." : "A labelled training simulation with stated rules, not a real institutional portal or sale: a member or record from another institution is excluded and named, a portal without its accountable role or beyond its licensed seats is never ready, a duplicate learner is refused, a programme missing a mandatory module or prerequisite or over its hour budget is not approved, the impact report counts verified employment only and excludes the unverified explicitly, and an unsigned, expired or non-consented partnership is not active. Your smart assistant explains; the stated rule decides."}</p>
      </Card>

      <Card title={ar ? "الدفعة الكبيرة 1: المنصة والأمان والذكاء وIPSAS" : "Mega batch 1: platform, security, AI and IPSAS"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "صحة المنصة والفجوات" : "Platform health and gaps"}</dt><dd>{megaPlatform.healthPct}% — {megaPlatform.gaps.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "عزل المستأجرين وفجوات الأمان" : "Tenant isolation and security gaps"}</dt><dd>{megaSecurity.isolationPct}% — {megaSecurity.gaps.join(", ")}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "مزود الذكاء وتكلفة الخطة" : "AI provider and plan cost"}</dt><dd>{megaAi.selectedProvider} — {megaAi.totalCostCredits}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "فائض IPSAS والدرجة" : "IPSAS surplus and score"}</dt><dd>{fmt(megaIpsas.accrualSurplus)} — {megaIpsas.scorePct}%</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "قواعد معلنة قابلة للفحص: فجوة بيئة أو استعادة تمنع ادعاء الجاهزية، وكسر سلسلة التدقيق يُسمّى، وعنصر IPSAS حرج خاطئ يحجب الاجتياز. مساعدك الذكي يشرح، والقاعدة تحكم." : "Stated checkable rules: an environment or restore gap blocks readiness, a broken audit chain is named, and a wrong IPSAS critical item blocks passing. Your smart assistant explains; the rule decides."}</p>
      </Card>

      <Card title={ar ? "الدفعة الكبيرة 2: النمو والتوأم الرقمي ومركز القيادة والجاهزية" : "Mega batch 2: growth, digital twin, command center and readiness"}>
        <dl className="mt-4 space-y-1 text-cream/80 text-sm">
          <div className="flex justify-between"><dt>{ar ? "المسار المجاني والتسجيل والتفعيل" : "Free share, signup and activation"}</dt><dd>{megaGrowth.freeSharePct}% — {megaGrowth.signupPct}% — {megaGrowth.activationPct}%</dd></div>
          <div className="flex justify-between"><dt>{ar ? "توأم رقمي بصدمة إيراد 50%: النقد بعد 3 أشهر" : "Digital twin, 50% revenue shock: cash after 3 months"}</dt><dd>{fmt(megaTwin.endCash)} — {megaTwin.runwayMonths}</dd></div>
          <div className="flex justify-between"><dt>{ar ? "مركز القيادة: متوسط الصحة والأضعف" : "Command center: average health and weakest"}</dt><dd>{megaCommand.avgHealth}% — {megaCommand.weakest}</dd></div>
          <div className="flex justify-between text-gold"><dt>{ar ? "مؤشر الجاهزية لسوق العمل" : "Job-market readiness index"}</dt><dd>{megaAssistant.readinessIndex}%</dd></div>
        </dl>
        <p className="text-xs text-cream/50 mt-3">{ar ? "قواعد معلنة: الدفع يبقى مغلقاً حتى الكيان القانوني، والإحالة الذاتية مرفوضة، وصدمة الإيراد تُحسب على النقد لا على الوعود، والجاهزية موزونة بالمهارات. مساعدك الذكي يشرح، والقاعدة تحكم." : "Stated rules: payment stays off until a legal entity exists, self-referrals are refused, revenue shocks are priced in cash not promises, and readiness is skill-weighted. Your smart assistant explains; the rule decides."}</p>
      </Card>

      <div className="rounded-xl border border-gold/30 bg-gold/5 p-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-cream">{ar ? "تريد تطبيق هذه القيود داخل SAP حقيقي الشكل؟" : "Want to post these entries in a real-looking SAP?"}</p>
        <div className="flex gap-2">
          <Link to="/assessment" className="rounded-md bg-gold px-4 py-2 text-sm text-background">{ar ? "اختبر جاهزيتك" : "Check your readiness"}</Link>
          <Link to="/quick-interview" className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold">{ar ? "🎙️ مقابلة صوتية سريعة" : "🎙️ Quick voice interview"}</Link>
          <Link to="/cv-builder" className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold">{ar ? "قيّم سيرتك الذاتية" : "Score your CV"}</Link>
        </div>
      </div>
    </div>
  );
}
