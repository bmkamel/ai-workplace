import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const AI_CONTENT_FORMATS = [
  "article",
  "seo_landing",
  "lesson",
  "faq",
  "case_study",
  "quiz",
  "linkedin",
  "facebook",
  "instagram",
  "x_post",
  "youtube_script",
  "short_script",
  "newsletter",
] as const;

export type AiContentFormat = (typeof AI_CONTENT_FORMATS)[number];

export type GeneratedDraft = {
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  body_ar: string;
  body_en: string;
  seo_description_ar: string;
  seo_description_en: string;
};

const FORMAT_BRIEF: Record<AiContentFormat, string> = {
  article: "A practical 600-900 word professional article with H2 sections.",
  seo_landing: "An SEO landing page: hero promise, benefits, who it is for, FAQ, CTA.",
  lesson: "A structured lesson: objectives, explanation, worked example, key takeaways.",
  faq: "8-12 question/answer pairs, each answer 2-4 sentences.",
  case_study: "A realistic workplace case study: context, problem, actions, outcome, lessons.",
  quiz: "6 multiple-choice questions with 4 options each and the correct answer marked.",
  linkedin: "A LinkedIn post under 1300 characters with a hook and a CTA.",
  facebook: "A Facebook post under 500 characters, friendly tone.",
  instagram: "An Instagram caption under 300 characters with relevant hashtags.",
  x_post: "A thread of 5 short posts, each under 260 characters.",
  youtube_script: "A 3-5 minute video script with intro, body beats and outro.",
  short_script: "A 45-second vertical short script with on-screen text cues.",
  newsletter: "A newsletter issue: subject line, intro, 3 sections, CTA.",
};

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60) || `draft-${Date.now().toString(36)}`
  );
}

async function assertAdmin(supabase: {
  rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }>;
}) {
  const { data } = await supabase.rpc("am_i_admin");
  if (!data) throw new Error("Forbidden");
}

/**
 * Admin-only bilingual draft generation. The model is explicitly forbidden from
 * inventing standards, effective dates, statistics or citations — anything it is
 * unsure about must be omitted, and the draft always lands in `draft` status.
 */
export const generateContentDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { format: AiContentFormat; topic: string; audience?: string; keywords?: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase as never);
    const topic = data.topic.trim().slice(0, 300);
    if (topic.length < 4) throw new Error("Topic too short");

    const { aiJSON } = await import("./ai-gateway.server");
    const sys = [
      "You write bilingual (Modern Standard Arabic + English) content for CareerSimulation, a career simulation platform for accounting, finance, audit, tax, procurement and ERP learners.",
      "Rules: never invent accounting standards, amendments, effective dates, regulations, statistics, citations or sources. If unsure, stay general and omit the claim.",
      "Arabic must be professional MSA (no transliterated English). English must be plain professional English.",
      `Format brief: ${FORMAT_BRIEF[data.format]}`,
      'Return JSON ONLY: {"title_ar":"","title_en":"","summary_ar":"","summary_en":"","body_ar":"","body_en":"","seo_description_ar":"","seo_description_en":""}',
      "seo_description fields must be under 155 characters. Bodies use markdown.",
    ].join("\n");
    const user = [
      `Topic: ${topic}`,
      data.audience ? `Audience: ${data.audience.slice(0, 200)}` : "",
      data.keywords ? `Target keywords: ${data.keywords.slice(0, 300)}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const { data: parsed } = await aiJSON<Partial<GeneratedDraft>>({
      provider: "lovable",
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      temperature: 0.5,
    });
    if (!parsed?.title_en && !parsed?.title_ar) throw new Error("Generation failed");

    const draft: GeneratedDraft = {
      slug: slugify(parsed.title_en || topic),
      title_ar: parsed.title_ar ?? "",
      title_en: parsed.title_en ?? "",
      summary_ar: parsed.summary_ar ?? "",
      summary_en: parsed.summary_en ?? "",
      body_ar: parsed.body_ar ?? "",
      body_en: parsed.body_en ?? "",
      seo_description_ar: (parsed.seo_description_ar ?? "").slice(0, 155),
      seo_description_en: (parsed.seo_description_en ?? "").slice(0, 155),
    };
    return draft;
  });
