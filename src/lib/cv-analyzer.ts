export interface CVData {
  name: string;
  email: string;
  skills: string[];
  experience_years: number;
  education: Array<{ degree: string; field: string; institution: string }>;
  certifications: string[];
  languages: string[];
}

export interface JobRequirement {
  title: string;
  required_skills: string[];
  min_experience_years: number;
  required_certifications: string[];
  preferred_skills: string[];
}

export interface MatchResult {
  overall_score: number;
  skill_match_pct: number;
  experience_met: boolean;
  certification_match_pct: number;
  gaps: string[];
  strengths: string[];
}

export function analyzeMatch(cv: CVData, job: JobRequirement): MatchResult {
  const cvSkillsLower = new Set(cv.skills.map(s => s.toLowerCase()));
  const matchedRequired = job.required_skills.filter(s => cvSkillsLower.has(s.toLowerCase()));
  const matchedPreferred = job.preferred_skills.filter(s => cvSkillsLower.has(s.toLowerCase()));
  const skillPct = job.required_skills.length > 0 ? Math.round((matchedRequired.length / job.required_skills.length) * 100) : 100;
  const expMet = cv.experience_years >= job.min_experience_years;
  const cvCertsLower = new Set(cv.certifications.map(c => c.toLowerCase()));
  const matchedCerts = job.required_certifications.filter(c => cvCertsLower.has(c.toLowerCase()));
  const certPct = job.required_certifications.length > 0 ? Math.round((matchedCerts.length / job.required_certifications.length) * 100) : 100;

  const gaps: string[] = [];
  const missingSkills = job.required_skills.filter(s => !cvSkillsLower.has(s.toLowerCase()));
  if (missingSkills.length > 0) gaps.push(`Missing skills: ${missingSkills.join(", ")}`);
  if (!expMet) gaps.push(`Need ${job.min_experience_years - cv.experience_years} more years experience`);
  const missingCerts = job.required_certifications.filter(c => !cvCertsLower.has(c.toLowerCase()));
  if (missingCerts.length > 0) gaps.push(`Missing certifications: ${missingCerts.join(", ")}`);

  const strengths: string[] = [];
  if (matchedPreferred.length > 0) strengths.push(`Preferred skills: ${matchedPreferred.join(", ")}`);
  if (cv.experience_years > job.min_experience_years + 2) strengths.push("Exceeds experience requirement");

  const overall = Math.round(skillPct * 0.4 + (expMet ? 100 : 50) * 0.3 + certPct * 0.3);
  return { overall_score: overall, skill_match_pct: skillPct, experience_met: expMet, certification_match_pct: certPct, gaps, strengths };
}
