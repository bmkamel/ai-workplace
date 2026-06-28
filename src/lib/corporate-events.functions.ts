import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Template = {
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  title_en: string; title_ar: string;
  body_en: string; body_ar: string;
  xp: number;
  hours: number;
};

const TEMPLATES: Template[] = [
  { type: "liquidity_crisis", severity: "high", xp: 60, hours: 24,
    title_en: "Liquidity crunch — payroll due in 48h", title_ar: "أزمة سيولة — الرواتب مستحقة خلال 48 ساعة",
    body_en: "Cash position dropped 32%. Propose 3 actions to the CFO and pick one to execute.",
    body_ar: "انخفضت السيولة بنسبة 32%. اقترح 3 إجراءات للمدير المالي واختر إجراءً للتنفيذ." },
  { type: "surprise_audit", severity: "critical", xp: 80, hours: 48,
    title_en: "Surprise external audit visit on Sunday", title_ar: "زيارة مدقق خارجي مفاجئة يوم الأحد",
    body_en: "Prepare AR aging, bank reconciliations, and last 3 months of fixed-asset additions.",
    body_ar: "جهّز تقرير أعمار الذمم، تسويات البنك، وإضافات الأصول الثابتة لآخر 3 أشهر." },
  { type: "vat_inspection", severity: "high", xp: 70, hours: 36,
    title_en: "VAT authority inspection scheduled", title_ar: "موعد فحص من هيئة الضرائب",
    body_en: "Reconcile VAT input vs output for Q3 and prepare supporting invoices.",
    body_ar: "طابق ضريبة المدخلات والمخرجات للربع الثالث وجهّز الفواتير الداعمة." },
  { type: "board_meeting", severity: "medium", xp: 45, hours: 72,
    title_en: "Board meeting in 72 hours — prepare executive deck", title_ar: "اجتماع مجلس الإدارة بعد 72 ساعة — جهّز العرض التنفيذي",
    body_en: "10-slide deck: financial position, cash, risks, and 2026 outlook.",
    body_ar: "عرض من 10 شرائح: المركز المالي، النقد، المخاطر، وتوقعات 2026." },
  { type: "fraud_alert", severity: "critical", xp: 90, hours: 12,
    title_en: "Suspected duplicate payment to vendor", title_ar: "اشتباه في دفعة مكررة لمورد",
    body_en: "Review the last 30 vendor payments and identify the duplicate. Recommend control fix.",
    body_ar: "راجع آخر 30 دفعة موردين وحدّد الدفعة المكررة واقترح تحسين الرقابة." },
  { type: "month_end_close", severity: "medium", xp: 50, hours: 48,
    title_en: "Month-end close — accruals due", title_ar: "إقفال نهاية الشهر — استحقاقات مستحقة",
    body_en: "Post accruals for utilities, payroll, and rent before cutoff.",
    body_ar: "سجّل استحقاقات المرافق والرواتب والإيجار قبل القفل." },
  { type: "fx_shock", severity: "high", xp: 65, hours: 24,
    title_en: "FX shock — USD up 4% overnight", title_ar: "صدمة عملة — الدولار يرتفع 4% بين عشية وضحاها",
    body_en: "Revalue open FX positions and brief the Treasurer on exposure.",
    body_ar: "أعد تقييم مراكز العملات المفتوحة وأبلغ مدير الخزينة بالتعرض." },
];

export const generateCorporateEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const t = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
    const due = new Date(Date.now() + t.hours * 3600 * 1000).toISOString();
    const { data, error } = await context.supabase.from("corporate_events").insert({
      user_id: context.userId,
      event_type: t.type, severity: t.severity,
      title_en: t.title_en, title_ar: t.title_ar,
      body_en: t.body_en, body_ar: t.body_ar,
      xp_reward: t.xp, due_at: due, status: "open",
    }).select().single();
    if (error) throw new Error(error.message);
    return data;
  });

export const listCorporateEvents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("corporate_events").select("*")
      .order("created_at", { ascending: false }).limit(50);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const resolveCorporateEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: ev } = await supabase.from("corporate_events").select("xp_reward,status").eq("id", data.id).maybeSingle();
    if (!ev || ev.status !== "open") throw new Error("Event not actionable");
    await supabase.from("corporate_events").update({
      status: "resolved", resolved_at: new Date().toISOString(),
    }).eq("id", data.id);
    await supabase.from("points_ledger").insert({ user_id: userId, delta: ev.xp_reward, reason: `Corporate event resolved` });
    return { ok: true };
  });
