// IR-01: requirements traceability is machine-enforced, not a claim.
// A requirement may only leave UNVERIFIED/DESIGNED with named evidence;
// TESTED/DEPLOYED/ACCEPTED additionally require a PR or commit reference.
// No percentage is derived from this file: counts by status are the report.
export const TRACEABILITY_STATUSES = [
  "UNVERIFIED",
  "DESIGNED",
  "IMPLEMENTED",
  "TESTED",
  "DEPLOYED",
  "ACCEPTED",
  "NOT_APPLICABLE",
] as const;
export type TraceabilityStatus = (typeof TRACEABILITY_STATUSES)[number];

export const RELEASE_SCOPES = ["pre-launch", "institutional", "future"] as const;

export interface RequirementRow {
  id: string;
  name: string;
  owner: string;
  gate: string;
  dependencies: string;
  acceptance_test: string;
  release_scope: string;
  status: string;
  evidence: string;
  commit_pr: string;
}

const COLUMNS = [
  "id", "name", "owner", "gate", "dependencies", "acceptance_test",
  "release_scope", "status", "evidence", "commit_pr",
] as const;

export function parseTraceability(tsv: string): RequirementRow[] {
  const lines = tsv.replace(/\r\n/g, "\n").replace(/\n+$/, "").split("\n");
  const header = lines[0].split("\t");
  if (header.join("\t") !== COLUMNS.join("\t")) {
    throw new Error(`traceability header mismatch: ${header.join(",")}`);
  }
  return lines.slice(1).map((line, i) => {
    const cells = line.split("\t");
    if (cells.length !== COLUMNS.length) {
      throw new Error(`traceability line ${i + 2}: ${cells.length} cells, expected ${COLUMNS.length}`);
    }
    return Object.fromEntries(COLUMNS.map((c, j) => [c, cells[j]])) as unknown as RequirementRow;
  });
}

export function validateTraceability(rows: RequirementRow[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const r of rows) {
    if (!/^ECS-S\d{2}-\d{2}$/.test(r.id)) errors.push(`${r.id}: malformed id`);
    if (ids.has(r.id)) errors.push(`${r.id}: duplicate id`);
    ids.add(r.id);
    for (const field of ["name", "owner", "gate", "dependencies", "acceptance_test"] as const) {
      if (!r[field].trim()) errors.push(`${r.id}: missing ${field}`);
    }
    if (!(RELEASE_SCOPES as readonly string[]).includes(r.release_scope)) {
      errors.push(`${r.id}: invalid release_scope ${r.release_scope}`);
    }
    if (!(TRACEABILITY_STATUSES as readonly string[]).includes(r.status)) {
      errors.push(`${r.id}: invalid status ${r.status}`);
      continue;
    }
    const claimed = !["UNVERIFIED", "DESIGNED"].includes(r.status);
    if (claimed && !r.evidence.trim()) errors.push(`${r.id}: ${r.status} without evidence`);
    if (claimed && !r.commit_pr.trim()) errors.push(`${r.id}: ${r.status} without commit_pr`);
    if (["TESTED", "DEPLOYED", "ACCEPTED"].includes(r.status) &&
        !/^(PR #\d+|[0-9a-f]{7,40})$/.test(r.commit_pr.trim())) {
      errors.push(`${r.id}: ${r.status} requires a PR or commit reference, got "${r.commit_pr}"`);
    }
    if (r.status === "NOT_APPLICABLE" && !r.evidence.trim()) {
      errors.push(`${r.id}: NOT_APPLICABLE requires a recorded reason in evidence`);
    }
  }
  for (const r of rows) {
    if (r.dependencies.trim() === "NONE") continue;
    for (const dep of r.dependencies.split(";").map((d) => d.trim())) {
      if (!ids.has(dep)) errors.push(`${r.id}: unknown dependency ${dep}`);
      if (dep === r.id) errors.push(`${r.id}: self-dependency`);
    }
  }
  return errors;
}

export function traceabilitySummary(rows: RequirementRow[]) {
  const byStatus: Record<string, number> = {};
  const byScopeStatus: Record<string, number> = {};
  for (const r of rows) {
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
    const key = `${r.release_scope}:${r.status}`;
    byScopeStatus[key] = (byScopeStatus[key] ?? 0) + 1;
  }
  const preLaunchUnresolved = rows.filter(
    (r) => r.release_scope === "pre-launch" && ["UNVERIFIED", "DESIGNED"].includes(r.status),
  ).length;
  return { total: rows.length, byStatus, byScopeStatus, preLaunchUnresolved };
}
