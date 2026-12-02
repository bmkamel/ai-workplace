export type ApprovalStatus = "pending" | "approved" | "rejected" | "escalated" | "expired";

export interface ApprovalStep {
  level: number;
  approver_role: string;
  threshold: number;
  timeout_hours: number;
}

export interface ApprovalRequest {
  id: string;
  amount: number;
  requester: string;
  description: string;
  status: ApprovalStatus;
  current_level: number;
  created_at: string;
}

export function determineApprovalChain(amount: number, steps: ApprovalStep[]): ApprovalStep[] {
  return steps.filter(s => amount >= s.threshold).sort((a, b) => a.level - b.level);
}

export function processApproval(request: ApprovalRequest, chain: ApprovalStep[], decision: "approve" | "reject", level: number): ApprovalRequest {
  if (decision === "reject") return { ...request, status: "rejected", current_level: level };
  const nextLevel = chain.find(s => s.level > level);
  if (!nextLevel) return { ...request, status: "approved", current_level: level };
  return { ...request, status: "pending", current_level: nextLevel.level };
}

export function checkExpiration(request: ApprovalRequest, chain: ApprovalStep[], hoursElapsed: number): ApprovalRequest {
  const currentStep = chain.find(s => s.level === request.current_level);
  if (!currentStep) return request;
  if (hoursElapsed > currentStep.timeout_hours) {
    const next = chain.find(s => s.level > request.current_level);
    if (next) return { ...request, status: "escalated", current_level: next.level };
    return { ...request, status: "expired" };
  }
  return request;
}

export const DEFAULT_CHAIN: ApprovalStep[] = [
  { level: 1, approver_role: "manager", threshold: 0, timeout_hours: 24 },
  { level: 2, approver_role: "director", threshold: 10000, timeout_hours: 48 },
  { level: 3, approver_role: "cfo", threshold: 50000, timeout_hours: 72 },
  { level: 4, approver_role: "ceo", threshold: 200000, timeout_hours: 96 },
];
