import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat, AIGatewayError, aiErrorMessage } from "./ai-gateway.server";
import { promptField, untrustedBlock, UNTRUSTED_DATA_RULE } from "@/lib/prompt-safety";

type AssistKind =
  | "summary"
  | "experience"
  | "improve"
  | "skills"
  | "translate"
  | "ats_score"
  | "job_match";

type Lang = "ar" | "en";

interface AssistInput {
  kind: AssistKind;
  template: string;
  lang: Lang;
  jobTitle?: string;
  context: string;
  meta?: {
    fullName?: string;
    company?: string;
    period?: string;
    title?: string;
    skills?: string;
    summary?: string;
    experienceText?: string;
    educationText?: string;
    jobDescription?: string;
    targetLang?: Lang;
  };
}

const TEMPLATE_TONE_AR: Record<string, string> = {
  classic: "نبرة كلاسيكية رسمية ومتزنة",
  modern: "نبرة عصرية ديناميكية وموجزة",
  elegant: "نبرة أنيقة راقية مع لمسة سردية",
  minimal: "نبرة بسيطة مباشرة بلا حشو",
  executive: "نبرة تنفيذية قيادية تركّز على الأثر والأرقام",
};

const TEMPLATE_TONE_EN: Record<string, string> = {
  classic: "a classic, formal and balanced tone",
  modern: "a modern, dynamic and concise tone",
  elegant: "an elegant, refined tone with a narrative touch",
  minimal: "a minimal, direct tone with no filler",
  executive: "an executive, leadership tone focused on impact and numbers",
};

function systemFor(lang: Lang, template: string) {
  if (lang === "en") {
    const tone = TEMPLATE_TONE_EN[template] ?? TEMPLATE_TONE_EN.classic;
    return (
      "You are a senior CV writer specialized in accounting and finance. " +
      "Write in clean professional English, no fluff, focused on measurable achievements and strong action verbs. " +
      `Follow ${tone}. Never invent numbers, employers, or facts not in the input. ` +
      "Return only the finished text — no titles, no commentary, no quotes. " + UNTRUSTED_DATA_RULE
    );
  }
  const tone = TEMPLATE_TONE_AR[template] ?? TEMPLATE_TONE_AR.classic;
  return (
    "أنت كاتب سير ذاتية محترف متخصص في المحاسبة والمالية. " +
    "أعد صياغة النص بلغة عربية فصيحة سليمة، خالية من الحشو والمبالغة، " +
    "مع التركيز على الإنجازات القابلة للقياس وأفعال البداية القوية. " +
    `التزم ${tone}. لا تخترع أرقاماً أو شركات لم ترد في المدخلات. ` +
    "أعد النص الجاهز فقط بدون عناوين أو تعليقات أو علامات اقتباس. " + UNTRUSTED_DATA_RULE
  );
}

const KINDS: readonly AssistKind[] = [
  "summary",
  "experience",
  "improve",
  "skills",
  "translate",
  "ats_score",
  "job_match",
];

