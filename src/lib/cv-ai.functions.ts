import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat, AIGatewayError, aiErrorMessage } from "./ai-gateway.server";

type AssistKind = "summary" | "experience";

interface AssistInput {
  kind: AssistKind;
  template: string;
  jobTitle?: string;
  context: string; // current text or experience description
  meta?: {
    fullName?: string;
    company?: string;
    period?: string;
    title?: string;
    skills?: string;
  };
}

const TEMPLATE_TONE: Record<string, string> = {
  classic: "نبرة كلاسيكية رسمية ومتزنة",
  modern: "نبرة عصرية ديناميكية وموجزة",
  elegant: "نبرة أنيقة راقية مع لمسة سردية",
  minimal: "نبرة بسيطة مباشرة بلا حشو",
  executive: "نبرة تنفيذية قيادية تركّز على الأثر والأرقام",
};

export const cvAiAssist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown): AssistInput => {
    const i = input as Partial<AssistInput>;
    if (!i || (i.kind !== "summary" && i.kind !== "experience")) {
      throw new Error("invalid kind");
    }
    return {
      kind: i.kind,
      template: String(i.template ?? "classic"),
      jobTitle: i.jobTitle ? String(i.jobTitle).slice(0, 200) : undefined,
      context: String(i.context ?? "").slice(0, 4000),
      meta: i.meta ?? {},
    };
  })
  .handler(async ({ data, context }) => {
    const tone = TEMPLATE_TONE[data.template] ?? TEMPLATE_TONE.classic;

    const systemAr =
      "أنت كاتب سير ذاتية محترف متخصص في المحاسبة والمالية. " +
      "أعد صياغة النص بلغة عربية فصيحة سليمة، خالية من الحشو والمبالغة، " +
      "مع التركيز على الإنجازات القابلة للقياس وأفعال البداية القوية. " +
      `التزم ${tone}. لا تخترع أرقاماً أو شركات لم ترد في المدخلات. ` +
      "أعد النص الجاهز فقط بدون عناوين أو تعليقات أو علامات اقتباس.";

    let userPrompt = "";
    if (data.kind === "summary") {
      userPrompt =
        `اكتب ملخصاً مهنياً قصيراً (3-5 جمل) لسيرة ذاتية` +
        (data.jobTitle ? ` للوظيفة: ${data.jobTitle}.` : ".") +
        (data.meta?.skills ? ` أبرز المهارات: ${data.meta.skills}.` : "") +
        `\n\nالنص أو الأفكار الحالية من المستخدم:\n"""${data.context || "(فارغ — اقترح ملخصاً بناءً على الوظيفة والمهارات أعلاه)"}"""`;
    } else {
      userPrompt =
        `أعد صياغة وصف الخبرة التالية في 3-5 نقاط احترافية مختصرة، كل نقطة تبدأ بفعل قوي وتُبرز الأثر. ` +
        `استخدم رمز "• " في بداية كل سطر.\n\n` +
        `المسمى: ${data.meta?.title ?? ""}\nالشركة: ${data.meta?.company ?? ""}\nالفترة: ${data.meta?.period ?? ""}\n\n` +
        `النص الحالي:\n"""${data.context || "(فارغ — اقترح مهام وإنجازات نموذجية تناسب هذا المسمى)"}"""`;
    }

    try {
      const res = await aiChat({
        messages: [
          { role: "system", content: systemAr },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.6,
        userId: context.userId,
        operation: `cv_${data.kind}`,
        agentCode: "cv_writer",
      });
      const cleaned = res.content.trim().replace(/^["'`]+|["'`]+$/g, "");
      return { text: cleaned };
    } catch (err) {
      const message = aiErrorMessage(err, "ar");
      const status = err instanceof AIGatewayError ? err.status ?? 500 : 500;
      throw new Response(message, { status });
    }
  });
