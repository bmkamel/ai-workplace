/** Name printed on certificates. An email address is personal data and is never used as a name. */
export const CERTIFICATE_NAME_FALLBACK = "BMK Learner";

export function certificateHolderName(fullName: string | null | undefined): string {
  const name = (fullName ?? "").trim();
  if (name.length < 2 || name.includes("@")) return CERTIFICATE_NAME_FALLBACK;
  return name.slice(0, 120);
}

/** What a public visitor sees for a certificate kind: verified simulated experience, nothing personal. */
export function publicCertificateSummary(kind: string) {
  const what =
    kind === "academy" ? { ar: "إتمام مسار تعلّم في أكاديمية BMK", en: "completion of a BMK academy learning track" }
    : kind === "interview" ? { ar: "اجتياز مقابلة محاكاة", en: "passing a simulated interview" }
    : kind === "workspace" ? { ar: "إنجاز مهام عمل في مكتب افتراضي", en: "completing work tasks in a virtual office" }
    : { ar: "نشاط تدريبي على منصة BMK", en: "training activity on the BMK platform" };
  return {
    ar: `خبرة محاكاة موثّقة: ${what.ar}. هذه الشهادة سجل لخبرة تدريبية محاكاة يمكن التحقق منه على منصة BMK، وليست اعتمادًا مهنيًا خارجيًا.`,
    en: `Verified simulated experience: ${what.en}. This certificate is a record of simulated training experience, verifiable on the BMK platform; it is not external professional accreditation.`,
  };
}