export const cvAiAssist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown): AssistInput => {
    const i = input as Partial<AssistInput>;
    if (!i || !KINDS.includes(i.kind as AssistKind)) {
      throw new Error("invalid kind");
    }
    const lang: Lang = i.lang === "en" ? "en" : "ar";
    return {
      kind: i.kind as AssistKind,
      template: String(i.template ?? "classic"),
      lang,
      jobTitle: i.jobTitle ? String(i.jobTitle).slice(0, 200) : undefined,
      context: String(i.context ?? "").slice(0, 8000),
      meta: i.meta ?? {},
    };
  })
  .handler(async ({ data, context }) => {
    const isAr = data.lang === "ar";
    const system = systemFor(data.lang, data.template);
    let userPrompt = "";

    switch (data.kind) {
      case "summary":
        userPrompt = isAr
          ? `اكتب ملخصاً مهنياً قصيراً (3-5 جمل) لسيرة ذاتية` +
            (data.jobTitle ? ` للوظيفة: ${promptField(data.jobTitle,120)}.` : ".") +
            (data.meta?.skills ? ` أبرز المهارات: ${promptField(data.meta.skills,300)}.` : "") +
            `\n\nالنص أو الأفكار الحالية:\n${untrustedBlock("cv_context", data.context || "(فارغ — اقترح ملخصاً بناءً على الوظيفة والمهارات أعلاه)", 8000)}`
          : `Write a short professional summary (3-5 sentences) for a CV` +
            (data.jobTitle ? ` for the role: ${promptField(data.jobTitle,120)}.` : ".") +
            (data.meta?.skills ? ` Key skills: ${promptField(data.meta.skills,300)}.` : "") +
            `\n\nCurrent text or notes:\n${untrustedBlock("cv_context", data.context || "(empty — draft one based on the role and skills above)", 8000)}`;
        break;

      case "experience":
        userPrompt = isAr
          ? `أعد صياغة وصف الخبرة التالية في 3-5 نقاط احترافية مختصرة، كل نقطة تبدأ بفعل قوي وتُبرز الأثر. ` +
            `استخدم رمز "• " في بداية كل سطر.\n\n` +
            `المسمى: ${promptField(data.meta?.title ?? "",120)}\nالشركة: ${promptField(data.meta?.company ?? "",120)}\nالفترة: ${promptField(data.meta?.period ?? "",60)}\n\n` +
            `النص الحالي:\n${untrustedBlock("cv_context", data.context || "(فارغ — اقترح مهام وإنجازات نموذجية تناسب هذا المسمى)", 8000)}`
          : `Rewrite the following experience into 3-5 concise professional bullet points, each starting with a strong action verb and highlighting impact. ` +
            `Prefix each line with "• ".\n\n` +
            `Title: ${promptField(data.meta?.title ?? "",120)}\nCompany: ${promptField(data.meta?.company ?? "",120)}\nPeriod: ${promptField(data.meta?.period ?? "",60)}\n\n` +
            `Current text:\n${untrustedBlock("cv_context", data.context || "(empty — suggest typical duties and achievements for this title)", 8000)}`;
        break;

      case "improve":
        userPrompt = isAr
          ? `حسّن النص التالي دون تغيير الحقائق: اجعله أكثر احترافية وأثراً، مع أفعال بداية قوية وأرقام إن وُجدت. ` +
            `أعد النص فقط.\n\n${untrustedBlock("cv_context", data.context, 8000)}`
          : `Improve the following text without changing any facts: make it more professional and impactful, use strong action verbs and preserve any numbers. ` +
            `Return only the rewritten text.\n\n${untrustedBlock("cv_context", data.context, 8000)}`;
        break;

      case "skills":
        userPrompt = isAr
          ? `اقترح قائمة من 10-14 مهارة احترافية مناسبة للوظيفة: ${promptField(data.jobTitle ?? "(غير محدد)",120)}. ` +
            `اخلط بين المهارات التقنية والمعايير المهنية (IFRS, IPSAS, ERP...) والمهارات الشخصية. ` +
            `أعدها كسطر واحد مفصولة بفواصل، بدون ترقيم أو شرح.\n\nالسياق الحالي:\n${untrustedBlock("cv_context", data.context || "(لا يوجد)", 8000)}`
          : `Suggest a list of 10-14 professional skills suited to the role: ${promptField(data.jobTitle ?? "(unspecified)",120)}. ` +
            `Mix technical skills, professional standards (IFRS, IPSAS, ERP...) and soft skills. ` +
            `Return them as a single comma-separated line, no numbering or commentary.\n\nCurrent context:\n${untrustedBlock("cv_context", data.context || "(none)", 8000)}`;
        break;

      case "translate": {
        const target = data.meta?.targetLang === "en" ? "en" : "ar";
        userPrompt =
          target === "en"
            ? `Translate the following CV text into professional English while preserving structure and bullet markers. Return only the translation.\n\n${untrustedBlock("cv_context", data.context, 8000)}`
            : `ترجم نص السيرة الذاتية التالي إلى العربية الفصحى مع الحفاظ على البنية ورموز النقاط. أعد النص فقط.\n\n${untrustedBlock("cv_context", data.context, 8000)}`;
        break;
      }

      case "ats_score":
        userPrompt = isAr
          ? `أنت خبير ATS. حلّل السيرة الذاتية التالية للوظيفة (${promptField(data.jobTitle ?? "غير محددة",120)}) وأعد الرد بصيغة JSON صارمة فقط بدون أي نص إضافي:
{"score": رقم 0-100, "strengths": ["..."], "gaps": ["..."], "keywords_missing": ["..."], "recommendations": ["..."]}

نص السيرة:
${untrustedBlock("cv_context", data.context, 8000)}`
          : `You are an ATS expert. Analyze the following CV for the role (${promptField(data.jobTitle ?? "unspecified",120)}) and reply with STRICT JSON only, no extra text:
{"score": number 0-100, "strengths": ["..."], "gaps": ["..."], "keywords_missing": ["..."], "recommendations": ["..."]}

CV text:
${untrustedBlock("cv_context", data.context, 8000)}`;
        break;

      case "job_match":
        userPrompt = isAr
          ? `قارن السيرة الذاتية بالوصف الوظيفي وأعد JSON صارم فقط:
{"match_score": 0-100, "matched_keywords": ["..."], "missing_keywords": ["..."], "tailored_summary": "ملخص مقترح 3-4 جمل مخصص للوظيفة", "suggested_bullets": ["نقطة قابلة للإضافة", "..."]}

الوصف الوظيفي:
${untrustedBlock("job_description", data.meta?.jobDescription ?? "", 8000)}

السيرة الذاتية:
${untrustedBlock("cv_context", data.context, 8000)}`
          : `Compare the CV against the job description and return STRICT JSON only:
{"match_score": 0-100, "matched_keywords": ["..."], "missing_keywords": ["..."], "tailored_summary": "3-4 sentence summary tailored to the role", "suggested_bullets": ["addable bullet", "..."]}

Job description:
${untrustedBlock("job_description", data.meta?.jobDescription ?? "", 8000)}

CV:
${untrustedBlock("cv_context", data.context, 8000)}`;
        break;
    }

    try {
      const res = await aiChat({
        messages: [
          { role: "system", content: system },
          { role: "user", content: userPrompt },
        ],
        temperature: data.kind === "ats_score" || data.kind === "job_match" ? 0.2 : 0.6,
        userId: context.userId,
        operation: `cv_${data.kind}`,
        agentCode: "cv_writer",
      });
      const cleaned = res.content.trim().replace(/^["'`]+|["'`]+$/g, "");
      return { text: cleaned };
    } catch (err) {
      const message = aiErrorMessage(err, data.lang);
      const status = err instanceof AIGatewayError ? err.status ?? 500 : 500;
      throw new Response(message, { status });
    }
  });
