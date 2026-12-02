/**
 * G8 S08-04/11 — Career paths and AI-powered career recommendations.
 * Maps competencies to career trajectories and provides personalized guidance.
 */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat, type AIMessage } from "@/lib/ai-gateway.server";

export type CareerTrack =
  | "accounting"
  | "audit"
  | "tax"
  | "erp"
  | "cfo"
  | "consulting"
  | "public_sector"
  | "academic";

export interface CareerPathDefinition {
  track: CareerTrack;
  title_en: string;
  title_ar: string;
  milestones: Array<{
    level: number;
    role_en: string;
    role_ar: string;
    years_experience: number;
    required_competencies: string[];
  }>;
}

export const CAREER_PATHS: CareerPathDefinition[] = [
  {
    track: "accounting",
    title_en: "Financial Accounting",
    title_ar: "المحاسبة المالية",
    milestones: [
      { level: 1, role_en: "Junior Accountant", role_ar: "محاسب مبتدئ", years_experience: 0, required_competencies: ["bookkeeping", "financial_reporting"] },
      { level: 2, role_en: "Staff Accountant", role_ar: "محاسب", years_experience: 2, required_competencies: ["ifrs_basics", "reconciliation"] },
      { level: 3, role_en: "Senior Accountant", role_ar: "محاسب أول", years_experience: 4, required_competencies: ["ifrs_advanced", "closing"] },
      { level: 4, role_en: "Accounting Manager", role_ar: "مدير محاسبة", years_experience: 7, required_competencies: ["team_leadership", "budgeting"] },
      { level: 5, role_en: "Controller", role_ar: "مراقب مالي", years_experience: 10, required_competencies: ["strategic_planning", "consolidation"] },
    ],
  },
  {
    track: "audit",
    title_en: "Audit & Assurance",
    title_ar: "المراجعة والتأكيد",
    milestones: [
      { level: 1, role_en: "Audit Associate", role_ar: "مساعد مراجعة", years_experience: 0, required_competencies: ["audit_basics", "sampling"] },
      { level: 2, role_en: "Senior Auditor", role_ar: "مراجع أول", years_experience: 3, required_competencies: ["risk_assessment", "audit_planning"] },
      { level: 3, role_en: "Audit Manager", role_ar: "مدير مراجعة", years_experience: 6, required_competencies: ["team_management", "client_relations"] },
      { level: 4, role_en: "Audit Director", role_ar: "مدير عام مراجعة", years_experience: 10, required_competencies: ["business_advisory", "quality_control"] },
      { level: 5, role_en: "Partner", role_ar: "شريك", years_experience: 15, required_competencies: ["business_development", "strategic_vision"] },
    ],
  },
  {
    track: "cfo",
    title_en: "CFO Track",
    title_ar: "مسار المدير المالي",
    milestones: [
      { level: 1, role_en: "Financial Analyst", role_ar: "محلل مالي", years_experience: 0, required_competencies: ["financial_analysis", "modeling"] },
      { level: 2, role_en: "Senior Financial Analyst", role_ar: "محلل مالي أول", years_experience: 3, required_competencies: ["forecasting", "budgeting"] },
      { level: 3, role_en: "Finance Manager", role_ar: "مدير مالي", years_experience: 6, required_competencies: ["treasury", "risk_management"] },
      { level: 4, role_en: "VP Finance", role_ar: "نائب رئيس الشؤون المالية", years_experience: 10, required_competencies: ["strategy", "investor_relations"] },
      { level: 5, role_en: "CFO", role_ar: "المدير المالي", years_experience: 15, required_competencies: ["board_governance", "mergers_acquisitions"] },
    ],
  },
  {
    track: "public_sector",
    title_en: "Government Accounting",
    title_ar: "المحاسبة الحكومية",
    milestones: [
      { level: 1, role_en: "Government Accountant", role_ar: "محاسب حكومي", years_experience: 0, required_competencies: ["ipsas_basics", "fund_accounting"] },
      { level: 2, role_en: "Budget Analyst", role_ar: "محلل موازنة", years_experience: 3, required_competencies: ["budget_preparation", "variance_analysis"] },
      { level: 3, role_en: "Financial Controller", role_ar: "مراقب مالي", years_experience: 6, required_competencies: ["ipsas_advanced", "internal_controls"] },
      { level: 4, role_en: "Director of Finance", role_ar: "مدير الإدارة المالية", years_experience: 10, required_competencies: ["policy_development", "performance_audit"] },
      { level: 5, role_en: "Undersecretary", role_ar: "وكيل وزارة", years_experience: 15, required_competencies: ["public_policy", "strategic_governance"] },
    ],
  },
];

export function getCareerPath(track: CareerTrack): CareerPathDefinition | undefined {
  return CAREER_PATHS.find((p) => p.track === track);
}

export function recommendTrack(competencies: string[]): CareerTrack {
  const scores: Partial<Record<CareerTrack, number>> = {};
  for (const path of CAREER_PATHS) {
    let score = 0;
    for (const ms of path.milestones) {
      score += ms.required_competencies.filter((c) => competencies.includes(c)).length;
    }
    scores[path.track] = score;
  }
  const best = Object.entries(scores).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0];
  return (best?.[0] as CareerTrack) ?? "accounting";
}

export const getCareerRecommendation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const [
      { data: competencies },
      { data: certs },
      { data: tasks },
    ] = await Promise.all([
      supabase.from("user_competency_scores").select("competency_id, current_level, competencies!inner(name_en)").eq("user_id", userId),
      supabase.from("certificates").select("kind, title_en").eq("user_id", userId),
      supabase.from("work_tasks").select("id, workspace_sessions!inner(user_id)")
        .eq("workspace_sessions.user_id", userId).eq("status", "approved" as never),
    ]);

    const compNames = (competencies ?? []).map((c) => (c.competencies as unknown as { name_en: string }).name_en.toLowerCase().replace(/\s+/g, "_"));
    const track = recommendTrack(compNames);
    const path = getCareerPath(track);

    return {
      recommended_track: track,
      path: path ?? null,
      current_competencies: compNames.length,
      certificates_earned: certs?.length ?? 0,
      tasks_completed: tasks?.length ?? 0,
    };
  });

export const getAICareerAdvice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const [{ data: profile }, { data: competencies }, { data: certs }] = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", userId).single(),
      supabase.from("user_competency_scores").select("current_level, competencies!inner(name_en)").eq("user_id", userId),
      supabase.from("certificates").select("kind, title_en").eq("user_id", userId),
    ]);

    const compSummary = (competencies ?? [])
      .map((c) => `${(c.competencies as unknown as { name_en: string }).name_en}: Level ${c.current_level}`)
      .join(", ");
    const certSummary = (certs ?? []).map((c) => c.title_en ?? c.kind).join(", ");

    const messages: AIMessage[] = [
      {
        role: "system",
        content: "You are a career advisor for accounting and finance professionals. Based on the learner's competencies and certificates, provide 3 specific career recommendations with next steps. Respond in JSON: {recommendations: [{track, role, why, next_steps: string[]}]}",
      },
      {
        role: "user",
        content: `Learner: ${profile?.full_name ?? "Learner"}\nCompetencies: ${compSummary || "None yet"}\nCertificates: ${certSummary || "None yet"}`,
      },
    ];

    const result = await aiChat({ messages, jsonMode: true, userId, operation: "career_advice" });
    return JSON.parse(result.content.match(/\{[\s\S]*\}/)?.[0] ?? '{"recommendations":[]}');
  });
