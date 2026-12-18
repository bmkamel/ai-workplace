import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiJSON } from "@/lib/ai-gateway.server";
import { TRAINING_CATALOG, CATALOG_BY_KEY } from "@/data/training-catalog";

export type TrainingPathItem = {
  type: "academy" | "module";
  key: string;
  title_ar: string;
  title_en: string;
  required: boolean;
  rationale_ar?: string;
  rationale_en?: string;
};

function fallbackPlan(jobTitle: string): TrainingPathItem[] {
  const t = jobTitle.toLowerCase();
  const keys = new Set<string>(["erp", "financial-reports", "office-skills", "ifrs"]);
  if (/audit|مراج/.test(t)) keys.add("fraud-detection");
  if (/tax|ضري/.test(t)) keys.add("tax");
  if (/payroll|hr|رواتب/.test(t)) keys.add("payroll");
  if (/treasur|خزين/.test(t)) keys.add("treasury");
  if (/procure|مشتر/.test(t)) keys.add("procurement");
  if (/inventor|مخزون|warehouse/.test(t)) keys.add("inventory");
  if (/government|حكوم|ipsas/.test(t)) keys.add("ipsas");
  if (/budget|موازن/.test(t)) keys.add("budgets");
  if (/cfo|controller|finance manager|مدير مالي/.test(t)) { keys.add("analytics"); keys.add("risk"); }
  return Array.from(keys).map((k) => itemFromCatalog(k, true)).filter(Boolean) as TrainingPathItem[];
}

function itemFromCatalog(key: string, required: boolean, rationale?: { ar?: string; en?: string }): TrainingPathItem | null {
  const c = CATALOG_BY_KEY[key];
  if (!c) return null;
  return {
    type: c.type,
    key: c.key,
    title_ar: c.title.ar,
    title_en: c.title.en,
    required,
    rationale_ar: rationale?.ar,
    rationale_en: rationale?.en,
  };
}

// ============ recommendTrainingPlan ============
export const recommendTrainingPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ offerId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: offer } = await supabase
      .from("virtual_offers")
      .select("id,user_id,job_title,virtual_company_id,virtual_companies(name_en,industry_id)")
      .eq("id", data.offerId)
      .maybeSingle();
    if (!offer) throw new Error("Offer not found");
    if (offer.user_id !== userId) throw new Error("Forbidden");

    // Pull most-recent scorecard for this user (best-effort)
    const { data: sc } = await supabase
      .from("interview_scorecards")
      .select("overall_score,behavioral_score,technical_score,accounting_score,erp_score,ifrs_score,ipsas_score,language_score,communication_score,strengths,weaknesses")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const catalogList = TRAINING_CATALOG.map((c) => ({
      key: c.key,
      type: c.type,
      title_en: c.title.en,
      level: c.level,
      hours: c.estimated_hours,
      tags: c.tags,
    }));

    const sys = `You are BMK's Career Coach AI. Recommend a focused training plan from the supplied catalog to prepare the candidate for the target job. Pick 5–10 items. Mark essentials as required:true and stretch items as required:false. Provide a one-line bilingual rationale per item tied to scorecard weaknesses or job demands. Return STRICT JSON: { "items": [{ "key": string, "required": boolean, "rationale_ar": string, "rationale_en": string }] }. Only use keys from the catalog.`;
    const user = JSON.stringify({
      job_title: offer.job_title,
      scorecard: sc ?? null,
      catalog: catalogList,
    });

    let items: TrainingPathItem[] = [];
    try {
      const { data: parsed } = await aiJSON<{ items: Array<{ key: string; required?: boolean; rationale_ar?: string; rationale_en?: string }> }>({
        messages: [
          { role: "system", content: sys },
          { role: "user", content: user },
        ],
        userId,
        agentCode: "career_coach",
        operation: "recommend_training_plan",
        temperature: 0.4,
      });
      const raw = parsed?.items ?? [];
      const seen = new Set<string>();
      for (const r of raw) {
        if (!r?.key || seen.has(r.key)) continue;
        const built = itemFromCatalog(r.key, r.required !== false, { ar: r.rationale_ar, en: r.rationale_en });
        if (built) { items.push(built); seen.add(r.key); }
      }
    } catch {
      // fall through to fallback
    }

    if (items.length === 0) items = fallbackPlan(offer.job_title);

    return { items, jobTitle: offer.job_title };
  });

// ============ acceptOfferWithTrainingPath ============
const trainingItemSchema = z.object({
  type: z.enum(["academy", "module"]),
  key: z.string().min(1),
  title_ar: z.string(),
  title_en: z.string(),
  required: z.boolean(),
  rationale_ar: z.string().optional(),
  rationale_en: z.string().optional(),
});

