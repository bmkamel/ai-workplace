// Virtual-company foundation engines (IR-01 ECS-S05-01/02/03/05/09).
//
// Pure, deterministic training simulations: founding a multi-activity
// virtual company, validating its organisational structure, a rule-based
// chief-executive / chief-financial-officer brief, virtual customers,
// suppliers and bank facilities, and a business-crisis simulation.
// Nothing here persists, incorporates a real company, moves real money,
// or is an AI decision: the executive brief is stated rules over stated
// inputs, labelled as such on the /tools card. Money is integer cents;
// invalid input is refused with a named reason, never silently repaired.

const cents = (n: number) => Math.round(n * 100);
const pct2 = (n: number) => Math.round(n * 100) / 100;

function requireFinite(name: string, value: number) {
  if (!Number.isFinite(value)) throw new Error(`${name} must be a finite number`);
}
function requireNonNegative(name: string, value: number) {
  requireFinite(name, value);
  if (value < 0) throw new Error(`${name} must not be negative`);
}

// --- S05-01: founding a multi-activity virtual company ---------------------

export interface VirtualActivity {
  id: string;
  monthlyRevenue: number;
  monthlyDirectCost: number;
}

export interface FoundingResult {
  activityCount: number;
  monthlyRevenueCents: number;
  monthlyContributionCents: number;
  monthlyProfitCents: number;
  /** Largest activity's share of revenue, percent. */
  largestActivitySharePct: number;
  /** Herfindahl concentration of revenue shares, 0..10000. */
  concentrationIndex: number;
  /** Months the founding capital covers a monthly loss; null if profitable. */
  lossRunwayMonths: number | null;
  /** Activities whose direct cost meets or exceeds their revenue. */
  lossMakingActivityIds: string[];
}

/**
 * Founding arithmetic for a company with one or more activities.
 * Diversification is measured, not asserted: a single-activity company
 * reports 100% share and concentration 10000 however profitable it is.
 */
export function foundVirtualCompany(input: {
  capital: number;
  monthlyFixedCosts: number;
  activities: VirtualActivity[];
}): FoundingResult {
  requireFinite("capital", input.capital);
  if (input.capital <= 0) throw new Error("capital must be positive");
  requireNonNegative("monthlyFixedCosts", input.monthlyFixedCosts);
  if (input.activities.length === 0) throw new Error("at least one activity is required");
  const ids = new Set<string>();
  for (const a of input.activities) {
    if (!a.id.trim()) throw new Error("activity id must not be empty");
    if (ids.has(a.id)) throw new Error(`duplicate activity id: ${a.id}`);
    ids.add(a.id);
    requireNonNegative(`activity ${a.id} monthlyRevenue`, a.monthlyRevenue);
    requireNonNegative(`activity ${a.id} monthlyDirectCost`, a.monthlyDirectCost);
  }
  const revenue = input.activities.reduce((s, a) => s + cents(a.monthlyRevenue), 0);
  const contribution = input.activities.reduce(
    (s, a) => s + cents(a.monthlyRevenue) - cents(a.monthlyDirectCost),
    0,
  );
  const profit = contribution - cents(input.monthlyFixedCosts);
  const shares =
    revenue === 0
      ? input.activities.map(() => 0)
      : input.activities.map((a) => cents(a.monthlyRevenue) / revenue);
  return {
    activityCount: input.activities.length,
    monthlyRevenueCents: revenue,
    monthlyContributionCents: contribution,
    monthlyProfitCents: profit,
    largestActivitySharePct: pct2(Math.max(...shares) * 100),
    concentrationIndex: pct2(shares.reduce((s, x) => s + x * x, 0) * 10_000),
    lossRunwayMonths: profit < 0 ? pct2(cents(input.capital) / -profit) : null,
    lossMakingActivityIds: input.activities
      .filter((a) => cents(a.monthlyDirectCost) >= cents(a.monthlyRevenue))
      .map((a) => a.id),
  };
}

// --- S05-02: organisational structure and departments ----------------------

export interface Department {
  id: string;
  /** Parent department id, or null for a top-level department. */
  parentId: string | null;
  /** Named head, or null when the department has no head. */
  headId: string | null;
  staff: number;
  monthlyCost: number;
}

