import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Plus, Trash2, Eye, Palette, FilePlus2, Cloud, CloudOff, Sparkles, Loader2, Wand2, Languages, Target, BarChart3, CheckCircle2, PartyPopper, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useServerFn } from "@tanstack/react-start";
import { cvAiAssist } from "@/lib/cv-ai.functions";
import { getExperienceTranscript } from "@/lib/progression.functions";
import { PageHeader, Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
function saveAs(blob: Blob, filename = "download") {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
} from "docx";

type CvBuilderSearch = { draft?: string; welcome?: "1" };

export const Route = createFileRoute("/cv-builder")({
  validateSearch: (s: Record<string, unknown>): CvBuilderSearch => {
    const out: CvBuilderSearch = {};
    if (typeof s.draft === "string") out.draft = s.draft;
    if (s.welcome === "1" || s.welcome === 1) out.welcome = "1";
    return out;
  },

  head: () => ({
    meta: [
      { title: "Free CV Builder — صانع السيرة الذاتية — BMK" },
      {
        name: "description",
        content:
          "Free professional CV builder with multiple templates, export to PDF and Word. أداة مجانية لإنشاء سيرة ذاتية احترافية.",
      },
      { property: "og:title", content: "Free CV Builder — BMK" },
      {
        property: "og:description",
        content: "Build your CV in minutes and export to PDF/Word. أنشئ سيرتك الذاتية مجاناً.",
      },
      { property: "og:url", content: "/cv-builder" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/cv-builder" }],
  }),
  component: CVBuilderPage,
});

type Experience = { id: string; title: string; company: string; period: string; desc: string };
type Education = { id: string; degree: string; school: string; period: string };
type CVData = {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string;
  languages: string;
};

const TEMPLATES = [
  { id: "classic", name: { ar: "كلاسيكي", en: "Classic" }, color: "#1e3a8a" },
  { id: "modern", name: { ar: "عصري", en: "Modern" }, color: "#0f766e" },
  { id: "elegant", name: { ar: "أنيق", en: "Elegant" }, color: "#7c2d12" },
  { id: "minimal", name: { ar: "بسيط", en: "Minimal" }, color: "#374151" },
  { id: "executive", name: { ar: "تنفيذي", en: "Executive" }, color: "#581c87" },
] as const;

type TemplateId = (typeof TEMPLATES)[number]["id"];

const uid = () => Math.random().toString(36).slice(2, 9);

function safeJsonParse(text: string): unknown {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : text);
  } catch {
    return null;
  }
}

const INITIAL: CVData = {
  fullName: "",
  jobTitle: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  summary: "",
  experience: [{ id: uid(), title: "", company: "", period: "", desc: "" }],
  education: [{ id: uid(), degree: "", school: "", period: "" }],
  skills: "",
  languages: "",
};

type DraftRow = { id: string; name: string; template: string; updated_at: string };

const STRINGS = {
  ar: {
    pageTitle: "صانع السيرة الذاتية المجاني",
    pageSubtitle: "أنشئ سيرتك الذاتية في دقائق — اختر القالب، املأ بياناتك، وصدّرها بصيغة PDF أو Word.",
    manageDrafts: "إدارة النسخ",
    newDraft: "نسخة جديدة",
    loginToSave: "سجّل الدخول لحفظ السيرة في حسابك تلقائياً",
    saving: "جاري الحفظ...",
    saved: "تم الحفظ في حسابك",
    saveError: "تعذّر الحفظ — سيُعاد المحاولة",
    autoSaveOn: "حفظ تلقائي مفعّل",
    draftName: "اسم النسخة",
    draftNamePh: "مثلاً: سيرة محاسب مالي",
    myDrafts: "نسخي المحفوظة",
    delete: "حذف",
    confirmDelete: "هل تريد حذف هذه النسخة نهائياً؟",
    couldNotDelete: "تعذّر الحذف",
    deleted: "تم الحذف",
    couldNotLoad: "تعذّر تحميل النسخة",
    loginForNew: "سجّل الدخول لحفظ نسخة جديدة",
    defaultDraftName: "سيرتي الذاتية",
    chooseTemplate: "اختر القالب",
    personal: "البيانات الشخصية",
    fullName: "الاسم الكامل",
    fullNamePh: "مثال: أحمد محمد",
    jobTitle: "المسمى الوظيفي",
    jobTitlePh: "محاسب أول",
    email: "البريد",
    phone: "الهاتف",
    city: "المدينة",
    cityPh: "الرياض، السعودية",
    summary: "الملخص المهني",
    summaryPh: "نبذة مختصرة عن خبرتك وإنجازاتك — أو دع الذكاء الاصطناعي يكتبها لك.",
    aiWrite: "اكتب بالذكاء الاصطناعي",
    aiWriting: "جاري الصياغة...",
    aiHelpTitle: "اكتب ملخصاً بالذكاء الاصطناعي",
    aiHelpDisabled: "سجّل الدخول لاستخدام المساعد الذكي",
    loginForAI: "سجّل الدخول لاستخدام المساعد الذكي",
    summaryDone: "تمت كتابة الملخص المهني",
    summaryErr: "تعذّر توليد الملخص",
    experience: "الخبرات العملية",
    add: "إضافة",
    expTitlePh: "المسمى الوظيفي",
    companyPh: "الشركة",
    periodPh: "الفترة (مثال: 2022 - حتى الآن)",
    expDescPh: "أبرز المهام والإنجازات — أو دع الذكاء الاصطناعي يصيغها.",
    aiRephrase: "صياغة احترافية بالذكاء الاصطناعي",
    expDone: "تمت إعادة صياغة الخبرة",
    expErr: "تعذّر صياغة الخبرة",
    education: "المؤهلات العلمية",
    degreePh: "الدرجة / التخصص",
    schoolPh: "الجامعة / المعهد",
    periodOnlyPh: "الفترة",
    skillsAndLang: "المهارات واللغات",
    skills: "المهارات (افصل بفاصلة)",
    skillsPh: "IFRS, Excel, SAP, تحليل مالي",
    langs: "اللغات",
    langsPh: "العربية (لغة أم) — الإنجليزية (متقدم)",
    exportPDF: "تصدير PDF",
    exportATS: "تصدير PDF — ATS",
    exportWord: "تصدير Word",
    exporting: "جاري التصدير...",
    atsHint: "نسخة نصية بسيطة بدون ألوان أو صور، متوافقة مع أنظمة تتبع المتقدمين (ATS)",
    pdfDone: "تم تصدير السيرة الذاتية بصيغة PDF",
    pdfErr: "تعذّر تصدير PDF",
    wordDone: "تم تصدير السيرة الذاتية بصيغة Word",
    wordErr: "تعذّر تصدير Word",
    atsErr: "تعذّر تصدير ATS",
    atsPopup: "فعّل النوافذ المنبثقة لتصدير ATS",
    atsUsePrint: "استخدم 'حفظ كـ PDF' من نافذة الطباعة",
    livePreview: "معاينة مباشرة",
    yourName: "اسمك هنا",
    sectionSummary: "الملخص المهني",
    sectionExperience: "الخبرات العملية",
    sectionEducation: "المؤهلات العلمية",
    sectionSkills: "المهارات",
    sectionLangs: "اللغات",
    aiStudio: "استوديو الذكاء الاصطناعي",
    aiStudioHint: "أدوات ذكية لتحسين سيرتك — مبنية على الذكاء الاصطناعي المدمج في المنصة.",
    aiSuggestSkills: "اقترح مهارات",
    skillsSuggested: "تم اقتراح المهارات",
    aiTranslate: "ترجم إلى الإنجليزية",
    translateDone: "تمت الترجمة",
    aiAtsScore: "تقييم ATS",
    aiJobMatch: "طابق مع وصف وظيفي",
    aiGenericErr: "تعذّر تنفيذ الطلب",
    jobDescRequired: "الصق وصف الوظيفة أولاً",
    atsDialogTitle: "تقييم مطابقة ATS",
    atsDialogDesc: "تحليل ذكي لسيرتك مقارنة بمعايير أنظمة تتبع المتقدمين.",
    atsAnalyzing: "جاري التحليل...",
    atsScoreLabel: "الدرجة",
    atsStrengths: "نقاط القوة",
    atsGaps: "فجوات",
    atsMissingKw: "كلمات مفتاحية مفقودة",
    atsRecs: "توصيات للتحسين",
    jobDialogTitle: "مطابقة الوصف الوظيفي",
    jobDialogDesc: "الصق وصف الوظيفة وسيقارنها الذكاء الاصطناعي بسيرتك.",
    jobDescPh: "الصق وصف الوظيفة هنا...",
    jobRun: "حلّل المطابقة",
    jobMatchScore: "نسبة المطابقة",
    jobMatched: "الكلمات المتطابقة",
    jobMissing: "الكلمات الناقصة",
    jobTailored: "ملخص مقترح مخصص للوظيفة",
    jobBullets: "نقاط مقترحة لإضافتها",
    applySummary: "استخدم الملخص",
    close: "إغلاق",
    welcomeTitle: "مرحباً بك في BMK 🎉",
    welcomeBody: "خطوتك الأولى: أنشئ سيرتك الذاتية الاحترافية بمساعدة الذكاء الاصطناعي. كل تعديل يُحفظ تلقائياً في حسابك.",
    welcomeCta: "لنبدأ",
    proBadge: "مدعوم بالذكاء الاصطناعي",
  },
  en: {
    pageTitle: "Free CV Builder",
    pageSubtitle: "Build your CV in minutes — pick a template, fill in your details, and export to PDF or Word.",
    manageDrafts: "Manage drafts",
    newDraft: "New draft",
    loginToSave: "Sign in to auto-save your CV to your account",
    saving: "Saving...",
    saved: "Saved to your account",
    saveError: "Save failed — will retry",
    autoSaveOn: "Auto-save enabled",
    draftName: "Draft name",
    draftNamePh: "e.g. Senior accountant CV",
    myDrafts: "My saved drafts",
    delete: "Delete",
    confirmDelete: "Delete this draft permanently?",
    couldNotDelete: "Could not delete",
    deleted: "Deleted",
    couldNotLoad: "Could not load draft",
    loginForNew: "Sign in to save a new draft",
    defaultDraftName: "My CV",
    chooseTemplate: "Choose a template",
    personal: "Personal details",
    fullName: "Full name",
    fullNamePh: "e.g. John Smith",
    jobTitle: "Job title",
    jobTitlePh: "Senior Accountant",
    email: "Email",
    phone: "Phone",
    city: "City",
    cityPh: "Riyadh, Saudi Arabia",
    summary: "Professional summary",
    summaryPh: "A short summary of your experience and achievements — or let AI write it for you.",
    aiWrite: "Write with AI",
    aiWriting: "Drafting...",
    aiHelpTitle: "Write a summary with AI",
    aiHelpDisabled: "Sign in to use the AI assistant",
    loginForAI: "Sign in to use the AI assistant",
    summaryDone: "Professional summary drafted",
    summaryErr: "Could not draft summary",
    experience: "Work experience",
    add: "Add",
    expTitlePh: "Job title",
    companyPh: "Company",
    periodPh: "Period (e.g. 2022 — Present)",
    expDescPh: "Key responsibilities and achievements — or let AI draft them.",
    aiRephrase: "Professional AI phrasing",
    expDone: "Experience rewritten",
    expErr: "Could not rewrite experience",
    education: "Education",
    degreePh: "Degree / Major",
    schoolPh: "University / Institute",
    periodOnlyPh: "Period",
    skillsAndLang: "Skills & languages",
    skills: "Skills (comma-separated)",
    skillsPh: "IFRS, Excel, SAP, Financial analysis",
    langs: "Languages",
    langsPh: "Arabic (native) — English (advanced)",
    exportPDF: "Export PDF",
    exportATS: "Export PDF — ATS",
    exportWord: "Export Word",
    exporting: "Exporting...",
    atsHint: "Plain-text version without colors or images, compatible with Applicant Tracking Systems (ATS)",
    pdfDone: "CV exported as PDF",
    pdfErr: "Could not export PDF",
    wordDone: "CV exported as Word",
    wordErr: "Could not export Word",
    atsErr: "Could not export ATS",
    atsPopup: "Allow pop-ups to export ATS",
    atsUsePrint: "Use 'Save as PDF' from the print dialog",
    livePreview: "Live preview",
    yourName: "Your name here",
    sectionSummary: "Professional summary",
    sectionExperience: "Work experience",
    sectionEducation: "Education",
    sectionSkills: "Skills",
    sectionLangs: "Languages",
    aiStudio: "AI Studio",
    aiStudioHint: "Smart tools to level-up your CV — powered by the platform's built-in AI.",
    aiSuggestSkills: "Suggest skills",
    skillsSuggested: "Skills suggested",
    aiTranslate: "Translate to Arabic",
    translateDone: "Translation done",
    aiAtsScore: "ATS score",
    aiJobMatch: "Match to job description",
    aiGenericErr: "Could not run the request",
    jobDescRequired: "Paste a job description first",
    atsDialogTitle: "ATS match analysis",
    atsDialogDesc: "AI review of your CV against Applicant Tracking System criteria.",
    atsAnalyzing: "Analyzing...",
    atsScoreLabel: "Score",
    atsStrengths: "Strengths",
    atsGaps: "Gaps",
    atsMissingKw: "Missing keywords",
    atsRecs: "Recommendations",
    jobDialogTitle: "Job description match",
    jobDialogDesc: "Paste a job description and AI will compare it against your CV.",
    jobDescPh: "Paste the job description here...",
    jobRun: "Analyze match",
    jobMatchScore: "Match score",
    jobMatched: "Matched keywords",
    jobMissing: "Missing keywords",
    jobTailored: "Tailored summary suggestion",
    jobBullets: "Suggested bullets to add",
    applySummary: "Use this summary",
    close: "Close",
    welcomeTitle: "Welcome to BMK 🎉",
    welcomeBody: "First step: build your professional CV with AI assistance. Every edit auto-saves to your account.",
    welcomeCta: "Let's start",
    proBadge: "AI-powered",
  },
} as const;

function CVBuilderPage() {
  const { lang, dir } = useLang();
  const s = STRINGS[lang];
  const { draft: draftParam, welcome: welcomeParam } = Route.useSearch();
  const [welcomeOpen, setWelcomeOpen] = useState(welcomeParam === "1");
  const [data, setData] = useState<CVData>(INITIAL);
  const [template, setTemplate] = useState<TemplateId>("classic");
  const previewRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"pdf" | "ats" | "word" | null>(null);

  // Auto-save state
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState<string>(s.defaultDraftName);
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "offline" | "error">("idle");
  const hydratedRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load user + latest draft on mount
  useEffect(() => {
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const uid = sessionData.session?.user?.id ?? null;
      setUserId(uid);
      setAuthLoading(false);
      if (!uid) {
        setSaveStatus("offline");
        hydratedRef.current = true;
        return;
      }
      const { data: rows } = await supabase
        .from("cv_drafts")
        .select("id,name,template,data,updated_at")
        .order("updated_at", { ascending: false });
      if (rows && rows.length > 0) {
        setDrafts(rows.map((r) => ({ id: r.id, name: r.name, template: r.template, updated_at: r.updated_at })));
        const target = (draftParam && rows.find((r) => r.id === draftParam)) || rows[0];
        setDraftId(target.id);
        setDraftName(target.name);
        setTemplate((target.template as TemplateId) || "classic");
        if (target.data && typeof target.data === "object") {
          setData({ ...INITIAL, ...(target.data as Partial<CVData>) });
        }
        setSaveStatus("saved");
      }
      hydratedRef.current = true;
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user?.id ?? null);
      setAuthLoading(false);
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-save on data/template/name change
  useEffect(() => {
    if (!hydratedRef.current || !userId) return;
    setSaveStatus("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        if (draftId) {
          const { error } = await supabase
            .from("cv_drafts")
            .update({ name: draftName, template, data: data as any })
            .eq("id", draftId);
          if (error) throw error;
        } else {
          const { data: ins, error } = await supabase
            .from("cv_drafts")
            .insert({ user_id: userId, name: draftName, template, data: data as any })
            .select("id,name,template,updated_at")
            .single();
          if (error) throw error;
          if (ins) {
            setDraftId(ins.id);
            setDrafts((d) => [{ id: ins.id, name: ins.name, template: ins.template, updated_at: ins.updated_at }, ...d]);
          }
        }
        setSaveStatus("saved");
        setDrafts((list) =>
          list.map((d) => (d.id === draftId ? { ...d, name: draftName, template, updated_at: new Date().toISOString() } : d)),
        );
      } catch (e) {
        console.error(e);
        setSaveStatus("error");
      }
    }, 1200);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, template, draftName, userId]);

  async function loadDraft(id: string) {
    const { data: row, error } = await supabase
      .from("cv_drafts")
      .select("id,name,template,data")
      .eq("id", id)
      .maybeSingle();
    if (error || !row) {
      toast.error(s.couldNotLoad);
      return;
    }
    hydratedRef.current = false;
    setDraftId(row.id);
    setDraftName(row.name);
    setTemplate((row.template as TemplateId) || "classic");
    setData({ ...INITIAL, ...((row.data as Partial<CVData>) || {}) });
    setSaveStatus("saved");
    setTimeout(() => (hydratedRef.current = true), 50);
  }

  async function newDraft() {
    if (!userId) {
      toast.error(s.loginForNew);
      return;
    }
    hydratedRef.current = false;
    setDraftId(null);
    setDraftName(`${s.defaultDraftName} ${drafts.length + 1}`);
    setData(INITIAL);
    setTemplate("classic");
    setSaveStatus("idle");
    setTimeout(() => (hydratedRef.current = true), 50);
  }

  async function deleteDraft(id: string) {
    if (!confirm(s.confirmDelete)) return;
    const { error } = await supabase.from("cv_drafts").delete().eq("id", id);
    if (error) {
      toast.error(s.couldNotDelete);
      return;
    }
    setDrafts((d) => d.filter((x) => x.id !== id));
    if (draftId === id) {
      hydratedRef.current = false;
      setDraftId(null);
      setData(INITIAL);
      setDraftName(s.defaultDraftName);
      setSaveStatus("idle");
      setTimeout(() => (hydratedRef.current = true), 50);
    }
    toast.success(s.deleted);
  }

  const update = <K extends keyof CVData>(k: K, v: CVData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  // AI assist
  const aiAssist = useServerFn(cvAiAssist);
  const [aiBusy, setAiBusy] = useState<string | null>(null);

  // Compose a plain-text version of the CV for AI analysis.
  function composeCvText(): string {
    const parts: string[] = [];
    if (data.fullName) parts.push(data.fullName);
    if (data.jobTitle) parts.push(data.jobTitle);
    const contact = [data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" • ");
    if (contact) parts.push(contact);
    if (data.summary) parts.push(`\n${s.sectionSummary}\n${data.summary}`);
    const exps = data.experience.filter((e) => e.title || e.company || e.desc);
    if (exps.length) {
      parts.push(`\n${s.sectionExperience}`);
      for (const e of exps) {
        parts.push(`- ${e.title}${e.company ? ` — ${e.company}` : ""}${e.period ? ` (${e.period})` : ""}\n${e.desc}`);
      }
    }
    const edu = data.education.filter((e) => e.degree || e.school);
    if (edu.length) {
      parts.push(`\n${s.sectionEducation}`);
      for (const e of edu) parts.push(`- ${e.degree}${e.school ? ` — ${e.school}` : ""}${e.period ? ` (${e.period})` : ""}`);
    }
    if (data.skills) parts.push(`\n${s.sectionSkills}\n${data.skills}`);
    if (data.languages) parts.push(`\n${s.sectionLangs}\n${data.languages}`);
    return parts.join("\n");
  }

  async function assistSummary() {
    if (!userId) { toast.error(s.loginForAI); return; }
    setAiBusy("summary");
    try {
      const res = await aiAssist({
        data: {
          kind: "summary", template, lang,
          jobTitle: data.jobTitle, context: data.summary,
          meta: { fullName: data.fullName, skills: data.skills },
        },
      });
      update("summary", res.text);
      toast.success(s.summaryDone);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : s.summaryErr);
    } finally { setAiBusy(null); }
  }

  async function assistExperience(exp: Experience) {
    if (!userId) { toast.error(s.loginForAI); return; }
    setAiBusy(exp.id);
    try {
      const res = await aiAssist({
        data: {
          kind: "experience", template, lang,
          jobTitle: data.jobTitle, context: exp.desc,
          meta: { title: exp.title, company: exp.company, period: exp.period },
        },
      });
      setExp(exp.id, { desc: res.text });
      toast.success(s.expDone);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : s.expErr);
    } finally { setAiBusy(null); }
  }

  async function suggestSkills() {
    if (!userId) { toast.error(s.loginForAI); return; }
    setAiBusy("skills");
    try {
      const res = await aiAssist({
        data: { kind: "skills", template, lang, jobTitle: data.jobTitle, context: data.skills, meta: {} },
      });
      update("skills", res.text);
      toast.success(s.skillsSuggested);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : s.aiGenericErr);
    } finally { setAiBusy(null); }
  }

  async function translateCv() {
    if (!userId) { toast.error(s.loginForAI); return; }
    const target: "ar" | "en" = lang === "ar" ? "en" : "ar";
    setAiBusy("translate");
    try {
      const tasks: Promise<void>[] = [];
      if (data.summary.trim()) {
        tasks.push(
          aiAssist({
            data: { kind: "translate", template, lang, context: data.summary, meta: { targetLang: target } },
          }).then((r) => update("summary", r.text)),
        );
      }
      for (const e of data.experience) {
        if (!e.desc.trim()) continue;
        tasks.push(
          aiAssist({
            data: { kind: "translate", template, lang, context: e.desc, meta: { targetLang: target } },
          }).then((r) => setExp(e.id, { desc: r.text })),
        );
      }
      await Promise.all(tasks);
      toast.success(s.translateDone);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : s.aiGenericErr);
    } finally { setAiBusy(null); }
  }

  const [atsOpen, setAtsOpen] = useState(false);
  const [atsResult, setAtsResult] = useState<null | {
    score: number; strengths: string[]; gaps: string[]; keywords_missing: string[]; recommendations: string[];
  }>(null);

  async function runAtsScore() {
    if (!userId) { toast.error(s.loginForAI); return; }
    setAtsOpen(true);
    setAtsResult(null);
    setAiBusy("ats");
    try {
      const res = await aiAssist({
        data: { kind: "ats_score", template, lang, jobTitle: data.jobTitle, context: composeCvText(), meta: {} },
      });
      const parsed = safeJsonParse(res.text) as typeof atsResult;
      if (!parsed || typeof parsed.score !== "number") {
        toast.error(s.aiGenericErr);
        setAtsOpen(false);
        setAtsResult(null);
      } else {
        setAtsResult(parsed);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : s.aiGenericErr);
      setAtsOpen(false);
    } finally { setAiBusy(null); }
  }


  const [jobOpen, setJobOpen] = useState(false);
  const [jobDesc, setJobDesc] = useState("");
  const [jobResult, setJobResult] = useState<null | {
    match_score: number; matched_keywords: string[]; missing_keywords: string[]; tailored_summary: string; suggested_bullets: string[];
  }>(null);

  async function runJobMatch() {
    if (!userId) { toast.error(s.loginForAI); return; }
    if (!jobDesc.trim()) { toast.error(s.jobDescRequired); return; }
    setAiBusy("job");
    setJobResult(null);
    try {
      const res = await aiAssist({
        data: {
          kind: "job_match", template, lang, jobTitle: data.jobTitle,
          context: composeCvText(), meta: { jobDescription: jobDesc.slice(0, 6000) },
        },
      });
      const parsed = safeJsonParse(res.text) as typeof jobResult;
      if (!parsed || typeof parsed.match_score !== "number") {
        toast.error(s.aiGenericErr);
        setJobResult(null);
      } else {
        setJobResult(parsed);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : s.aiGenericErr);
    } finally { setAiBusy(null); }
  }




  const addExp = () =>
    update("experience", [
      ...data.experience,
      { id: uid(), title: "", company: "", period: "", desc: "" },
    ]);
  const rmExp = (id: string) =>
    update("experience", data.experience.filter((e) => e.id !== id));
  const setExp = (id: string, patch: Partial<Experience>) =>
    update(
      "experience",
      data.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    );

  const addEdu = () =>
    update("education", [...data.education, { id: uid(), degree: "", school: "", period: "" }]);
  const rmEdu = (id: string) =>
    update("education", data.education.filter((e) => e.id !== id));
  const setEdu = (id: string, patch: Partial<Education>) =>
    update(
      "education",
      data.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    );

  async function exportPDF() {
    if (!previewRef.current) return;
    setBusy("pdf");
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * imgW) / canvas.width;
      let heightLeft = imgH;
      let position = 0;
      pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH);
      heightLeft -= pageH;
      while (heightLeft > 0) {
        position = heightLeft - imgH;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH);
        heightLeft -= pageH;
      }
      pdf.save(`${data.fullName || "CV"}.pdf`);
      toast.success(s.pdfDone);
    } catch (e) {
      console.error(e);
      toast.error(s.pdfErr);
    } finally {
      setBusy(null);
    }
  }

  function exportATS() {
    setBusy("ats");
    try {
      const esc = (str: string) =>
        (str ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      const section = (title: string, body: string) =>
        body
          ? `<h2 style="font-size:13pt;margin:18pt 0 6pt;border-bottom:1px solid #000;padding-bottom:2pt;">${esc(
              title,
            )}</h2>${body}`
          : "";

      const expHtml = data.experience
        .filter((e) => e.title || e.company || e.desc)
        .map(
          (e) => `
          <div style="margin-bottom:8pt;">
            <div><strong>${esc(e.title)}</strong>${e.company ? ` — ${esc(e.company)}` : ""}</div>
            ${e.period ? `<div style="font-size:10pt;">${esc(e.period)}</div>` : ""}
            ${
              e.desc
                ? `<ul style="margin:4pt 18pt;padding:0;">${e.desc
                    .split(/\n+/)
                    .filter(Boolean)
                    .map((l) => `<li>${esc(l.replace(/^[-•*]\s*/, ""))}</li>`)
                    .join("")}</ul>`
                : ""
            }
          </div>`,
        )
        .join("");

      const eduHtml = data.education
        .filter((e) => e.degree || e.school)
        .map(
          (e) => `
          <div style="margin-bottom:6pt;">
            <div><strong>${esc(e.degree)}</strong>${e.school ? ` — ${esc(e.school)}` : ""}</div>
            ${e.period ? `<div style="font-size:10pt;">${esc(e.period)}</div>` : ""}
          </div>`,
        )
        .join("");

      const skillsHtml = data.skills
        ? `<div>${data.skills
            .split(/[,،\n]+/)
            .map((sk) => sk.trim())
            .filter(Boolean)
            .map(esc)
            .join(" • ")}</div>`
        : "";

      const langHtml = data.languages ? `<div>${esc(data.languages)}</div>` : "";

      const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${esc(data.fullName || "CV")} — ATS</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", "Tahoma", "Arial", sans-serif;
    color: #000; background: #fff;
    font-size: 11pt; line-height: 1.55;
    margin: 0;
  }
  h1 { font-size: 18pt; margin: 0 0 4pt; }
  h2 { font-weight: 700; }
  .meta { font-size: 10pt; margin-bottom: 6pt; }
  ul { list-style: disc; }
  p { margin: 4pt 0; }
  a { color: #000; text-decoration: none; }
</style>
</head>
<body>
  <h1>${esc(data.fullName || "—")}</h1>
  ${data.jobTitle ? `<div style="font-size:12pt;margin-bottom:6pt;">${esc(data.jobTitle)}</div>` : ""}
  <div class="meta">
    ${[data.email, data.phone, data.location, data.linkedin]
      .filter(Boolean)
      .map(esc)
      .join(" | ")}
  </div>
  ${section(s.sectionSummary, data.summary ? `<p>${esc(data.summary)}</p>` : "")}
  ${section(s.sectionExperience, expHtml)}
  ${section(s.sectionEducation, eduHtml)}
  ${section(s.sectionSkills, skillsHtml)}
  ${section(s.sectionLangs, langHtml)}
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.focus(); window.print(); }, 250);
    });
  <\/script>
