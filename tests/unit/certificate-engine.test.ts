import { describe, it, expect } from "vitest";
import { computeCertHash, verifyCertHash, formatCertificateText } from "../../src/lib/certificate-engine";
import type { CertificateData } from "../../src/lib/certificate-engine";

describe("Certificate Engine", () => {
  const secret = "test-secret-key";
  const cert: CertificateData = {
    id: "cert-001",
    user_id: "user-123",
    user_name: "Ahmad Ali",
    achievement_type: "level",
    achievement_code: "ANFA-L1",
    achievement_title: "ANFA Level 1 - Foundation",
    score: 85,
    issued_at: "2024-06-15T10:00:00Z",
    hash: "",
  };

  it("computes deterministic hash", () => {
    const h1 = computeCertHash(cert.user_id, cert.achievement_code, cert.score, cert.issued_at, secret);
    const h2 = computeCertHash(cert.user_id, cert.achievement_code, cert.score, cert.issued_at, secret);
    expect(h1).toBe(h2);
    expect(h1.length).toBeGreaterThanOrEqual(1);
  });

  it("different inputs produce different hashes", () => {
    const h1 = computeCertHash("user-123", "ANFA-L1", 85, "2024-06-15T10:00:00Z", secret);
    const h2 = computeCertHash("user-456", "ANFA-L1", 85, "2024-06-15T10:00:00Z", secret);
    expect(h1).not.toBe(h2);
  });

  it("verifies valid certificate", () => {
    const hash = computeCertHash(cert.user_id, cert.achievement_code, cert.score, cert.issued_at, secret);
    const valid = verifyCertHash({ ...cert, hash }, secret);
    expect(valid).toBe(true);
  });

  it("rejects tampered certificate", () => {
    const hash = computeCertHash(cert.user_id, cert.achievement_code, cert.score, cert.issued_at, secret);
    const tampered = { ...cert, hash, score: 100 };
    expect(verifyCertHash(tampered, secret)).toBe(false);
  });

  it("formats English certificate", () => {
    const text = formatCertificateText({ ...cert, hash: "abc123" }, "en");
    expect(text).toContain("Certificate of Achievement");
    expect(text).toContain("Ahmad Ali");
    expect(text).toContain("85%");
  });

  it("formats Arabic certificate", () => {
    const text = formatCertificateText({ ...cert, hash: "abc123" }, "ar");
    expect(text).toContain("شهادة إنجاز");
    expect(text).toContain("Ahmad Ali");
  });
});
