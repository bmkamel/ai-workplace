// Virtual-office operations engines (IR-01 ECS-S06-02/09/10/11).
//
// Pure, deterministic training simulations: commercial attachments and
// documents, file management and archiving with retention and legal hold,
// the work calendar and appointments, and task/project management with a
// critical path. Nothing here uploads, stores, sends, deletes or schedules
// anything real, and no scan, retention or disposal decision is claimed for
// a real organisation: stated policy over stated inputs, labelled as such
// on the /tools card. Breaches are named, never silently repaired.

const pct2 = (n: number) => Math.round(n * 100) / 100;

function requireFinite(name: string, value: number) {
  if (!Number.isFinite(value)) throw new Error(`${name} must be a finite number`);
}

// --- S06-02: attachments and commercial documents --------------------------

export interface AttachmentFile {
  id: string;
  name: string;
  sizeBytes: number;
  /** Content checksum; identical checksums are the same content twice. */
  checksum: string;
  /** Commercial document this attachment belongs to, or null if unlinked. */
  linkedDocumentId: string | null;
  scanStatus: "clean" | "pending" | "infected" | "unscanned";
}

export interface AttachmentPackageResult {
  /** True only when every file is accepted and the package fits the limit. */
  readyToSend: boolean;
  acceptedIds: string[];
  rejectedIds: string[];
  totalBytes: number;
  acceptedBytes: number;
  /** Named per-file and package-level breaches. */
  violations: string[];
}

/**
 * An attachment is accepted only when its extension is allowed, it fits the
 * per-file limit, its scan is clean (pending, infected and unscanned are
 * all refused, never assumed safe), it is linked to a commercial document,
 * and its checksum has not already appeared in the package.
 */
export function assessAttachmentPackage(input: {
  files: AttachmentFile[];
  maxFileBytes: number;
  maxTotalBytes: number;
  allowedExtensions: string[];
}): AttachmentPackageResult {
  if (input.files.length === 0) throw new Error("at least one attachment is required");
  requireFinite("maxFileBytes", input.maxFileBytes);
  requireFinite("maxTotalBytes", input.maxTotalBytes);
  if (input.maxFileBytes <= 0) throw new Error("maxFileBytes must be positive");
  if (input.maxTotalBytes <= 0) throw new Error("maxTotalBytes must be positive");
  const allowed = new Set(
    input.allowedExtensions.map((e) => e.trim().toLowerCase().replace(/^\./, "")),
  );
  if (allowed.size === 0) throw new Error("at least one allowed extension is required");

  const violations: string[] = [];
  const acceptedIds: string[] = [];
  const rejectedIds: string[] = [];
  const seenIds = new Set<string>();
  const seenChecksums = new Map<string, string>();
  let totalBytes = 0;
  let acceptedBytes = 0;

  for (const f of input.files) {
    if (!f.id.trim()) throw new Error("attachment id must not be empty");
    if (seenIds.has(f.id)) throw new Error(`duplicate attachment id: ${f.id}`);
    seenIds.add(f.id);
    if (!Number.isInteger(f.sizeBytes) || f.sizeBytes < 0) {
      throw new Error(`attachment ${f.id} sizeBytes must be a non-negative integer`);
    }
    if (!f.checksum.trim()) throw new Error(`attachment ${f.id} checksum must not be empty`);
    totalBytes += f.sizeBytes;

    const before = violations.length;
    const dot = f.name.lastIndexOf(".");
    const ext = dot > 0 ? f.name.slice(dot + 1).toLowerCase() : "";
    if (!ext || !allowed.has(ext)) {
      violations.push(`${f.id}: extension "${ext || "none"}" is not allowed`);
    }
    if (f.sizeBytes > input.maxFileBytes) {
      violations.push(`${f.id}: ${f.sizeBytes} bytes exceeds the per-file limit`);
    }
    if (f.scanStatus !== "clean") {
      violations.push(`${f.id}: scan status is ${f.scanStatus}, not clean`);
    }
    if (!f.linkedDocumentId?.trim()) {
      violations.push(`${f.id}: not linked to a commercial document`);
    }
    const firstWithChecksum = seenChecksums.get(f.checksum);
    if (firstWithChecksum) {
      violations.push(`${f.id}: duplicate content of ${firstWithChecksum} (same checksum)`);
    } else {
      seenChecksums.set(f.checksum, f.id);
    }

    if (violations.length === before) {
      acceptedIds.push(f.id);
      acceptedBytes += f.sizeBytes;
    } else {
      rejectedIds.push(f.id);
    }
  }

  if (totalBytes > input.maxTotalBytes) {
    violations.push(`package: ${totalBytes} bytes exceeds the total limit`);
  }
  return {
    readyToSend: rejectedIds.length === 0 && totalBytes <= input.maxTotalBytes,
    acceptedIds,
    rejectedIds,
    totalBytes,
    acceptedBytes,
    violations,
  };
}