export interface OrgStructureResult {
  valid: boolean;
  /** Named structural breaches; empty only when the structure is sound. */
  violations: string[];
  departmentCount: number;
  totalStaff: number;
  monthlyCostCents: number;
  /** Deepest reporting chain, top-level department = 1. */
  layers: number;
  /** Widest span: most direct child departments under one parent. */
  widestSpan: number;
  headlessDepartmentIds: string[];
}

/**
 * A structure is valid only with unique ids, existing parents, no
 * reporting cycle, at least one top-level department, and a named head
 * for every department. Breaches are named; a broken structure is
 * reported invalid rather than partially credited.
 */
export function assessOrgStructure(departments: Department[]): OrgStructureResult {
  if (departments.length === 0) throw new Error("at least one department is required");
  const violations: string[] = [];
  const byId = new Map<string, Department>();
  for (const d of departments) {
    if (!d.id.trim()) throw new Error("department id must not be empty");
    if (byId.has(d.id)) violations.push(`duplicate department id: ${d.id}`);
    byId.set(d.id, d);
    if (!Number.isInteger(d.staff) || d.staff < 0) {
      throw new Error(`department ${d.id} staff must be a non-negative integer`);
    }
    requireNonNegative(`department ${d.id} monthlyCost`, d.monthlyCost);
  }
  for (const d of departments) {
    if (d.parentId !== null && !byId.has(d.parentId)) {
      violations.push(`${d.id}: parent department ${d.parentId} does not exist`);
    }
    if (d.parentId === d.id) violations.push(`${d.id}: department cannot be its own parent`);
  }
  if (!departments.some((d) => d.parentId === null)) {
    violations.push("no top-level department");
  }
  // Cycle-safe depth walk.
  let layers = 0;
  for (const d of departments) {
    const seen = new Set<string>([d.id]);
    let depth = 1;
    let cur = d;
    while (cur.parentId !== null && byId.has(cur.parentId)) {
      if (seen.has(cur.parentId)) {
        violations.push(`${d.id}: reporting cycle through ${cur.parentId}`);
        depth = 0;
        break;
      }
      seen.add(cur.parentId);
      depth += 1;
      cur = byId.get(cur.parentId)!;
    }
    layers = Math.max(layers, depth);
  }
  const childCount = new Map<string, number>();
  for (const d of departments) {
    if (d.parentId !== null) childCount.set(d.parentId, (childCount.get(d.parentId) ?? 0) + 1);
  }
  const headless = departments.filter((d) => !d.headId?.trim()).map((d) => d.id);
  for (const id of headless) violations.push(`${id}: no named department head`);
  return {
    valid: violations.length === 0,
    violations,
    departmentCount: departments.length,
    totalStaff: departments.reduce((s, d) => s + d.staff, 0),
    monthlyCostCents: departments.reduce((s, d) => s + cents(d.monthlyCost), 0),
    layers,
    widestSpan: childCount.size === 0 ? 0 : Math.max(...childCount.values()),
    headlessDepartmentIds: headless,
  };
}

// --- S05-03: chief executive / chief financial officer brief --------------

export interface ExecutiveBriefResult {
  revenueGrowthPct: number | null;
  netMarginPct: number | null;
  /** Months of fixed costs the cash balance covers. */
  cashRunwayMonths: number;
  /** Working capital locked in receivables net of payables, cents. */
  netWorkingCapitalCents: number;
  ceoPriority: "restore-growth" | "protect-margin" | "scale-operations";
  cfoPriority: "protect-cash" | "collect-receivables" | "fund-growth";
  /** Ordered, rule-derived directives; most severe first. */
  directives: string[];
}

/**
 * Deterministic rules, not an AI judgement: cash runway under three
 * months forces a cash directive first, negative growth forces a growth
 * directive, and a margin under 5% forces a margin directive. The card
 * labels this a rule-based simulation brief.
 */
