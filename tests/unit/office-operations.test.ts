import { describe, expect, it } from "vitest";
import {
  assessArchive,
  assessAttachmentPackage,
  assessCalendar,
  assessProjectPlan,
} from "@/lib/office-operations";

// Hand-computed oracles for IR-01 ECS-S06-02/09/10/11. Every expected
// figure below is worked by hand in the comment, never copied from output.

describe("S06-02 attachments and commercial documents", () => {
  it("duplicate, infected executable and oversize pending scan are each named and refused", () => {
    const r = assessAttachmentPackage({
      maxFileBytes: 10_000_000,
      maxTotalBytes: 25_000_000,
      allowedExtensions: ["pdf", "docx", "xlsx"],
      files: [
        { id: "invoice", name: "invoice.pdf", sizeBytes: 2_000_000, checksum: "aaa", linkedDocumentId: "INV-1", scanStatus: "clean" },
        { id: "contract", name: "contract.docx", sizeBytes: 3_000_000, checksum: "bbb", linkedDocumentId: "CON-1", scanStatus: "clean" },
        { id: "invoice-copy", name: "invoice-copy.pdf", sizeBytes: 2_000_000, checksum: "aaa", linkedDocumentId: "INV-1", scanStatus: "clean" },
        { id: "setup", name: "setup.exe", sizeBytes: 500_000, checksum: "ccc", linkedDocumentId: null, scanStatus: "infected" },
        { id: "scan", name: "scan.pdf", sizeBytes: 12_000_000, checksum: "ddd", linkedDocumentId: "INV-2", scanStatus: "pending" },
      ],
    });
    // Total 2+3+2+0.5+12 = 19.5 MB; only invoice + contract accepted = 5 MB.
    expect(r.totalBytes).toBe(19_500_000);
    expect(r.acceptedBytes).toBe(5_000_000);
    expect(r.acceptedIds).toEqual(["invoice", "contract"]);
    expect(r.rejectedIds).toEqual(["invoice-copy", "setup", "scan"]);
    expect(r.readyToSend).toBe(false);
    // 1 duplicate + 3 for setup (extension, infected, unlinked)
    // + 2 for scan (oversize, pending) = 6 named breaches.
    expect(r.violations).toHaveLength(6);
    expect(r.violations.some((v) => v.includes("duplicate content of invoice"))).toBe(true);
    expect(r.violations.some((v) => v.includes("setup: scan status is infected"))).toBe(true);
  });

  it("a clean linked package inside both limits is ready; the total limit alone can block it", () => {
    const files = [
      { id: "a", name: "a.pdf", sizeBytes: 8_000_000, checksum: "a1", linkedDocumentId: "D1", scanStatus: "clean" as const },
      { id: "b", name: "b.xlsx", sizeBytes: 8_000_000, checksum: "b1", linkedDocumentId: "D1", scanStatus: "clean" as const },
    ];
    const fits = assessAttachmentPackage({
      files, maxFileBytes: 10_000_000, maxTotalBytes: 20_000_000, allowedExtensions: [".PDF", "xlsx"],
    });
    expect(fits.readyToSend).toBe(true); // 16 MB total, both clean and linked
    expect(fits.violations).toEqual([]);

    const tooBig = assessAttachmentPackage({
      files, maxFileBytes: 10_000_000, maxTotalBytes: 10_000_000, allowedExtensions: ["pdf", "xlsx"],
    });
    expect(tooBig.acceptedIds).toEqual(["a", "b"]); // each file is fine alone
    expect(tooBig.readyToSend).toBe(false); // 16 MB package over a 10 MB limit
    expect(tooBig.violations).toEqual(["package: 16000000 bytes exceeds the total limit"]);
  });

  it("unscanned is refused, never assumed safe; empty packages and bad sizes throw", () => {
    const r = assessAttachmentPackage({
      maxFileBytes: 1_000, maxTotalBytes: 1_000, allowedExtensions: ["pdf"],
      files: [{ id: "x", name: "x.pdf", sizeBytes: 10, checksum: "x1", linkedDocumentId: "D", scanStatus: "unscanned" }],
    });
    expect(r.rejectedIds).toEqual(["x"]);
    expect(() =>
      assessAttachmentPackage({ files: [], maxFileBytes: 1, maxTotalBytes: 1, allowedExtensions: ["pdf"] }),
    ).toThrow();
    expect(() =>
      assessAttachmentPackage({
        maxFileBytes: 1, maxTotalBytes: 1, allowedExtensions: ["pdf"],
        files: [{ id: "x", name: "x.pdf", sizeBytes: -1, checksum: "x1", linkedDocumentId: "D", scanStatus: "clean" }],
      }),
    ).toThrow();
  });
});