// --- S06-09: file management, archiving, retention and legal hold ----------

export interface ArchiveDocument {
  id: string;
  /** ISO calendar date the document was issued, YYYY-MM-DD. */
  issuedDate: string;
  /** Whole years the document must be retained from its issue date. */
  retentionYears: number;
  /** A legal hold forbids disposal however old the document is. */
  legalHold: boolean;
  version: number;
  /** Id of the newer version replacing this one, or null. */
  supersededById: string | null;
}

export type ArchiveDisposition = "retain" | "eligible-for-disposal" | "held-past-retention";

export interface ArchiveResult {
  asOf: string;
  dispositionById: Record<string, ArchiveDisposition>;
  retentionUntilById: Record<string, string>;
  retainIds: string[];
  eligibleForDisposalIds: string[];
  heldPastRetentionIds: string[];
  supersededIds: string[];
  /** Earliest future retention expiry among retained, unheld documents. */
  nextDisposalDate: string | null;
  violations: string[];
}

function parseIsoDate(name: string, value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) throw new Error(`${name} must be a YYYY-MM-DD date`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (
    d.getUTCFullYear() !== Number(m[1]) ||
    d.getUTCMonth() !== Number(m[2]) - 1 ||
    d.getUTCDate() !== Number(m[3])
  ) {
    throw new Error(`${name} is not a real calendar date: ${value}`);
  }
  return d;
}

function formatIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Adds whole calendar years, clamping 29 February to 28 February. */
function addYearsClamped(d: Date, years: number): Date {
  const year = d.getUTCFullYear() + years;
  const month = d.getUTCMonth();
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(d.getUTCDate(), lastDay)));
}

/**
 * Retention runs from the issue date for the stated whole years. A document
 * past retention is eligible for disposal only without a legal hold; a held
 * document past retention is named separately and never listed as eligible.
 * A superseded version still obeys its own retention clock.
 */
