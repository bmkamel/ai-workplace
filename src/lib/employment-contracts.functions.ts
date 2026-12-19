import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Build a sensible default training plan for a job title.
 * Each item references either an academy slug or a simulator module key.
 */
function buildTrainingPath(jobTitle: string): Array<{
  type: "academy" | "module";
  key: string;
  title_ar: string;
  title_en: string;
  required: boolean;
}> {
  const t = jobTitle.toLowerCase();
  const base = [
    { type: "academy" as const, key: "ifrs", title_ar: "أكاديمية IFRS", title_en: "IFRS Academy", required: true },
    { type: "module" as const, key: "erp", title_ar: "محاكي النظام المحاسبي ERP", title_en: "ERP Simulator", required: true },
    { type: "module" as const, key: "financial-reports", title_ar: "إعداد التقارير المالية", title_en: "Financial Reports", required: true },
    { type: "module" as const, key: "office-skills", title_ar: "مهارات المكتب الأساسية", title_en: "Office Skills", required: true },
  ];
  if (/audit|مراج/.test(t)) base.push({ type: "module", key: "fraud-detection", title_ar: "كشف الاحتيال والتدقيق", title_en: "Fraud Detection & Audit", required: true });
  if (/tax|ضري/.test(t)) base.push({ type: "module", key: "tax", title_ar: "الضرائب", title_en: "Tax Module", required: true });
  if (/payroll|رواتب|hr/.test(t)) base.push({ type: "module", key: "payroll", title_ar: "الرواتب والموارد البشرية", title_en: "Payroll & HR", required: true });
  if (/treasur|خزين/.test(t)) base.push({ type: "module", key: "treasury", title_ar: "الخزينة", title_en: "Treasury", required: true });
  if (/procure|مشتر/.test(t)) base.push({ type: "module", key: "procurement", title_ar: "المشتريات", title_en: "Procurement", required: true });
  if (/inventor|مخزون|warehouse/.test(t)) base.push({ type: "module", key: "inventory", title_ar: "المخزون", title_en: "Inventory", required: true });
  if (/government|حكوم|ipsas/.test(t)) base.push({ type: "academy", key: "ipsas", title_ar: "أكاديمية IPSAS", title_en: "IPSAS Academy", required: true });
  if (/budget|موازن/.test(t)) base.push({ type: "module", key: "budgets", title_ar: "الموازنات", title_en: "Budgets", required: true });
  if (/cfo|controller|finance manager|مدير مالي|مدير المالية/.test(t)) {
    base.push({ type: "module", key: "analytics", title_ar: "التحليلات التنفيذية", title_en: "Executive Analytics", required: true });
    base.push({ type: "module", key: "risk", title_ar: "إدارة المخاطر", title_en: "Risk Management", required: true });
  }
  return base;
}

function defaultBenefits(lang: "ar" | "en") {
  return lang === "ar"
    ? ["تأمين صحي افتراضي", "إجازة سنوية 21 يوم عمل", "بدل تدريب ومنح شهادات", "وصول كامل لجميع محاكيات BMK"]
    : ["Virtual health insurance", "21 working days annual leave", "Training allowance & certifications", "Full access to all BMK simulators"];
}

function defaultSpecialTerms(lang: "ar" | "en") {
  return lang === "ar"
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
}

// ============= acceptOfferAndCreateContract =============
export const acceptOfferAndCreateContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    offerId: z.string().uuid(),
    language: z.enum(["ar", "en"]).default("ar"),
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

    // Re-use existing contract if already created for this offer
    if (offer.contract_id) {
      const { data: existing } = await supabase
        .from("employment_contracts")
        .select("id")
        .eq("id", offer.contract_id)
        .maybeSingle();
      if (existing) return { contractId: existing.id, reused: true };
    }

    const startDate = offer.start_date ?? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const endDate = new Date(new Date(startDate).getTime() + 365 * 86400000).toISOString().slice(0, 10);

    const trainingPath = buildTrainingPath(offer.job_title);
    if (offer.status !== "pending" && offer.status !== "accepted") throw new Error("Offer is no longer open");

    // Offers and contracts are written by the server only; ownership is checked above.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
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
        benefits: defaultBenefits(data.language),
        special_terms: defaultSpecialTerms(data.language),
        training_path: trainingPath,
        training_completion_required: true,
        status: "pending_signature",
      })
      .select("id")
      .single();
    if (contractErr || !contract) throw new Error(contractErr?.message ?? "Failed to create contract");

    await supabaseAdmin
      .from("virtual_offers")
      .update({ status: "accepted", contract_id: contract.id })
      .eq("id", offer.id)
      .eq("user_id", userId);

    return { contractId: contract.id, reused: false };
  });

