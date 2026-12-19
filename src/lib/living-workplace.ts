// Living workplace (Group 4): pure, deterministic rules. No I/O, no paid AI.
// Consequences carry across weeks; maker/checker/approver must be three distinct people.

export type Consequence = {
  id: string;
  amountMinor: number; // integer minor units; negative = cost
  appliesWeek: number; // first week it bites
  expiresWeek: number | null; // inclusive; null = permanent
};

export type WorkplaceState = { week: number; balanceMinor: number; applied: string[] };

export function assertWholeMinor(n: number): void {
  if (!Number.isSafeInteger(n)) throw new Error("amountMinor must be a safe integer");
}

// Advance to `targetWeek`, applying each consequence exactly once when it becomes active.
export function advanceToWeek(
  state: WorkplaceState,
  consequences: Consequence[],
  targetWeek: number,
): WorkplaceState {
  if (!Number.isInteger(targetWeek) || targetWeek < state.week)
    throw new Error("week cannot go backwards");
  let balance = state.balanceMinor;
  const applied = [...state.applied];
  for (const c of consequences) {
    assertWholeMinor(c.amountMinor);
    const active =
      targetWeek >= c.appliesWeek && (c.expiresWeek === null || targetWeek <= c.expiresWeek);
    if (active && !applied.includes(c.id)) {
      balance += c.amountMinor;
      applied.push(c.id);
    }
  }
  return { week: targetWeek, balanceMinor: balance, applied };
}

export type Decision = {
  id: string;
  makerId: string;
  checkerId: string | null;
  approverId: string | null;
  status: "pending" | "checked" | "approved" | "rejected";
};

// Returns null if allowed, otherwise the reason it is refused.
export function canAdvance(d: Decision, actorId: string, step: "check" | "approve"): string | null {
  if (step === "check") {
    if (d.status !== "pending") return "decision not pending";
    if (actorId === d.makerId) return "checker must differ from maker";
    return null;
  }
  if (d.status !== "checked") return "decision must be checked first";
  if (actorId === d.makerId || actorId === d.checkerId)
    return "approver must differ from maker and checker";
  return null;
}
