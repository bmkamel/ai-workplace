export type CourseCategory = "accounting" | "ifrs" | "ipsas" | "erp" | "audit" | "tax" | "hr" | "operations" | "office" | "management";

export interface Course {
  id: string;
  category: CourseCategory;
  title_en: string;
  title_ar: string;
  level: number;
  prerequisites: string[];
  lessons: Lesson[];
  estimated_hours: number;
}

export interface Lesson {
  id: string;
  title_en: string;
  title_ar: string;
  content_type: "text" | "video" | "interactive" | "quiz" | "simulation";
  duration_minutes: number;
}

export const COURSE_CATALOG: Course[] = [
  { id: "ACC-101", category: "accounting", title_en: "Accounting Fundamentals", title_ar: "أساسيات المحاسبة", level: 1, prerequisites: [], lessons: [
    { id: "ACC-101-01", title_en: "The Accounting Equation", title_ar: "المعادلة المحاسبية", content_type: "interactive", duration_minutes: 30 },
    { id: "ACC-101-02", title_en: "Double Entry Bookkeeping", title_ar: "القيد المزدوج", content_type: "simulation", duration_minutes: 45 },
    { id: "ACC-101-03", title_en: "Journal Entries Practice", title_ar: "تمارين القيود", content_type: "quiz", duration_minutes: 20 },
  ], estimated_hours: 2 },
  { id: "IFRS-201", category: "ifrs", title_en: "IFRS Framework", title_ar: "إطار المعايير الدولية", level: 2, prerequisites: ["ACC-101"], lessons: [
    { id: "IFRS-201-01", title_en: "Conceptual Framework", title_ar: "الإطار المفاهيمي", content_type: "text", duration_minutes: 40 },
    { id: "IFRS-201-02", title_en: "IFRS 15 Revenue", title_ar: "معيار الإيرادات", content_type: "interactive", duration_minutes: 35 },
  ], estimated_hours: 1.5 },
  { id: "IPSAS-301", category: "ipsas", title_en: "Government Accounting", title_ar: "المحاسبة الحكومية", level: 3, prerequisites: ["IFRS-201"], lessons: [
    { id: "IPSAS-301-01", title_en: "Cash vs Accrual Basis", title_ar: "الأساس النقدي وأساس الاستحقاق", content_type: "interactive", duration_minutes: 30 },
  ], estimated_hours: 1 },
  { id: "ERP-201", category: "erp", title_en: "ERP Systems Overview", title_ar: "نظرة عامة على أنظمة ERP", level: 2, prerequisites: ["ACC-101"], lessons: [
    { id: "ERP-201-01", title_en: "SAP, Oracle, Dynamics", title_ar: "ساب وأوراكل ودايناميكس", content_type: "text", duration_minutes: 25 },
  ], estimated_hours: 1 },
];

export function getAvailableCourses(completedIds: string[]): Course[] {
  return COURSE_CATALOG.filter(c => c.prerequisites.every(p => completedIds.includes(p)));
}

export function computeProgress(course: Course, completedLessons: string[]): { completed: number; total: number; pct: number } {
  const total = course.lessons.length;
  const completed = course.lessons.filter(l => completedLessons.includes(l.id)).length;
  return { completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 };
}