export function assessArchive(input: {
  documents: ArchiveDocument[];
  asOf: string;
}): ArchiveResult {
  if (input.documents.length === 0) throw new Error("at least one document is required");
  const asOf = parseIsoDate("asOf", input.asOf);
  const violations: string[] = [];
  const byId = new Map<string, ArchiveDocument>();
  for (const d of input.documents) {
    if (!d.id.trim()) throw new Error("document id must not be empty");
    if (byId.has(d.id)) violations.push(`duplicate document id: ${d.id}`);
    byId.set(d.id, d);
    if (!Number.isInteger(d.retentionYears) || d.retentionYears <= 0) {
      throw new Error(`document ${d.id} retentionYears must be a positive integer`);
    }
    if (!Number.isInteger(d.version) || d.version < 1) {
      throw new Error(`document ${d.id} version must be a positive integer`);
    }
  }

  const dispositionById: Record<string, ArchiveDisposition> = {};
  const retentionUntilById: Record<string, string> = {};
  const retainIds: string[] = [];
  const eligibleForDisposalIds: string[] = [];
  const heldPastRetentionIds: string[] = [];
  const supersededIds: string[] = [];
  let nextDisposal: Date | null = null;

  for (const d of input.documents) {
    const issued = parseIsoDate(`document ${d.id} issuedDate`, d.issuedDate);
    if (issued.getTime() > asOf.getTime()) {
      violations.push(`${d.id}: issued after the as-of date`);
    }
    if (d.supersededById !== null) {
      supersededIds.push(d.id);
      if (d.supersededById === d.id) {
        violations.push(`${d.id}: document cannot supersede itself`);
      } else if (!byId.has(d.supersededById)) {
        violations.push(`${d.id}: superseding document ${d.supersededById} does not exist`);
      }
    }
    const until = addYearsClamped(issued, d.retentionYears);
    retentionUntilById[d.id] = formatIsoDate(until);
    const expired = asOf.getTime() >= until.getTime();
    if (expired && d.legalHold) {
      dispositionById[d.id] = "held-past-retention";
      heldPastRetentionIds.push(d.id);
    } else if (expired) {
      dispositionById[d.id] = "eligible-for-disposal";
      eligibleForDisposalIds.push(d.id);
    } else {
      dispositionById[d.id] = "retain";
      retainIds.push(d.id);
      if (!d.legalHold && (nextDisposal === null || until.getTime() < nextDisposal.getTime())) {
        nextDisposal = until;
      }
    }
  }

  return {
    asOf: input.asOf,
    dispositionById,
    retentionUntilById,
    retainIds,
    eligibleForDisposalIds,
    heldPastRetentionIds,
    supersededIds,
    nextDisposalDate: nextDisposal === null ? null : formatIsoDate(nextDisposal),
    violations,
  };
}

// --- S06-10: work calendar and appointments --------------------------------

export interface CalendarEvent {
  id: string;
  attendeeIds: string[];
  /** ISO date-time in UTC, for example 2026-12-21T09:00:00Z. */
  start: string;
  end: string;
}

export interface CalendarResult {
  /** Overlapping event pairs sharing at least one attendee, "a|b" sorted. */
  conflictPairs: string[];
  /** Events starting or ending outside the stated working window. */
  outsideWorkingHoursIds: string[];
  /** Consecutive events for one attendee closer than the buffer. */
  bufferViolations: string[];
  /** Union of busy minutes per attendee; overlaps are never double-counted. */
  busyMinutesByAttendee: Record<string, number>;
  /** Longest free gap for the focus attendee inside the stated window. */
  longestFreeGapMinutes: number;
}

function parseIsoDateTime(name: string, value: string): number {
  const t = Date.parse(value);
  if (!Number.isFinite(t)) throw new Error(`${name} must be an ISO date-time`);
  return t;
}

/**
 * Conflicts, working-hours breaches and missing buffers are named per
 * attendee. Busy time is the union of an attendee's events, so a double
 * booking never inflates the total, and the longest free gap is measured
 * inside the stated window only.
 */