describe("S06-09 file management, archiving, retention and legal hold", () => {
  it("expiry exactly on the as-of date is eligible; a legal hold past retention is never eligible", () => {
    const r = assessArchive({
      asOf: "2026-12-18",
      documents: [
        // 2019-12-18 + 7 years = 2026-12-18: expired on the day itself.
        { id: "inv-2019", issuedDate: "2019-12-18", retentionYears: 7, legalHold: false, version: 1, supersededById: null },
        // 2020-01-15 + 10 years = 2030-01-15: still retained.
        { id: "contract-2020", issuedDate: "2020-01-15", retentionYears: 10, legalHold: false, version: 1, supersededById: null },
        // 2018-06-01 + 5 years = 2023-06-01: long past, but on legal hold.
        { id: "dispute-2018", issuedDate: "2018-06-01", retentionYears: 5, legalHold: true, version: 1, supersededById: null },
        // Leap day 2024-02-29 + 1 year clamps to 2025-02-28: expired.
        { id: "policy-v1", issuedDate: "2024-02-29", retentionYears: 1, legalHold: false, version: 1, supersededById: "policy-v2" },
        // 2025-03-01 + 5 years = 2030-03-01: retained.
        { id: "policy-v2", issuedDate: "2025-03-01", retentionYears: 5, legalHold: false, version: 2, supersededById: null },
      ],
    });
    expect(r.retentionUntilById["inv-2019"]).toBe("2026-12-18");
    expect(r.retentionUntilById["policy-v1"]).toBe("2025-02-28");
    expect(r.eligibleForDisposalIds).toEqual(["inv-2019", "policy-v1"]);
    expect(r.heldPastRetentionIds).toEqual(["dispute-2018"]);
    expect(r.retainIds).toEqual(["contract-2020", "policy-v2"]);
    expect(r.supersededIds).toEqual(["policy-v1"]);
    // Earliest retained expiry: contract 2030-01-15 before policy 2030-03-01.
    expect(r.nextDisposalDate).toBe("2030-01-15");
    expect(r.violations).toEqual([]);
  });

  it("unknown superseding document and future issue date are named; impossible dates throw", () => {
    const r = assessArchive({
      asOf: "2026-12-18",
      documents: [
        { id: "old", issuedDate: "2020-01-01", retentionYears: 10, legalHold: false, version: 1, supersededById: "ghost" },
        { id: "future", issuedDate: "2027-01-01", retentionYears: 5, legalHold: false, version: 1, supersededById: null },
      ],
    });
    expect(r.violations).toHaveLength(2);
    expect(r.dispositionById["future"]).toBe("retain");
    expect(() =>
      assessArchive({
        asOf: "2026-12-18",
        documents: [{ id: "bad", issuedDate: "2026-02-30", retentionYears: 5, legalHold: false, version: 1, supersededById: null }],
      }),
    ).toThrow();
  });
});

describe("S06-10 work calendar and appointments", () => {
  it("overlap, buffer, working hours, union busy time and longest free gap", () => {
    const r = assessCalendar({
      workingStartHourUtc: 9,
      workingEndHourUtc: 17,
      minBufferMinutes: 15,
      focusAttendeeId: "a",
      windowStart: "2026-12-21T09:00:00Z",
      windowEnd: "2026-12-21T17:00:00Z",
      events: [
        { id: "standup", attendeeIds: ["a", "b"], start: "2026-12-21T09:00:00Z", end: "2026-12-21T09:30:00Z" },
        { id: "review", attendeeIds: ["a"], start: "2026-12-21T09:15:00Z", end: "2026-12-21T10:00:00Z" },
        { id: "focus-block", attendeeIds: ["a"], start: "2026-12-21T10:05:00Z", end: "2026-12-21T11:05:00Z" },
        { id: "client", attendeeIds: ["b"], start: "2026-12-21T11:00:00Z", end: "2026-12-21T12:00:00Z" },
        { id: "early", attendeeIds: ["c"], start: "2026-12-21T07:30:00Z", end: "2026-12-21T08:30:00Z" },
        { id: "late", attendeeIds: ["a"], start: "2026-12-21T16:30:00Z", end: "2026-12-21T17:30:00Z" },
      ],
    });
    // Only standup/review overlap for a shared attendee (a).
    expect(r.conflictPairs).toEqual(["review|standup"]);
    expect(r.outsideWorkingHoursIds).toEqual(["early", "late"]);
    // review ends 10:00, focus-block starts 10:05: 5m gap under a 15m buffer.
    expect(r.bufferViolations).toEqual(["a: review->focus-block gap 5m < buffer 15m"]);
    // a: union 09:00-10:00 (60) + 60 + 60 = 180, overlap never double-counted.
    expect(r.busyMinutesByAttendee).toEqual({ a: 180, b: 90, c: 60 });
    // a inside 09:00-17:00: gaps 5m and 11:05-16:30 = 325m.
    expect(r.longestFreeGapMinutes).toBe(325);
  });

  it("back-to-back events for different attendees do not conflict; reversed events throw", () => {
    const r = assessCalendar({
      workingStartHourUtc: 9, workingEndHourUtc: 17, minBufferMinutes: 0,
      focusAttendeeId: "nobody",
      windowStart: "2026-12-21T09:00:00Z", windowEnd: "2026-12-21T17:00:00Z",
      events: [
        { id: "one", attendeeIds: ["a"], start: "2026-12-21T09:00:00Z", end: "2026-12-21T10:00:00Z" },
        { id: "two", attendeeIds: ["b"], start: "2026-12-21T09:30:00Z", end: "2026-12-21T10:30:00Z" },
      ],
    });
    expect(r.conflictPairs).toEqual([]); // overlap in time, no shared attendee
    expect(r.longestFreeGapMinutes).toBe(480); // focus attendee has no events: full 8h window
    expect(() =>
      assessCalendar({
        workingStartHourUtc: 9, workingEndHourUtc: 17, minBufferMinutes: 0,
        focusAttendeeId: "a",
        windowStart: "2026-12-21T09:00:00Z", windowEnd: "2026-12-21T17:00:00Z",
        events: [{ id: "bad", attendeeIds: ["a"], start: "2026-12-21T10:00:00Z", end: "2026-12-21T09:00:00Z" }],
      }),
    ).toThrow();
  });
});

