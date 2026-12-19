import { describe, expect, it } from "vitest";
import { dailyTaskIsVerifiable, proofInClaimWindow } from "@/lib/quest-rules";
import { contactEmailAlertAllowed, contactSubmissionAllowed } from "@/lib/contact-guard";
import { clientIp } from "@/lib/rate-limit";

describe("daily reward proof", () => {
  it("pays only for server-provable daily work", () => {
    expect(dailyTaskIsVerifiable("mini_challenge")).toBe(true);
    // Self-attested or client-writable records must never mint points.
    expect(dailyTaskIsVerifiable("open_dashboard")).toBe(false);
    expect(dailyTaskIsVerifiable("read_policy")).toBe(false);
    expect(dailyTaskIsVerifiable("workspace_task")).toBe(false);
    expect(dailyTaskIsVerifiable(undefined)).toBe(false);
    expect(dailyTaskIsVerifiable("made_up")).toBe(false);
  });
  it("requires the proof inside the claimed day window", () => {
    expect(proofInClaimWindow("2026-12-18", "2026-12-18T10:00:00Z")).toBe(true);
    expect(proofInClaimWindow("2026-12-18", "2026-12-17T23:00:00Z")).toBe(true);
    expect(proofInClaimWindow("2026-12-18", "2026-12-16T10:00:00Z")).toBe(false);
    expect(proofInClaimWindow("2026-12-18", "2026-12-21T10:00:00Z")).toBe(false);
    expect(proofInClaimWindow("not-a-day", "2026-12-18T10:00:00Z")).toBe(false);
  });
});

describe("anonymous contact caps", () => {
  it("refuses submissions only past the sender cap", () => {
    expect(contactSubmissionAllowed({ sameSender24h: 0, sameEmail24h: 0, global1h: 0 })).toBe(true);
    expect(contactSubmissionAllowed({ sameSender24h: 4, sameEmail24h: 99, global1h: 99 })).toBe(true);
    expect(contactSubmissionAllowed({ sameSender24h: 5, sameEmail24h: 0, global1h: 0 })).toBe(false);
  });
  it("never lets a typed email block its owner (panel 2026-12-19 15:34)", () => {
    // Attacker submitted the victim's address many times from other
    // senders; the victim's own first submission still goes through.
    expect(contactSubmissionAllowed({ sameSender24h: 0, sameEmail24h: 50, global1h: 50 })).toBe(true);
  });
  it("suppresses email alerts by typed email and global volume", () => {
    expect(contactEmailAlertAllowed({ sameSender24h: 0, sameEmail24h: 0, global1h: 9 })).toBe(true);
    expect(contactEmailAlertAllowed({ sameSender24h: 0, sameEmail24h: 1, global1h: 0 })).toBe(false);
    expect(contactEmailAlertAllowed({ sameSender24h: 0, sameEmail24h: 0, global1h: 10 })).toBe(false);
  });
});

describe("client IP for rate limits", () => {
  it("prefers edge-set headers over spoofable forwarding entries", () => {
    const h = new Headers({
      "cf-connecting-ip": "203.0.113.7",
      "x-forwarded-for": "198.51.100.1, 192.0.2.1",
    });
    expect(clientIp(h)).toBe("203.0.113.7");
  });
  it("uses the nearest proxy hop, not the caller-supplied first entry", () => {
    const h = new Headers({ "x-forwarded-for": "198.51.100.1, 192.0.2.1" });
    expect(clientIp(h)).toBe("192.0.2.1");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
