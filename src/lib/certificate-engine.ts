/**
 * Certificate Engine — verifiable digital certificates for completed modules/levels.
 * Generates certificate data with tamper-evident hashing.
 */

export type CertificateData = {
  id: string;
  user_id: string;
  user_name: string;
  achievement_type: "module" | "level" | "programme";
  achievement_code: string;
  achievement_title: string;
  score: number;
  issued_at: string;
  hash: string;
};

export function computeCertHash(
  userId: string,
  achievementCode: string,
  score: number,
  issuedAt: string,
  secret: string,
): string {
  const payload = `${userId}|${achievementCode}|${score}|${issuedAt}|${secret}`;
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    hash = ((hash << 5) - hash + ch) | 0;
  }
  return Math.abs(hash).toString(36).padStart(8, "0");
}

export function verifyCertHash(cert: CertificateData, secret: string): boolean {
  const expected = computeCertHash(cert.user_id, cert.achievement_code, cert.score, cert.issued_at, secret);
  return cert.hash === expected;
}

export function formatCertificateText(cert: CertificateData, lang: "en" | "ar" = "en"): string {
  if (lang === "ar") {
    return [
      "شهادة إنجاز",
      `الاسم: ${cert.user_name}`,
      `الإنجاز: ${cert.achievement_title}`,
      `الدرجة: ${cert.score}%`,
      `تاريخ الإصدار: ${cert.issued_at}`,
      `رمز التحقق: ${cert.hash}`,
    ].join("\n");
  }
  return [
    "Certificate of Achievement",
    `Name: ${cert.user_name}`,
    `Achievement: ${cert.achievement_title}`,
    `Score: ${cert.score}%`,
    `Issued: ${cert.issued_at}`,
    `Verification: ${cert.hash}`,
  ].join("\n");
}
