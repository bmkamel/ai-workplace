/** Dashboard module search: matches the label in either language and any extra keywords. */
export type SearchableModule = { to: string; ar: string; en: string; keywords?: readonly string[] };

const norm = (s: string) =>
  s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();

export function moduleMatches(item: SearchableModule, query: string): boolean {
  const q = norm(query);
  if (!q) return true;
  return [item.ar, item.en, ...(item.keywords ?? [])].some((v) => norm(v).includes(q));
}

/** Learner tools that must always be findable from the dashboard search. */
export const CAREER_TOOL_MODULES = [
  { to: "/cv-builder", ar: "صانع السيرة الذاتية", en: "CV Builder", keywords: ["cv", "resume", "سيرة", "السيرة الذاتية", "ملفي المهني", "portfolio"] },
  { to: "/workspace", ar: "تدريب البريد المهني (داخل المكتب الافتراضي)", en: "Professional email training (in the virtual office)", keywords: ["email", "mail", "professional email", "بريد", "البريد المهني", "مراسلات", "ايميل", "إيميل"] },
  { to: "/office-skills", ar: "مهام وتمارين Excel", en: "Excel tasks & drills", keywords: ["excel", "إكسل", "اكسل", "spreadsheet", "جداول", "word", "powerpoint", "office"] },
  { to: "/transcript", ar: "سجل الخبرة والكفاءات", en: "Competency transcript", keywords: ["transcript", "competency", "competencies", "السجل المهني", "كفاءات", "الكفاءات", "سجل"] },
  { to: "/competencies", ar: "كفاءاتي", en: "My competencies", keywords: ["competency", "skills", "مهارات", "كفاءة"] },
] as const satisfies readonly SearchableModule[];