export function assessCalendar(input: {
  events: CalendarEvent[];
  workingStartHourUtc: number;
  workingEndHourUtc: number;
  minBufferMinutes: number;
  focusAttendeeId: string;
  windowStart: string;
  windowEnd: string;
}): CalendarResult {
  if (input.events.length === 0) throw new Error("at least one event is required");
  for (const [name, hour] of [
    ["workingStartHourUtc", input.workingStartHourUtc],
    ["workingEndHourUtc", input.workingEndHourUtc],
  ] as const) {
    if (!Number.isInteger(hour) || hour < 0 || hour > 24) {
      throw new Error(`${name} must be an integer hour 0..24`);
    }
  }
  if (input.workingEndHourUtc <= input.workingStartHourUtc) {
    throw new Error("workingEndHourUtc must be after workingStartHourUtc");
  }
  requireFinite("minBufferMinutes", input.minBufferMinutes);
  if (input.minBufferMinutes < 0) throw new Error("minBufferMinutes must not be negative");
  const windowStart = parseIsoDateTime("windowStart", input.windowStart);
  const windowEnd = parseIsoDateTime("windowEnd", input.windowEnd);
  if (windowEnd <= windowStart) throw new Error("windowEnd must be after windowStart");

  const parsed = input.events.map((e) => {
    if (!e.id.trim()) throw new Error("event id must not be empty");
    if (e.attendeeIds.length === 0) throw new Error(`event ${e.id} needs at least one attendee`);
    const start = parseIsoDateTime(`event ${e.id} start`, e.start);
    const end = parseIsoDateTime(`event ${e.id} end`, e.end);
    if (end <= start) throw new Error(`event ${e.id} must end after it starts`);
    return { ...e, startMs: start, endMs: end };
  });
  const ids = new Set<string>();
  for (const e of parsed) {
    if (ids.has(e.id)) throw new Error(`duplicate event id: ${e.id}`);
    ids.add(e.id);
  }

  const conflictPairs = new Set<string>();
  for (let i = 0; i < parsed.length; i++) {
    for (let j = i + 1; j < parsed.length; j++) {
      const a = parsed[i];
      const b = parsed[j];
      const overlaps = a.startMs < b.endMs && b.startMs < a.endMs;
      const sharesAttendee = a.attendeeIds.some((x) => b.attendeeIds.includes(x));
      if (overlaps && sharesAttendee) {
        conflictPairs.add([a.id, b.id].sort().join("|"));
      }
    }
  }

  const outsideWorkingHoursIds = parsed
    .filter((e) => {
      const dayStart = new Date(e.startMs);
      dayStart.setUTCHours(0, 0, 0, 0);
      const workStart = dayStart.getTime() + input.workingStartHourUtc * 3_600_000;
      const workEnd = dayStart.getTime() + input.workingEndHourUtc * 3_600_000;
      return e.startMs < workStart || e.endMs > workEnd;
    })
    .map((e) => e.id);

  const byAttendee = new Map<string, typeof parsed>();
  for (const e of parsed) {
    for (const attendee of e.attendeeIds) {
      const list = byAttendee.get(attendee) ?? [];
      list.push(e);
      byAttendee.set(attendee, list);
    }
  }

  const bufferViolations: string[] = [];
  const busyMinutesByAttendee: Record<string, number> = {};
  for (const [attendee, list] of byAttendee) {
    const sorted = [...list].sort((a, b) => a.startMs - b.startMs || a.id.localeCompare(b.id));
    for (let i = 1; i < sorted.length; i++) {
      const gapMinutes = (sorted[i].startMs - sorted[i - 1].endMs) / 60_000;
      if (gapMinutes >= 0 && gapMinutes < input.minBufferMinutes) {
        bufferViolations.push(
          `${attendee}: ${sorted[i - 1].id}->${sorted[i].id} gap ${gapMinutes}m < buffer ${input.minBufferMinutes}m`,
        );
      }
    }
    let busyMs = 0;
    let unionStart = sorted[0].startMs;
    let unionEnd = sorted[0].endMs;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].startMs <= unionEnd) {
        unionEnd = Math.max(unionEnd, sorted[i].endMs);
      } else {
        busyMs += unionEnd - unionStart;
        unionStart = sorted[i].startMs;
        unionEnd = sorted[i].endMs;
      }
    }
    busyMs += unionEnd - unionStart;
    busyMinutesByAttendee[attendee] = busyMs / 60_000;
  }

  const focus = (byAttendee.get(input.focusAttendeeId) ?? [])
    .map((e) => ({
      start: Math.max(e.startMs, windowStart),
      end: Math.min(e.endMs, windowEnd),
    }))
    .filter((e) => e.end > e.start)
    .sort((a, b) => a.start - b.start);
  let longestFreeMs = 0;
  let cursor = windowStart;
  for (const e of focus) {
    if (e.start > cursor) longestFreeMs = Math.max(longestFreeMs, e.start - cursor);
    cursor = Math.max(cursor, e.end);
  }
  longestFreeMs = Math.max(longestFreeMs, windowEnd - cursor);

  return {
    conflictPairs: [...conflictPairs].sort(),
    outsideWorkingHoursIds,
    bufferViolations: bufferViolations.sort(),
    busyMinutesByAttendee,
    longestFreeGapMinutes: longestFreeMs / 60_000,
  };
}

