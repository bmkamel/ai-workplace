/**
 * G10 S10-09 — Demo mode: isolated demonstration environment for institutional
 * presentations. All demo data is synthetic and scoped to demo sessions.
 */

export function isDemoMode(): boolean {
  return typeof process !== "undefined" && process.env.BMK_DEMO_MODE === "true";
}

export interface DemoCompany {
  name_en: string;
  name_ar: string;
  sector: string;
  employees: number;
  revenue: string;
}

export interface DemoData {
  companies: DemoCompany[];
  learnerCount: number;
  coursesAvailable: number;
  certificatesIssued: number;
  averageScore: number;
}

export function getDemoData(): DemoData {
  return {
    companies: [
      { name_en: "Alpha Trading Co.", name_ar: "شركة ألفا التجارية", sector: "trading", employees: 85, revenue: "$12M" },
      { name_en: "Noor Manufacturing", name_ar: "مصنع نور", sector: "manufacturing", employees: 240, revenue: "$45M" },
      { name_en: "Gulf Services Ltd.", name_ar: "شركة الخليج للخدمات", sector: "services", employees: 42, revenue: "$5M" },
      { name_en: "Tamkeen Tech", name_ar: "تمكين التقنية", sector: "technology", employees: 120, revenue: "$18M" },
    ],
    learnerCount: 1247,
    coursesAvailable: 48,
    certificatesIssued: 892,
    averageScore: 78.5,
  };
}

export interface DemoMetrics {
  activeUsers: number;
  completionRate: number;
  avgTimeToComplete: string;
  topAcademy: { name_en: string; name_ar: string; enrollments: number };
  recentActivity: Array<{ action_en: string; action_ar: string; time: string }>;
}

export function getDemoMetrics(): DemoMetrics {
  return {
    activeUsers: 342,
    completionRate: 73,
    avgTimeToComplete: "4.2 weeks",
    topAcademy: { name_en: "IFRS & IPSAS Academy", name_ar: "أكاديمية IFRS وIPSAS", enrollments: 456 },
    recentActivity: [
      { action_en: "Learner completed SAP FB60 simulation", action_ar: "متعلم أكمل محاكاة SAP FB60", time: "2 min ago" },
      { action_en: "New enrollment in Financial Accounting", action_ar: "تسجيل جديد في المحاسبة المالية", time: "5 min ago" },
      { action_en: "Certificate issued — IFRS Foundation", action_ar: "شهادة صادرة — أساسيات IFRS", time: "12 min ago" },
      { action_en: "Interview simulation completed with 85/100", action_ar: "محاكاة مقابلة مكتملة بدرجة 85/100", time: "18 min ago" },
    ],
  };
}