export function executiveBrief(input: {
  monthlyRevenue: number;
  priorMonthlyRevenue: number;
  monthlyProfit: number;
  cash: number;
  monthlyFixedCosts: number;
  receivables: number;
  payables: number;
}): ExecutiveBriefResult {
  requireNonNegative("monthlyRevenue", input.monthlyRevenue);
  requireNonNegative("priorMonthlyRevenue", input.priorMonthlyRevenue);
  requireFinite("monthlyProfit", input.monthlyProfit);
  requireNonNegative("cash", input.cash);
  requireFinite("monthlyFixedCosts", input.monthlyFixedCosts);
  if (input.monthlyFixedCosts <= 0) throw new Error("monthlyFixedCosts must be positive");
  requireNonNegative("receivables", input.receivables);
  requireNonNegative("payables", input.payables);

  const growth =
    input.priorMonthlyRevenue === 0
      ? null
      : pct2(
          ((input.monthlyRevenue - input.priorMonthlyRevenue) / input.priorMonthlyRevenue) * 100,
        );
  const margin =
    input.monthlyRevenue === 0 ? null : pct2((input.monthlyProfit / input.monthlyRevenue) * 100);
  const runway = pct2(input.cash / input.monthlyFixedCosts);
  const directives: string[] = [];
  if (runway < 3) directives.push("cash-runway-under-3-months");
  if (growth !== null && growth < 0) directives.push("revenue-declining");
  if (margin !== null && margin < 5) directives.push("net-margin-under-5pct");
  if (input.receivables > input.monthlyRevenue && input.monthlyRevenue > 0) {
    directives.push("receivables-exceed-one-month-revenue");
  }
  if (directives.length === 0) directives.push("no-breach-scale-with-controls");
  return {
    revenueGrowthPct: growth,
    netMarginPct: margin,
    cashRunwayMonths: runway,
    netWorkingCapitalCents: cents(input.receivables) - cents(input.payables),
    ceoPriority:
      growth !== null && growth < 0
        ? "restore-growth"
        : margin !== null && margin < 5
          ? "protect-margin"
          : "scale-operations",
    cfoPriority:
      runway < 3
        ? "protect-cash"
        : directives.includes("receivables-exceed-one-month-revenue")
          ? "collect-receivables"
          : "fund-growth",
    directives,
  };
}

// --- S05-05: virtual customers, suppliers and bank -------------------------

export interface CounterpartyResult {
  receivablesCents: number;
  overdueReceivablesCents: number;
  overLimitCustomerIds: string[];
  /** Largest customer's share of receivables, percent. */
  largestCustomerSharePct: number;
  payablesCents: number;
  /** Payables due within seven days, cents. */
  payablesDueWithinWeekCents: number;
  bankBalanceCents: number;
  facilityHeadroomCents: number;
  /** Bank + receivables - payables, cents. */
  netPositionCents: number;
  violations: string[];
}

export function assessCounterparties(input: {
  customers: { id: string; balance: number; creditLimit: number; overdueDays: number }[];
  suppliers: { id: string; balance: number; dueInDays: number }[];
  bank: { balance: number; facilityLimit: number; drawn: number };
}): CounterpartyResult {
  const violations: string[] = [];
  const seen = new Set<string>();
  for (const c of input.customers) {
    if (seen.has(`c:${c.id}`)) violations.push(`duplicate customer id: ${c.id}`);
    seen.add(`c:${c.id}`);
    requireNonNegative(`customer ${c.id} balance`, c.balance);
    requireNonNegative(`customer ${c.id} creditLimit`, c.creditLimit);
    if (!Number.isInteger(c.overdueDays) || c.overdueDays < 0) {
      throw new Error(`customer ${c.id} overdueDays must be a non-negative integer`);
    }
  }
  for (const s of input.suppliers) {
    if (seen.has(`s:${s.id}`)) violations.push(`duplicate supplier id: ${s.id}`);
    seen.add(`s:${s.id}`);
    requireNonNegative(`supplier ${s.id} balance`, s.balance);
    if (!Number.isInteger(s.dueInDays)) {
      throw new Error(`supplier ${s.id} dueInDays must be an integer`);
    }
  }
  requireFinite("bank balance", input.bank.balance);
  requireNonNegative("bank facilityLimit", input.bank.facilityLimit);
  requireNonNegative("bank drawn", input.bank.drawn);
  if (input.bank.drawn > input.bank.facilityLimit) {
    violations.push("bank facility overdrawn beyond its limit");
  }
  const receivables = input.customers.reduce((s, c) => s + cents(c.balance), 0);
  const payables = input.suppliers.reduce((s, x) => s + cents(x.balance), 0);
  const overLimit = input.customers
    .filter((c) => cents(c.balance) > cents(c.creditLimit))
    .map((c) => c.id);
  for (const id of overLimit) violations.push(`${id}: balance exceeds credit limit`);
  return {
    receivablesCents: receivables,
    overdueReceivablesCents: input.customers
      .filter((c) => c.overdueDays > 0)
      .reduce((s, c) => s + cents(c.balance), 0),
    overLimitCustomerIds: overLimit,
    largestCustomerSharePct:
      receivables === 0
        ? 0
        : pct2((Math.max(...input.customers.map((c) => cents(c.balance))) / receivables) * 100),
    payablesCents: payables,
    payablesDueWithinWeekCents: input.suppliers
      .filter((s) => s.dueInDays <= 7)
      .reduce((s, x) => s + cents(x.balance), 0),
    bankBalanceCents: cents(input.bank.balance),
    facilityHeadroomCents: cents(input.bank.facilityLimit) - cents(input.bank.drawn),
    netPositionCents: cents(input.bank.balance) + receivables - payables,
    violations,
  };
}