describe("S06-11 tasks and project management", () => {
  it("critical path, slack, duration-weighted progress, overdue, waiting and unassigned", () => {
    const r = assessProjectPlan({
      todayDay: 6,
      tasks: [
        { id: "design", durationDays: 3, dependsOn: [], ownerId: "x", percentComplete: 100, dueDay: 2 },
        { id: "build", durationDays: 2, dependsOn: ["design"], ownerId: "y", percentComplete: 50, dueDay: 5 },
        { id: "docs", durationDays: 4, dependsOn: ["design"], ownerId: null, percentComplete: 0, dueDay: 9 },
        { id: "launch", durationDays: 1, dependsOn: ["build", "docs"], ownerId: "x", percentComplete: 0, dueDay: 8 },
      ],
    });
    // Forward: design 0-3, build 3-5, docs 3-7, launch 7-8 => 8 days.
    expect(r.valid).toBe(true);
    expect(r.projectDurationDays).toBe(8);
    expect(r.earliestFinishByTaskId).toEqual({ design: 3, build: 5, docs: 7, launch: 8 });
    expect(r.criticalTaskIds).toEqual(["design", "docs", "launch"]);
    // build latest start = launch latest start 7 - 2 = 5; earliest start 3 => slack 2.
    expect(r.slackByTaskId).toEqual({ design: 0, build: 2, docs: 0, launch: 0 });
    // (3*100 + 2*50 + 4*0 + 1*0) / 10 = 40%.
    expect(r.progressPct).toBe(40);
    expect(r.overdueTaskIds).toEqual(["build"]); // due day 5, today 6, half done
    expect(r.waitingTaskIds).toEqual(["launch"]); // build and docs incomplete
    expect(r.unassignedTaskIds).toEqual(["docs"]);
  });

  it("a dependency cycle invalidates the plan and is named, never partially scheduled", () => {
    const r = assessProjectPlan({
      todayDay: 0,
      tasks: [
        { id: "x", durationDays: 1, dependsOn: ["y"], ownerId: "a", percentComplete: 0, dueDay: null },
        { id: "y", durationDays: 1, dependsOn: ["x"], ownerId: "a", percentComplete: 0, dueDay: null },
      ],
    });
    expect(r.valid).toBe(false);
    expect(r.projectDurationDays).toBeNull();
    expect(r.criticalTaskIds).toEqual([]);
    expect(r.violations.some((v) => v.startsWith("dependency cycle:"))).toBe(true);
  });

  it("starting before a dependency completes is a named breach; unknown dependencies invalidate", () => {
    const started = assessProjectPlan({
      todayDay: 1,
      tasks: [
        { id: "a", durationDays: 2, dependsOn: [], ownerId: "x", percentComplete: 50, dueDay: null },
        { id: "b", durationDays: 2, dependsOn: ["a"], ownerId: "x", percentComplete: 10, dueDay: null },
      ],
    });
    expect(started.valid).toBe(false);
    expect(started.violations).toEqual(["b: started before a dependency is complete"]);
    expect(started.projectDurationDays).toBe(4); // schedule still computable

    const unknown = assessProjectPlan({
      todayDay: 0,
      tasks: [{ id: "a", durationDays: 1, dependsOn: ["ghost"], ownerId: "x", percentComplete: 0, dueDay: null }],
    });
    expect(unknown.valid).toBe(false);
    expect(unknown.projectDurationDays).toBeNull();
  });
});
