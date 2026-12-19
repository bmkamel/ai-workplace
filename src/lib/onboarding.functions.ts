import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat } from "@/lib/ai-gateway.server";
import { onboardingSelectionComplete } from "@/lib/graduate-journey";
import { firstNameOnly } from "@/lib/preferred-name";
import { untrustedBlock, UNTRUSTED_DATA_RULE } from "@/lib/prompt-safety";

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
        ? "أنت محلل سير ذاتية متخصص في المحاسبة والمالية. حلّل السيرة وأخرج JSON فقط بالحقول المطلوبة. اللغة العربية. " + UNTRUSTED_DATA_RULE
        : "You are a CV analyst specialized in accounting and finance. Analyze and return JSON only with required fields. " + UNTRUSTED_DATA_RULE;

    const { content } = await aiChat({
      jsonMode: true,
      messages: [
        { role: "system", content: sys },
        {
          role: "user",
          content: `Analyze this CV. Return ONLY a JSON object with keys: summary (string, 2-3 sentences), skills (string[]), years_experience (number), fields (string[] of accounting/finance domains), recommended_level (one of: non-accountants, fresh-graduate, accounting-basics, assistant-accountant, accountant, senior-accountant, chief-accountant, finance-manager), ai_score (0-100 readiness for accounting work), ai_feedback (2-3 sentences ${data.language === "ar" ? "بالعربية" : "in English"}).\n\n${untrustedBlock("cv_text", data.rawText, 20000)}`,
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

    // cv_analyses is server-write-only (0032): ai_score comes from the
    // validated analysis above, never from a client-writable row.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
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

/**
 * Server-validated onboarding persistence (clean graduate journey).
 *
 * Previously the browser upserted user_onboarding directly: completion
 * could be set with null/invalid selections, and the preferred form of
 * address lived only in localStorage (lost on another device). Now the
 * server derives user_id from the session, verifies every referenced
 * country/industry/job level exists and is active, refuses completion
 * until all three are chosen, and stores the preferred address in auth
 * user metadata so it follows the learner across devices. No DDL.
 */
const OnboardingInput = z
  .object({
    countryId: z.string().uuid().nullable(),
    industryId: z.string().uuid().nullable(),
    levelId: z.string().uuid().nullable(),
    currentStep: z.number().int().min(1).max(5),
    complete: z.boolean(),
    preferredName: z.string().trim().max(80).optional(),
    addressTitle: z.enum(["ustadh", "ustadha", "none"]).optional(),
  })
  .strict();

async function assertActiveReference(
  supabase: { from: (table: string) => any },
  table: "countries" | "industries" | "job_levels",
  id: string | null,
  label: string,
) {
  if (!id) return;
  const { data, error } = await supabase
    .from(table)
    .select("id")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Could not verify ${label}`);
  if (!data) throw new Error(`Selected ${label} is not available`);
}

export const saveOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => OnboardingInput.parse(input))
  .handler(async ({ data, context }) => {
    const selection = {
      countryId: data.countryId,
      industryId: data.industryId,
      levelId: data.levelId,
    };
    if (data.complete && !onboardingSelectionComplete(selection)) {
      throw new Error("Choose country, industry and job level before completing onboarding");
    }
    await Promise.all([
      assertActiveReference(context.supabase, "countries", data.countryId, "country"),
      assertActiveReference(context.supabase, "industries", data.industryId, "industry"),
      assertActiveReference(context.supabase, "job_levels", data.levelId, "job level"),
    ]);

    const { data: existing, error: existingError } = await context.supabase
      .from("user_onboarding")
      .select("completed,completed_at")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (existingError) throw new Error("Could not read onboarding progress");

    // A completed learner re-saving a full selection stays completed;
    // a partial save can never downgrade or fabricate completion.
    const completed =
      data.complete || (existing?.completed === true && onboardingSelectionComplete(selection));
    const { data: row, error } = await context.supabase
      .from("user_onboarding")
      .upsert(
        {
          user_id: context.userId,
          country_id: data.countryId,
          industry_id: data.industryId,
          job_level_id: data.levelId,
          current_step: completed ? 5 : data.currentStep,
          completed,
          completed_at: completed
            ? (existing?.completed_at ?? new Date().toISOString())
            : null,
        },
        { onConflict: "user_id" },
      )
      .select("country_id,industry_id,job_level_id,current_step,completed")
      .single();
    if (error) throw new Error("Could not save onboarding progress");

    const preferredName = firstNameOnly(data.preferredName);
    if (preferredName || data.addressTitle) {
      const { error: metadataError } = await context.supabase.auth.updateUser({
        data: {
          ...(preferredName ? { preferred_name: preferredName } : {}),
          ...(data.addressTitle ? { address_title: data.addressTitle } : {}),
        },
      });
      if (metadataError) throw new Error("Could not save preferred form of address");
    }
    return row;
  });