// --- S05-09: business crisis simulation ------------------------------------

export interface CrisisResult {
  baselineMonthlyNetCents: number;
  crisisMonthlyNetCents: number;
  endingCashCents: number;
  /** First month cash goes negative, 1-based; null if it never does. */
  cashBreachMonth: number | null;
  /** Extra funding needed to end the crisis at zero or above, cents. */
  fundingGapCents: number;
  /** Fixed-cost cut percent that would make crisis monthly net zero. */
  fixedCostCutToBreakEvenPct: number | null;
  survivesWithoutFunding: boolean;
}

/**
 * A revenue shock and a direct-cost spike applied for a stated number of
 * months. Survival is arithmetic: ending cash at or above zero with no
 * breach month. The funding gap and the break-even cost cut are both
 * stated so the learner sees the two honest levers, not a rescue claim.
 */
export function simulateCrisis(input: {
  openingCash: number;
  monthlyRevenue: number;
  monthlyDirectCost: number;
  monthlyFixedCosts: number;
  revenueDropPct: number;
  directCostSpikePct: number;
  durationMonths: number;
}): CrisisResult {
  requireFinite("openingCash", input.openingCash);
  requireNonNegative("monthlyRevenue", input.monthlyRevenue);
  requireNonNegative("monthlyDirectCost", input.monthlyDirectCost);
  requireNonNegative("monthlyFixedCosts", input.monthlyFixedCosts);
  requireFinite("revenueDropPct", input.revenueDropPct);
  if (input.revenueDropPct < 0 || input.revenueDropPct > 100) {
    throw new Error("revenueDropPct must be between 0 and 100");
  }
  requireNonNegative("directCostSpikePct", input.directCostSpikePct);
  if (!Number.isInteger(input.durationMonths) || input.durationMonths < 1) {
    throw new Error("durationMonths must be a positive integer");
  }
  const baselineNet =
    cents(input.monthlyRevenue) - cents(input.monthlyDirectCost) - cents(input.monthlyFixedCosts);
  const crisisRevenue = Math.round(cents(input.monthlyRevenue) * (1 - input.revenueDropPct / 100));
  const crisisDirect = Math.round(
    cents(input.monthlyDirectCost) * (1 + input.directCostSpikePct / 100),
  );
  const crisisNet = crisisRevenue - crisisDirect - cents(input.monthlyFixedCosts);
  let cash = cents(input.openingCash);
  let breach: number | null = null;
  let lowest = cash;
  for (let month = 1; month <= input.durationMonths; month += 1) {
    cash += crisisNet;
    lowest = Math.min(lowest, cash);
    if (cash < 0 && breach === null) breach = month;
  }
  const fixed = cents(input.monthlyFixedCosts);
  return {
    baselineMonthlyNetCents: baselineNet,
    crisisMonthlyNetCents: crisisNet,
    endingCashCents: cash,
    cashBreachMonth: breach,
    fundingGapCents: lowest < 0 ? -lowest : 0,
    fixedCostCutToBreakEvenPct:
      crisisNet >= 0 ? 0 : fixed === 0 ? null : pct2((-crisisNet / fixed) * 100),
    survivesWithoutFunding: breach === null,
  };
}