</body>
</html>`;

      const w = window.open("", "_blank", "width=900,height=1100");
      if (!w) {
        toast.error(s.atsPopup);
        return;
      }
      w.document.open();
      w.document.write(html);
      w.document.close();
      toast.success(s.atsUsePrint);
    } catch (e) {
      console.error(e);
      toast.error(s.atsErr);
    } finally {
      setBusy(null);
    }
  }



  async function exportWord() {
    setBusy("word");
    try {
      const color = TEMPLATES.find((t) => t.id === template)!.color.replace("#", "");
      const heading = (text: string) =>
        new Paragraph({
          spacing: { before: 240, after: 120 },
          border: {
            bottom: { color, space: 1, style: BorderStyle.SINGLE, size: 8 },
          },
          children: [new TextRun({ text, bold: true, size: 26, color })],
        });
      const line = (text: string, opts: { bold?: boolean; size?: number } = {}) =>
        new Paragraph({
          children: [new TextRun({ text, bold: opts.bold, size: opts.size ?? 22 })],
        });

      const children: Paragraph[] = [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: data.fullName || " ", bold: true, size: 40, color }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: data.jobTitle, size: 26 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: [data.email, data.phone, data.location, data.linkedin]
                .filter(Boolean)
                .join("  •  "),
              size: 20,
            }),
          ],
        }),
      ];

      if (data.summary) {
        children.push(heading(s.sectionSummary), line(data.summary));
      }
      if (data.experience.some((e) => e.title || e.company)) {
        children.push(heading(s.sectionExperience));
        for (const e of data.experience) {
          if (!e.title && !e.company) continue;
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: e.title, bold: true, size: 24 }),
                new TextRun({ text: e.company ? `  —  ${e.company}` : "", size: 22 }),
              ],
            }),
            line(e.period, { size: 20 }),
            line(e.desc),
          );
        }
      }
      if (data.education.some((e) => e.degree || e.school)) {
        children.push(heading(s.sectionEducation));
        for (const e of data.education) {
          if (!e.degree && !e.school) continue;
          children.push(
            line(`${e.degree}${e.school ? ` — ${e.school}` : ""}`, { bold: true }),
            line(e.period, { size: 20 }),
          );
        }
      }
      if (data.skills) children.push(heading(s.sectionSkills), line(data.skills));
      if (data.languages) children.push(heading(s.sectionLangs), line(data.languages));

      const doc = new Document({
        styles: {
          default: { document: { run: { font: "Arial", size: 22 } } },
          paragraphStyles: [
            {
              id: "Heading1",
              name: "Heading 1",
              basedOn: "Normal",
              next: "Normal",
              quickFormat: true,
              run: { size: 32, bold: true, font: "Arial" },
            },
          ],
        },
        sections: [
          {
            properties: {
              page: {
                size: { width: 11906, height: 16838 },
                margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 },
              },
            },
            children,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${data.fullName || "CV"}.docx`);
      toast.success(s.wordDone);
    } catch (e) {
      console.error(e);
      toast.error(s.wordErr);
    } finally {
      setBusy(null);
    }
  }

  const fetchTranscript = useServerFn(getExperienceTranscript);
  async function importEvidence() {
    if (!userId) { toast.error(s.loginForAI); return; }
    try {
      const d = await fetchTranscript({} as never) as unknown as {
        competencies: Array<{ competencies?: { name_ar?: string; name_en?: string } | null }>;
        certificates: Array<{ title_ar?: string; title_en?: string }>;
        practiceEvidence?: { items?: Array<{ title: { ar: string; en: string }; passed: boolean }> };
        summary: { completed_tasks: number };
      };
      const ar = lang === "ar";
      const skills = [
        ...d.competencies.map((c) => (ar ? c.competencies?.name_ar : c.competencies?.name_en) ?? ""),
        ...(d.practiceEvidence?.items ?? []).filter((i) => i.passed).map((i) => (ar ? i.title.ar : i.title.en)),
      ].filter(Boolean);
      const certs = d.certificates.map((c) => (ar ? c.title_ar : c.title_en) ?? "").filter(Boolean);
      if (!skills.length && !certs.length && !d.summary.completed_tasks) {
        toast.error(ar ? "لا توجد أدلة محفوظة بعد لاستيرادها" : "No saved evidence to import yet");
        return;
      }
      setData((prev) => ({
        ...prev,
        skills: Array.from(new Set([...prev.skills.split(",").map((x) => x.trim()).filter(Boolean), ...skills])).join(", "),
        experience: [
          ...prev.experience.filter((e) => e.title || e.company),
          {
            id: uid(),
            title: ar ? "تدريب محاكاة موثّق على منصة BMK" : "Documented simulation training on BMK",
            company: "BMK Career Simulation",
            period: "",
            desc: [
              ar ? `مهام منجزة: ${d.summary.completed_tasks}` : `Completed tasks: ${d.summary.completed_tasks}`,
              ...certs.map((c) => (ar ? `شهادة: ${c}` : `Certificate: ${c}`)),
            ].join(" · "),
          },
        ],
      }));
      toast.success(ar ? "تم استيراد أدلتك المحفوظة" : "Your saved evidence was imported");
    } catch {
      toast.error(lang === "ar" ? "تعذر استيراد الأدلة" : "Could not import evidence");
    }
  }
  const dateLocale = lang === "ar" ? "ar" : "en";
  const memoStrings = useMemo(() => s, [s]);

  return (
    <>
      <PageHeader title={memoStrings.pageTitle} subtitle={memoStrings.pageSubtitle} />
      <Section>
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Form */}
          <div className="space-y-6">
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  {saveStatus === "saving" && <Cloud className="h-4 w-4 animate-pulse text-muted-foreground" />}
                  {saveStatus === "saved" && <Cloud className="h-4 w-4 text-emerald-600" />}
                  {saveStatus === "offline" && <CloudOff className="h-4 w-4 text-muted-foreground" />}
                  {saveStatus === "error" && <CloudOff className="h-4 w-4 text-destructive" />}
                  <span className="text-sm text-muted-foreground">
                    {authLoading
                      ? (lang === "ar" ? "جارٍ التحقق من تسجيل الدخول…" : "Checking sign-in…")
                      : !userId
                      ? s.loginToSave
                      : saveStatus === "saving"
                      ? s.saving
                      : saveStatus === "saved"
                      ? s.saved
                      : saveStatus === "error"
                      ? s.saveError
                      : s.autoSaveOn}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="ghost" className="text-xs">
                    <Link to="/cv-builder/manage">{s.manageDrafts}</Link>
                  </Button>
                  <Button size="sm" variant="outline" onClick={importEvidence} disabled={!userId || authLoading}>
                    {lang === "ar" ? "استيراد أدلتي" : "Import my evidence"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={newDraft} disabled={!userId}>
                    <FilePlus2 className="h-4 w-4 me-1" /> {s.newDraft}
                  </Button>
                </div>
              </div>
              {userId && (
                <>
                  <div>
                    <Label>{s.draftName}</Label>
                    <Input
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder={s.draftNamePh}
                    />
                  </div>
                  {drafts.length > 0 && (
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">{s.myDrafts} ({drafts.length})</Label>
                      <div className="max-h-40 overflow-auto border rounded-md divide-y">
                        {drafts.map((d) => (
                          <div
                            key={d.id}
                            className={`flex items-center justify-between gap-2 px-3 py-2 text-sm ${
                              d.id === draftId ? "bg-primary/5" : ""
                            }`}
                          >
                            <button
                              onClick={() => loadDraft(d.id)}
                              className="flex-1 text-start truncate hover:underline"
                            >
                              <span className="font-medium">{d.name}</span>
                              <span className="text-xs text-muted-foreground ms-2">
                                {new Date(d.updated_at).toLocaleDateString(dateLocale)}
                              </span>
                            </button>
                            <button
                              onClick={() => deleteDraft(d.id)}
                              className="text-destructive/70 hover:text-destructive"
                              title={s.delete}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>

            <Card className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                <h3 className="font-semibold">{s.chooseTemplate}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => setTemplate(tpl.id)}
                    className={`px-3 py-2 rounded-md border text-sm transition ${
                      template === tpl.id
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-border hover:border-primary/50"
                    }`}
                    style={{ borderTopColor: tpl.color, borderTopWidth: 3 }}
                  >
                    {tpl.name[lang]}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="font-semibold">{s.personal}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>{s.fullName}</Label>
                  <Input
                    value={data.fullName}
                    onChange={(e) => update("fullName", e.target.value)}
                    placeholder={s.fullNamePh}
                  />
                </div>
                <div>
                  <Label>{s.jobTitle}</Label>
                  <Input
                    value={data.jobTitle}
                    onChange={(e) => update("jobTitle", e.target.value)}
                    placeholder={s.jobTitlePh}
                  />
                </div>
                <div>
                  <Label>{s.email}</Label>
                  <Input
                    value={data.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="name@email.com"
                  />
                </div>
                <div>
                  <Label>{s.phone}</Label>
                  <Input
                    value={data.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="+966 5x xxx xxxx"
                  />
                </div>
                <div>
                  <Label>{s.city}</Label>
                  <Input
                    value={data.location}
                    onChange={(e) => update("location", e.target.value)}
                    placeholder={s.cityPh}
                  />
                </div>
                <div>
                  <Label>LinkedIn</Label>
                  <Input
                    value={data.linkedin}
                    onChange={(e) => update("linkedin", e.target.value)}
                    placeholder="linkedin.com/in/..."
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>{s.summary}</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={assistSummary}
                    disabled={aiBusy !== null || !userId}
                    title={userId ? s.aiHelpTitle : s.aiHelpDisabled}
                    className="h-7 px-2 text-xs text-primary hover:text-primary"
                  >
                    {aiBusy === "summary" ? (
                      <Loader2 className="h-3.5 w-3.5 me-1 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 me-1" />
                    )}
                    {aiBusy === "summary" ? s.aiWriting : s.aiWrite}
                  </Button>
                </div>
                <Textarea
                  rows={4}
                  value={data.summary}
                  onChange={(e) => update("summary", e.target.value)}
                  placeholder={s.summaryPh}
                />
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{s.experience}</h3>
                <Button size="sm" variant="outline" onClick={addExp}>
                  <Plus className="h-4 w-4 me-1" /> {s.add}
                </Button>
              </div>
              {data.experience.map((exp) => (
                <div key={exp.id} className="border rounded-md p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder={s.expTitlePh}
                      value={exp.title}
                      onChange={(e) => setExp(exp.id, { title: e.target.value })}
                    />
                    <Input
                      placeholder={s.companyPh}
                      value={exp.company}
                      onChange={(e) => setExp(exp.id, { company: e.target.value })}
                    />
                    <Input
                      className="col-span-2"
                      placeholder={s.periodPh}
                      value={exp.period}
                      onChange={(e) => setExp(exp.id, { period: e.target.value })}
                    />
                  </div>
                  <Textarea
                    rows={3}
                    placeholder={s.expDescPh}
                    value={exp.desc}
                    onChange={(e) => setExp(exp.id, { desc: e.target.value })}
                  />
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => assistExperience(exp)}
                      disabled={aiBusy !== null || !userId}
                      className="h-7 px-2 text-xs text-primary hover:text-primary"
                    >
                      {aiBusy === exp.id ? (
                        <Loader2 className="h-3.5 w-3.5 me-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 me-1" />
                      )}
                      {aiBusy === exp.id ? s.aiWriting : s.aiRephrase}
                    </Button>
                    {data.experience.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => rmExp(exp.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 me-1" /> {s.delete}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{s.education}</h3>
                <Button size="sm" variant="outline" onClick={addEdu}>
                  <Plus className="h-4 w-4 me-1" /> {s.add}
                </Button>
              </div>
              {data.education.map((edu) => (
                <div key={edu.id} className="border rounded-md p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder={s.degreePh}
                      value={edu.degree}
                      onChange={(e) => setEdu(edu.id, { degree: e.target.value })}
                    />
                    <Input
                      placeholder={s.schoolPh}
                      value={edu.school}
                      onChange={(e) => setEdu(edu.id, { school: e.target.value })}
                    />
                    <Input
                      className="col-span-2"
                      placeholder={s.periodOnlyPh}
                      value={edu.period}
                      onChange={(e) => setEdu(edu.id, { period: e.target.value })}
                    />
                  </div>
                  {data.education.length > 1 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => rmEdu(edu.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 me-1" /> {s.delete}
                    </Button>
                  )}
                </div>
              ))}
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="font-semibold">{s.skillsAndLang}</h3>
              <div>
                <Label>{s.skills}</Label>
                <Textarea
                  rows={2}
                  value={data.skills}
                  onChange={(e) => update("skills", e.target.value)}
                  placeholder={s.skillsPh}
                />
              </div>
              <div>
                <Label>{s.langs}</Label>
                <Input
                  value={data.languages}
                  onChange={(e) => update("languages", e.target.value)}
                  placeholder={s.langsPh}
                />
              </div>
            </Card>

            {welcomeOpen && (
              <Card className="p-4 border-primary/40 bg-gradient-to-br from-primary/5 to-transparent flex items-start gap-3">
                <PartyPopper className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-semibold">{s.welcomeTitle}</div>
                  <p className="text-sm text-muted-foreground mt-1">{s.welcomeBody}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setWelcomeOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </Card>
            )}

            <Card className="p-5 space-y-3 border-primary/30">
              <div className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">{s.aiStudio}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary ms-auto">{s.proBadge}</span>
              </div>
              <p className="text-xs text-muted-foreground">{s.aiStudioHint}</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={suggestSkills} disabled={!userId || aiBusy !== null}>
                  {aiBusy === "skills" ? <Loader2 className="h-4 w-4 me-1 animate-spin" /> : <Sparkles className="h-4 w-4 me-1" />}
                  {s.aiSuggestSkills}
                </Button>
                <Button variant="outline" size="sm" onClick={translateCv} disabled={!userId || aiBusy !== null}>
                  {aiBusy === "translate" ? <Loader2 className="h-4 w-4 me-1 animate-spin" /> : <Languages className="h-4 w-4 me-1" />}
                  {s.aiTranslate}
                </Button>
                <Button variant="outline" size="sm" onClick={runAtsScore} disabled={!userId || aiBusy !== null}>
                  <BarChart3 className="h-4 w-4 me-1" />
                  {s.aiAtsScore}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setJobOpen(true)} disabled={!userId}>
                  <Target className="h-4 w-4 me-1" />
                  {s.aiJobMatch}
                </Button>
              </div>
            </Card>

            <Dialog open={atsOpen} onOpenChange={setAtsOpen}>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{s.atsDialogTitle}</DialogTitle>
                  <DialogDescription>{s.atsDialogDesc}</DialogDescription>
                </DialogHeader>
                {!atsResult ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" /> {s.atsAnalyzing}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1 text-sm">
                        <span>{s.atsScoreLabel}</span>
                        <span className="font-bold text-primary">{atsResult.score}/100</span>
                      </div>
                      <Progress value={atsResult.score} />
                    </div>
                    {atsResult.strengths?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1">{s.atsStrengths}</div>
                        <ul className="text-xs list-disc ps-4 space-y-0.5">{atsResult.strengths.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                    {atsResult.gaps?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1">{s.atsGaps}</div>
                        <ul className="text-xs list-disc ps-4 space-y-0.5">{atsResult.gaps.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                    {atsResult.keywords_missing?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1">{s.atsMissingKw}</div>
                        <div className="flex flex-wrap gap-1">{atsResult.keywords_missing.map((k, i) =>
                          <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-muted">{k}</span>)}</div></div>
                    )}
                    {atsResult.recommendations?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1">{s.atsRecs}</div>
                        <ul className="text-xs list-disc ps-4 space-y-0.5">{atsResult.recommendations.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>

            <Dialog open={jobOpen} onOpenChange={setJobOpen}>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{s.jobDialogTitle}</DialogTitle>
                  <DialogDescription>{s.jobDialogDesc}</DialogDescription>
                </DialogHeader>
                <Textarea rows={6} value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} placeholder={s.jobDescPh} />
                <Button onClick={runJobMatch} disabled={aiBusy === "job"} className="w-full">
                  {aiBusy === "job" ? <Loader2 className="h-4 w-4 me-2 animate-spin" /> : <Target className="h-4 w-4 me-2" />}
                  {s.jobRun}
                </Button>
                {jobResult && (
                  <div className="space-y-3 mt-2">
                    <div>
                      <div className="flex items-center justify-between mb-1 text-sm">
                        <span>{s.jobMatchScore}</span>
                        <span className="font-bold text-primary">{jobResult.match_score}/100</span>
                      </div>
                      <Progress value={jobResult.match_score} />
                    </div>
                    {jobResult.matched_keywords?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1 flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-600" />{s.jobMatched}</div>
                        <div className="flex flex-wrap gap-1">{jobResult.matched_keywords.map((k, i) =>
                          <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700">{k}</span>)}</div></div>
                    )}
                    {jobResult.missing_keywords?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1">{s.jobMissing}</div>
                        <div className="flex flex-wrap gap-1">{jobResult.missing_keywords.map((k, i) =>
                          <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-muted">{k}</span>)}</div></div>
                    )}
                    {jobResult.tailored_summary && (
                      <div><div className="text-xs font-semibold mb-1">{s.jobTailored}</div>
                        <p className="text-xs bg-muted/50 p-2 rounded">{jobResult.tailored_summary}</p>
                        <Button size="sm" variant="ghost" className="mt-1 h-7 text-xs"
                          onClick={() => { update("summary", jobResult.tailored_summary); setJobOpen(false); toast.success(s.summaryDone); }}>
                          {s.applySummary}
                        </Button></div>
                    )}
                    {jobResult.suggested_bullets?.length > 0 && (
                      <div><div className="text-xs font-semibold mb-1">{s.jobBullets}</div>
                        <ul className="text-xs list-disc ps-4 space-y-0.5">{jobResult.suggested_bullets.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>

            <div className="flex flex-wrap gap-3 sticky bottom-4">
              <Button onClick={exportPDF} disabled={busy !== null} className="flex-1 min-w-[140px]">
                <Download className="h-4 w-4 me-2" />
                {busy === "pdf" ? s.exporting : s.exportPDF}
              </Button>
              <Button
                onClick={exportATS}
                disabled={busy !== null}
                variant="outline"
                className="flex-1 min-w-[140px]"
                title={s.atsHint}
              >
                <FileText className="h-4 w-4 me-2" />
                {busy === "ats" ? s.exporting : s.exportATS}
              </Button>
              <Button
                onClick={exportWord}
                disabled={busy !== null}
                variant="secondary"
                className="flex-1"
              >
                <FileText className="h-4 w-4 me-2" />
                {busy === "word" ? s.exporting : s.exportWord}
              </Button>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:sticky lg:top-4 self-start">
            <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
              <Eye className="h-4 w-4" /> {s.livePreview}
            </div>
            <div className="bg-muted/30 rounded-lg p-2 sm:p-3 overflow-x-hidden overflow-y-auto max-h-[85vh]">
              <div ref={previewRef}>
                <CVPreview data={data} template={template} lang={lang} dir={dir} />
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

function CVPreview({
  data,
  template,
  lang,
  dir,
}: {
  data: CVData;
  template: TemplateId;
  lang: "ar" | "en";
  dir: "rtl" | "ltr";
}) {
  const s = STRINGS[lang];
  const color = TEMPLATES.find((t) => t.id === template)!.color;
  const baseStyle: React.CSSProperties = {
    background: "#fff",
    color: "#111",
    width: "min(210mm, 100%)",
    minHeight: "auto",
    padding: "clamp(12px, 5vw, 18mm)",
    fontFamily: "Arial, sans-serif",
    direction: dir,
    fontSize: "13px",
    lineHeight: 1.6,
    margin: "0 auto",
    boxShadow: "0 1px 3px rgba(0,0,0,.08)",
  };

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2
      style={{
        color,
        fontSize: 16,
        fontWeight: 700,
        margin: "16px 0 8px",
        paddingBottom: 4,
        borderBottom: `2px solid ${color}`,
      }}
    >
      {children}
    </h2>
  );

  const Header = () => {
    if (template === "modern") {
      return (
        <div style={{ background: color, color: "#fff", padding: 20, margin: "-18mm -18mm 16px" }}>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{data.fullName || s.yourName}</div>
          <div style={{ fontSize: 15, opacity: 0.9 }}>{data.jobTitle}</div>
          <div style={{ fontSize: 12, marginTop: 8, opacity: 0.9 }}>
            {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" • ")}
          </div>
        </div>
      );
    }
    if (template === "elegant") {
      return (
        <div style={{ textAlign: "center", borderBottom: `3px double ${color}`, paddingBottom: 12 }}>
          <div style={{ fontSize: 30, fontWeight: 700, color, letterSpacing: 1 }}>
            {data.fullName || s.yourName}
          </div>
          <div style={{ fontSize: 14, fontStyle: "italic", marginTop: 4 }}>{data.jobTitle}</div>
          <div style={{ fontSize: 12, marginTop: 6, color: "#555" }}>
            {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" • ")}
          </div>
        </div>
      );
    }
    if (template === "minimal") {
      return (
        <div style={{ borderBottom: "1px solid #ddd", paddingBottom: 10 }}>
          <div style={{ fontSize: 26, fontWeight: 600 }}>{data.fullName || s.yourName}</div>
          <div style={{ fontSize: 13, color: "#666" }}>{data.jobTitle}</div>
          <div style={{ fontSize: 11, marginTop: 6, color: "#666" }}>
            {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" | ")}
          </div>
        </div>
      );
    }
    if (template === "executive") {
      const sideBorderKey = dir === "rtl" ? "borderRight" : "borderLeft";
      const padKey = dir === "rtl" ? "paddingRight" : "paddingLeft";
      return (
        <div
          style={{
            [sideBorderKey]: `5px solid ${color}`,
            [padKey]: 14,
            marginBottom: 8,
          } as React.CSSProperties}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color }}>
            {data.fullName || s.yourName}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{data.jobTitle}</div>
          <div style={{ fontSize: 12, marginTop: 6, color: "#555" }}>
            {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" • ")}
          </div>
        </div>
      );
    }
    // classic
    return (
      <div style={{ textAlign: "center", paddingBottom: 10 }}>
        <div style={{ fontSize: 28, fontWeight: 700, color }}>{data.fullName || s.yourName}</div>
        <div style={{ fontSize: 14, color: "#444" }}>{data.jobTitle}</div>
        <div style={{ fontSize: 12, marginTop: 6, color: "#555" }}>
          {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(" • ")}
        </div>
      </div>
    );
  };

  return (
    <div style={baseStyle}>
      <Header />
      {data.summary && (
        <>
          <SectionTitle>{s.sectionSummary}</SectionTitle>
          <p style={{ whiteSpace: "pre-wrap" }}>{data.summary}</p>
        </>
      )}
      {data.experience.some((e) => e.title || e.company) && (
        <>
          <SectionTitle>{s.sectionExperience}</SectionTitle>
          {data.experience
            .filter((e) => e.title || e.company)
            .map((e) => (
              <div key={e.id} style={{ marginBottom: 10 }}>
                <div style={{ fontWeight: 700 }}>
                  {e.title}
                  {e.company && <span style={{ fontWeight: 500 }}> — {e.company}</span>}
                </div>
                <div style={{ fontSize: 11, color: "#666" }}>{e.period}</div>
                <div style={{ whiteSpace: "pre-wrap" }}>{e.desc}</div>
              </div>
            ))}
        </>
      )}
      {data.education.some((e) => e.degree || e.school) && (
        <>
          <SectionTitle>{s.sectionEducation}</SectionTitle>
          {data.education
            .filter((e) => e.degree || e.school)
            .map((e) => (
              <div key={e.id} style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 700 }}>
                  {e.degree}
                  {e.school && <span style={{ fontWeight: 500 }}> — {e.school}</span>}
                </div>
                <div style={{ fontSize: 11, color: "#666" }}>{e.period}</div>
              </div>
            ))}
        </>
      )}
      {data.skills && (
        <>
          <SectionTitle>{s.sectionSkills}</SectionTitle>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {data.skills.split(",").map((sk, i) => (
              <span
                key={i}
                style={{
                  background: `${color}15`,
                  color,
                  padding: "3px 10px",
                  borderRadius: 12,
                  fontSize: 12,
                }}
              >
                {sk.trim()}
              </span>
            ))}
          </div>
        </>
      )}
      {data.languages && (
        <>
          <SectionTitle>{s.sectionLangs}</SectionTitle>
          <p>{data.languages}</p>
        </>
      )}
    </div>
  );
}