// --- S06-11: tasks and project management ----------------------------------

export interface ProjectTask {
  id: string;
  durationDays: number;
  dependsOn: string[];
  ownerId: string | null;
  percentComplete: number;
  /** Planned due day counted from project day 0, or null. */
  dueDay: number | null;
}

export interface ProjectPlanResult {
  valid: boolean;
  violations: string[];
  /** Critical-path length in days; null when the plan is invalid. */
  projectDurationDays: number | null;
  criticalTaskIds: string[];
  slackByTaskId: Record<string, number>;
  earliestFinishByTaskId: Record<string, number>;
  /** Duration-weighted completion, percent. */
  progressPct: number;
  overdueTaskIds: string[];
  /** Incomplete tasks still waiting on an incomplete dependency. */
  waitingTaskIds: string[];
  unassignedTaskIds: string[];
}

/**
 * Critical path by forward and backward pass over the dependency graph:
 * zero-slack tasks are critical, a dependency cycle invalidates the plan
 * and is named rather than partially scheduled, progress is weighted by
 * duration, and a task started before its dependency finished is a named
 * breach however far along it claims to be.
 */
export function assessProjectPlan(input: {
  tasks: ProjectTask[];
  todayDay: number;
}): ProjectPlanResult {
  if (input.tasks.length === 0) throw new Error("at least one task is required");
  if (!Number.isInteger(input.todayDay) || input.todayDay < 0) {
    throw new Error("todayDay must be a non-negative integer");
  }
  const violations: string[] = [];
  const byId = new Map<string, ProjectTask>();
  for (const t of input.tasks) {
    if (!t.id.trim()) throw new Error("task id must not be empty");
    if (byId.has(t.id)) violations.push(`duplicate task id: ${t.id}`);
    byId.set(t.id, t);
    requireFinite(`task ${t.id} durationDays`, t.durationDays);
    if (t.durationDays <= 0) throw new Error(`task ${t.id} durationDays must be positive`);
    requireFinite(`task ${t.id} percentComplete`, t.percentComplete);
    if (t.percentComplete < 0 || t.percentComplete > 100) {
      throw new Error(`task ${t.id} percentComplete must be 0..100`);
    }
    if (t.dueDay !== null && (!Number.isInteger(t.dueDay) || t.dueDay < 0)) {
      throw new Error(`task ${t.id} dueDay must be a non-negative integer or null`);
    }
    for (const dep of t.dependsOn) {
      if (dep === t.id) violations.push(`${t.id}: task cannot depend on itself`);
    }
  }
  for (const t of input.tasks) {
    for (const dep of t.dependsOn) {
      if (!byId.has(dep)) violations.push(`${t.id}: dependency ${dep} does not exist`);
    }
    if (
      t.percentComplete > 0 &&
      t.dependsOn.some((dep) => byId.has(dep) && byId.get(dep)!.percentComplete < 100)
    ) {
      violations.push(`${t.id}: started before a dependency is complete`);
    }
  }

  const totalDuration = input.tasks.reduce((s, t) => s + t.durationDays, 0);
  const progressPct = pct2(
    input.tasks.reduce((s, t) => s + t.durationDays * t.percentComplete, 0) / totalDuration,
  );
  const overdueTaskIds = input.tasks
    .filter((t) => t.dueDay !== null && t.dueDay < input.todayDay && t.percentComplete < 100)
    .map((t) => t.id);
  const waitingTaskIds = input.tasks
    .filter(
      (t) =>
        t.percentComplete < 100 &&
        t.dependsOn.some((dep) => byId.has(dep) && byId.get(dep)!.percentComplete < 100),
    )
    .map((t) => t.id);
  const unassignedTaskIds = input.tasks.filter((t) => !t.ownerId?.trim()).map((t) => t.id);

  // Cycle detection by depth-first walk; a cycle invalidates scheduling.
  const state = new Map<string, "visiting" | "done">();
  let cycle: string[] | null = null;
  const visit = (id: string, path: string[]) => {
    if (cycle) return;
    state.set(id, "visiting");
    for (const dep of byId.get(id)?.dependsOn ?? []) {
      if (!byId.has(dep)) continue;
      if (state.get(dep) === "visiting") {
        cycle = [...path.slice(path.indexOf(dep)), dep];
        return;
      }
      if (!state.has(dep)) visit(dep, [...path, dep]);
      if (cycle) return;
    }
    state.set(id, "done");
  };
  for (const t of input.tasks) {
    if (!state.has(t.id)) visit(t.id, [t.id]);
    if (cycle) break;
  }
  if (cycle) violations.push(`dependency cycle: ${(cycle as string[]).join(" -> ")}`);

  const structural = violations.some(
    (v) =>
      v.startsWith("duplicate task id") ||
      v.includes("does not exist") ||
      v.includes("cannot depend on itself") ||
      v.startsWith("dependency cycle"),
  );
  if (structural) {
    return {
      valid: false,
      violations,
      projectDurationDays: null,
      criticalTaskIds: [],
      slackByTaskId: {},
      earliestFinishByTaskId: {},
      progressPct,
      overdueTaskIds,
      waitingTaskIds,
      unassignedTaskIds,
    };
  }

  const earliestStart = new Map<string, number>();
  const earliestFinish = new Map<string, number>();
  const finishOf = (id: string): number => {
    const cached = earliestFinish.get(id);
    if (cached !== undefined) return cached;
    const t = byId.get(id)!;
    const start = t.dependsOn.length === 0 ? 0 : Math.max(...t.dependsOn.map(finishOf));
    earliestStart.set(id, start);
    const finish = start + t.durationDays;
    earliestFinish.set(id, finish);
    return finish;
  };
  for (const t of input.tasks) finishOf(t.id);
  const duration = Math.max(...earliestFinish.values());

  const successors = new Map<string, string[]>();
  for (const t of input.tasks) {
    for (const dep of t.dependsOn) {
      const list = successors.get(dep) ?? [];
      list.push(t.id);
      successors.set(dep, list);
    }
  }
  const latestStart = new Map<string, number>();
  const latestStartOf = (id: string): number => {
    const cached = latestStart.get(id);
    if (cached !== undefined) return cached;
    const t = byId.get(id)!;
    const succ = successors.get(id) ?? [];
    const latestFinish =
      succ.length === 0 ? duration : Math.min(...succ.map((s) => latestStartOf(s)));
    const start = latestFinish - t.durationDays;
    latestStart.set(id, start);
    return start;
  };
  const slackByTaskId: Record<string, number> = {};
  const criticalTaskIds: string[] = [];
  for (const t of input.tasks) {
    const slack = pct2(latestStartOf(t.id) - earliestStart.get(t.id)!);
    slackByTaskId[t.id] = slack;
    if (slack === 0) criticalTaskIds.push(t.id);
  }

  return {
    valid: violations.length === 0,
    violations,
    projectDurationDays: duration,
    criticalTaskIds,
    slackByTaskId,
    earliestFinishByTaskId: Object.fromEntries(earliestFinish),
    progressPct,
    overdueTaskIds,
    waitingTaskIds,
    unassignedTaskIds,
  };
}