// ============= signContractAndStartWork =============
export const signContractAndStartWork = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    contractId: z.string().uuid(),
    signatureName: z.string().min(2).max(120),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: contract, error } = await supabase
      .from("employment_contracts")
      .select("id,user_id,virtual_company_id,job_title,status")
      .eq("id", data.contractId)
      .maybeSingle();
    if (error || !contract) throw new Error("Contract not found");
    if (contract.user_id !== userId) throw new Error("Forbidden");
    if (contract.status === "signed" || contract.status === "active") {
      // idempotent
    } else if (contract.status === "pending_signature") {
      // Only a contract the server issued from an earned offer can be activated.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: signErr } = await supabaseAdmin
        .from("employment_contracts")
        .update({
          status: "active",
          signature_name: data.signatureName,
          signed_at: new Date().toISOString(),
        })
        .eq("id", contract.id)
        .eq("user_id", userId)
        .eq("status", "pending_signature");
      if (signErr) throw new Error(signErr.message);
    } else {
      throw new Error("Contract cannot be signed");
    }

    // Ensure a workspace session exists for the contract's company
    let sessionId: string | null = null;
    if (contract.virtual_company_id) {
      const { data: existing } = await supabase
        .from("workspace_sessions")
        .select("id")
        .eq("user_id", userId)
        .eq("virtual_company_id", contract.virtual_company_id)
        .eq("status", "active")
        .maybeSingle();
      if (existing) {
        sessionId = existing.id;
      } else {
        const { data: session } = await supabase
          .from("workspace_sessions")
          .insert({
            user_id: userId,
            virtual_company_id: contract.virtual_company_id,
            job_title: contract.job_title,
            status: "active",
          })
          .select("id")
          .single();
        sessionId = session?.id ?? null;
      }
    }

    return { ok: true, sessionId };
  });

// ============= resignFromJob =============
// Allows a user to resign from their current active workspace session / contract,
// ending the session, terminating the contract, and closing the career history row
// so the user is free to apply for a new virtual job.
export const resignFromJob = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    sessionId: z.string().uuid(),
    reason: z.string().max(1000).optional(),
    lastWorkingDate: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: session, error: sErr } = await supabase
      .from("workspace_sessions")
      .select("id,user_id,virtual_company_id,job_title,status")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (sErr || !session) throw new Error("Session not found");
    if (session.user_id !== userId) throw new Error("Forbidden");

    const endedAt = new Date().toISOString();
    const lastDay = data.lastWorkingDate ?? endedAt.slice(0, 10);

    // 1) End workspace session
    await supabase
      .from("workspace_sessions")
      .update({ status: "ended", ended_at: endedAt })
      .eq("id", session.id);

    // 2) Terminate any active employment contract for the same company
    if (session.virtual_company_id) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin
        .from("employment_contracts")
        .update({ status: "terminated", end_date: lastDay })
        .eq("user_id", userId)
        .eq("virtual_company_id", session.virtual_company_id)
        .in("status", ["pending_signature", "signed", "active"]);
    }

    // 3) Close current career history row (best-effort, server-only table)
    const { supabaseAdmin: admin2 } = await import("@/integrations/supabase/client.server");
    await admin2
      .from("user_career_history")
      .update({ end_date: lastDay })
      .eq("user_id", userId)
      .is("end_date", null);

    // 4) Log a manager message documenting the resignation (best-effort)
    await supabase.from("manager_messages").insert({
      session_id: session.id,
      user_id: userId,
      role: "user",
      content: data.reason?.trim()
        ? `Resignation submitted. Reason: ${data.reason.trim()}`
        : "Resignation submitted.",
    });

    return { ok: true };
  });


// ============= declineOffer =============
/** The learner turns down one of their own pending offers. */
export const declineOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ offerId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: offer } = await supabase
      .from("virtual_offers")
      .select("id,user_id,status")
      .eq("id", data.offerId)
      .maybeSingle();
    if (!offer || offer.user_id !== userId) throw new Error("Offer not found");
    if (offer.status !== "pending") throw new Error("Only a pending offer can be declined");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("virtual_offers")
      .update({ status: "declined" })
      .eq("id", offer.id)
      .eq("user_id", userId)
      .eq("status", "pending");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
