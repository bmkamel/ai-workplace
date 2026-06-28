import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat } from "@/lib/ai-gateway.server";

const AnalyzeInput = z.object({
  fileName: z.string().optional(),
  rawText: z.string().min(20).max(50000),
  language: z.enum(["ar", "en"]).default("ar"),
});

const AnalysisSchema = z.object({
  summary: z.string(),
  skills: z.array(z.string()),
  years_experience: z.number(),
  fields: z.array(z.string()),
  recommended_level: z.string(),
  ai_score: z.number().min(0).max(100),
  ai_feedback: z.string(),
});

export const analyzeCv = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => AnalyzeInput.parse(input))
  .handler(async ({ data, context }) => {
    const sys =
      data.language === "ar"
        ? "أنت محلل سير ذاتية متخصص في المحاسبة والمالية. حلّل السيرة وأخرج JSON فقط بالحقول المطلوبة. اللغة العربية."
        : "You are a CV analyst specialized in accounting and finance. Analyze and return JSON only with required fields.";

    const { content } = await aiChat({
      jsonMode: true,
      messages: [
        { role: "system", content: sys },
        {
          role: "user",
          content: `Analyze this CV. Return ONLY a JSON object with keys: summary (string, 2-3 sentences), skills (string[]), years_experience (number), fields (string[] of accounting/finance domains), recommended_level (one of: non-accountants, fresh-graduate, accounting-basics, assistant-accountant, accountant, senior-accountant, chief-accountant, finance-manager), ai_score (0-100 readiness for accounting work), ai_feedback (2-3 sentences ${data.language === "ar" ? "بالعربية" : "in English"}).\n\nCV:\n${data.rawText}`,
        },
      ],
    });
    let parsed;
    try {
      parsed = AnalysisSchema.parse(JSON.parse(content));
    } catch {
      parsed = {
        summary: content.slice(0, 400),
        skills: [],
        years_experience: 0,
        fields: [],
        recommended_level: "fresh-graduate",
        ai_score: 50,
        ai_feedback: data.language === "ar" ? "تم التحليل، يرجى مراجعة البيانات." : "Analysis complete, please review.",
      };
    }

    const { data: row, error } = await context.supabase
      .from("cv_analyses")
      .insert({
        user_id: context.userId,
        file_name: data.fileName ?? null,
        raw_text: data.rawText,
        summary: parsed.summary,
        skills: parsed.skills,
        years_experience: parsed.years_experience,
        fields: parsed.fields,
        recommended_level: parsed.recommended_level,
        ai_score: parsed.ai_score,
        ai_feedback: parsed.ai_feedback,
        language: data.language,
      })
      .select()
      .single();

    if (error) throw error;
    return row;
  });