export const acceptOfferWithTrainingPath = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    offerId: z.string().uuid(),
    language: z.enum(["ar", "en"]).default("ar"),
    trainingPath: z.array(trainingItemSchema).min(1).max(40),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: offer, error: offerErr } = await supabase
      .from("virtual_offers")
      .select("id,user_id,virtual_company_id,job_title,virtual_salary,currency,start_date,status,contract_id")
      .eq("id", data.offerId)
      .maybeSingle();
    if (offerErr || !offer) throw new Error(offerErr?.message ?? "Offer not found");
    if (offer.user_id !== userId) throw new Error("Forbidden");

    if (offer.status !== "pending" && offer.status !== "accepted") throw new Error("Offer is no longer open");
    // Offers and contracts are written by the server only; ownership is checked above.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    if (offer.contract_id) {
      // Update training_path on existing contract instead of duplicating
      const { error: updErr } = await supabaseAdmin
        .from("employment_contracts")
        .update({ training_path: data.trainingPath })
        .eq("id", offer.contract_id)
        .eq("user_id", userId);
      if (updErr) throw new Error(updErr.message);
      return { contractId: offer.contract_id, reused: true };
    }

    const startDate = offer.start_date ?? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const endDate = new Date(new Date(startDate).getTime() + 365 * 86400000).toISOString().slice(0, 10);

    const benefits = data.language === "ar"
      ? ["تأمين صحي افتراضي", "إجازة سنوية 21 يوم عمل", "بدل تدريب ومنح شهادات", "وصول كامل لجميع محاكيات BMK"]
      : ["Virtual health insurance", "21 working days annual leave", "Training allowance & certifications", "Full access to all BMK simulators"];

    const specialTerms = data.language === "ar"
      ? [
          "يلتزم الموظف بإتمام المسار التدريبي المحدد قبل انتهاء فترة الاختبار.",
          "تُحتسب الخبرة المهنية تلقائياً وتُسجَّل في سجل BMK المعتمد.",
          "السرية التامة لبيانات الشركات الافتراضية وعدم مشاركة محتوى المهام خارج المنصة.",
        ]
      : [
          "Employee must complete the assigned training path before the end of probation.",
          "Professional experience is auto-tracked and recorded in the verified BMK transcript.",
          "Strict confidentiality of virtual company data; task content may not be shared outside the platform.",
        ];

    const { data: contract, error: contractErr } = await supabaseAdmin
      .from("employment_contracts")
      .insert({
        user_id: userId,
        offer_id: offer.id,
        virtual_company_id: offer.virtual_company_id,
        job_title: offer.job_title,
        salary: offer.virtual_salary,
        currency: offer.currency ?? "USD",
        start_date: startDate,
        end_date: endDate,
        working_hours_per_week: 40,
        working_days: data.language === "ar" ? "الأحد - الخميس" : "Sunday - Thursday",
        daily_start_time: "09:00",
        daily_end_time: "17:00",
        probation_months: 3,
        notice_period_days: 30,
        benefits,
        special_terms: specialTerms,
        training_path: data.trainingPath,
        training_completion_required: true,
        status: "pending_signature",
      })
      .select("id")
      .single();
    if (contractErr || !contract) throw new Error(contractErr?.message ?? "Failed to create contract");

    await supabaseAdmin.from("virtual_offers").update({ status: "accepted", contract_id: contract.id }).eq("id", offer.id).eq("user_id", userId);

    // Auto-enroll: create academy_progress rows for each academy in the training path.
    // Idempotent: uses on-conflict do-nothing via upsert with ignoreDuplicates.
    const academySlugs = Array.from(
      new Set(data.trainingPath.filter((i) => i.type === "academy").map((i) => i.key)),
    );
    if (academySlugs.length > 0) {
      const { data: lessons } = await supabaseAdmin
        .from("academy_lessons")
        .select("id")
        .in("academy_slug", academySlugs);
      const rows = (lessons ?? []).map((l: { id: string }) => ({
        user_id: userId,
        lesson_id: l.id,
        score: 0,
        total: 0,
      }));
      if (rows.length > 0) {
        // academy_progress is server-write-only; enrol with zero scores for this user only.
        await supabaseAdmin
          .from("academy_progress")
          .upsert(rows, { onConflict: "user_id,lesson_id", ignoreDuplicates: true });
      }
    }

    return { contractId: contract.id, reused: false };
  });
