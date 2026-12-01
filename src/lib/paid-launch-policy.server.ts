/** Free-first launch policy. Change only after separately approved commercial release. */
export function paidLaunchApproved(): boolean {
  return false;
}

export function assertPaidLaunchApproved(): void {
  if (!paidLaunchApproved()) {
    throw new Error("New paid subscriptions are temporarily unavailable");
  }
}
