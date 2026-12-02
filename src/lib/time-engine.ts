/**
 * G5 S05-06 — Virtual company time engine: advances the simulation day and
 * generates contextual daily events and tasks for the learner.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type SimEventKind =
  | "invoice_due"
  | "payment_received"
  | "audit_request"
  | "budget_review"
  | "tax_deadline"
  | "payroll_run"
  | "inventory_alert"
  | "client_meeting"
  | "bank_reconciliation"
  | "month_end_close";

export interface SimEvent {
  kind: SimEventKind;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  priority: "low" | "medium" | "high" | "critical";
  due_offset_days: number;
}

const EVENT_POOL: SimEvent[] = [
  { kind: "invoice_due", title_en: "Invoice Due", title_ar: "فاتورة مستحقة", description_en: "Supplier invoice #INV-{n} is due for payment.", description_ar: "الفاتورة رقم INV-{n} مستحقة للسداد.", priority: "high", due_offset_days: 0 },
  { kind: "payment_received", title_en: "Payment Received", title_ar: "دفعة مستلمة", description_en: "Customer payment of {amount} received — record and reconcile.", description_ar: "تم استلام دفعة بمبلغ {amount} — سجّلها وطابقها.", priority: "medium", due_offset_days: 1 },
  { kind: "audit_request", title_en: "Audit Document Request", title_ar: "طلب مستند تدقيق", description_en: "Internal audit requests supporting documents for Q{q} expenses.", description_ar: "طلب التدقيق الداخلي مستندات داعمة لمصروفات الربع {q}.", priority: "high", due_offset_days: 3 },
  { kind: "budget_review", title_en: "Budget Variance Review", title_ar: "مراجعة انحرافات الموازنة", description_en: "Review and explain budget variances exceeding 10%.", description_ar: "راجع وفسّر انحرافات الموازنة التي تتجاوز 10%.", priority: "medium", due_offset_days: 2 },
  { kind: "tax_deadline", title_en: "Tax Filing Deadline", title_ar: "موعد تقديم الإقرار الضريبي", description_en: "VAT return for the current period must be filed.", description_ar: "يجب تقديم إقرار ضريبة القيمة المضافة للفترة الحالية.", priority: "critical", due_offset_days: 0 },
  { kind: "payroll_run", title_en: "Payroll Processing", title_ar: "معالجة الرواتب", description_en: "Process this month's payroll, verify deductions and post journal entries.", description_ar: "عالج رواتب الشهر، تحقق من الاستقطاعات وسجّل القيود.", priority: "high", due_offset_days: 1 },
  { kind: "inventory_alert", title_en: "Low Inventory Alert", title_ar: "تنبيه مخزون منخفض", description_en: "Raw material stock below reorder point — prepare purchase order.", description_ar: "مخزون المواد الخام تحت نقطة إعادة الطلب — أعدّ أمر شراء.", priority: "medium", due_offset_days: 2 },
  { kind: "client_meeting", title_en: "Client Meeting Prep", title_ar: "تحضير اجتماع عميل", description_en: "Prepare financial summary for the meeting with {client}.", description_ar: "أعدّ ملخصاً مالياً لاجتماع {client}.", priority: "medium", due_offset_days: 1 },
  { kind: "bank_reconciliation", title_en: "Bank Reconciliation", title_ar: "تسوية بنكية", description_en: "Reconcile the main operating account statement.", description_ar: "طابق كشف الحساب التشغيلي الرئيسي.", priority: "high", due_offset_days: 2 },
  { kind: "month_end_close", title_en: "Month-End Closing", title_ar: "إقفال نهاية الشهر", description_en: "Complete accruals, review trial balance, and prepare financial statements.", description_ar: "أكمل المستحقات، راجع ميزان المراجعة، وأعدّ القوائم المالية.", priority: "critical", due_offset_days: 0 },
];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
}

export function generateDailyEvents(dayNumber: number, companyId: string): SimEvent[] {
  const seed = dayNumber * 31 + companyId.charCodeAt(0);
  const rng = seededRandom(seed);
  const count = 2 + Math.floor(rng() * 3); // 2-4 events per day
  const shuffled = [...EVENT_POOL].sort(() => rng() - 0.5);
  return shuffled.slice(0, count).map((e) => ({
    ...e,
    description_en: e.description_en.replace("{n}", String(1000 + dayNumber)).replace("{amount}", `$${(500 + Math.floor(rng() * 9500)).toLocaleString()}`).replace("{q}", String((Math.floor(dayNumber / 90) % 4) + 1)).replace("{client}", "Acme Corp"),
    description_ar: e.description_ar.replace("{n}", String(1000 + dayNumber)).replace("{amount}", `$${(500 + Math.floor(rng() * 9500)).toLocaleString()}`).replace("{q}", String((Math.floor(dayNumber / 90) % 4) + 1)).replace("{client}", "شركة أكمي"),
  }));
}

export const advanceSimulationDay = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    sessionId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: session } = await supabase
      .from("workspace_sessions")
      .select("id, virtual_company_id, metadata")
      .eq("id", data.sessionId)
      .eq("user_id", userId)
      .eq("status", "active")
      .single();
    if (!session) throw new Error("Session not found or not active");

    const meta = (session.metadata ?? {}) as Record<string, unknown>;
    const currentDay = typeof meta.simulation_day === "number" ? meta.simulation_day : 1;
    const nextDay = currentDay + 1;

    const events = generateDailyEvents(nextDay, session.virtual_company_id);

    // Create work tasks from events
    for (const event of events) {
      await supabase.from("work_tasks").insert({
        session_id: session.id,
        user_id: userId,
        title: event.title_en,
        description: event.description_en,
        description_ar: event.description_ar,
        status: "pending",
        priority: event.priority,
        due_date: new Date(Date.now() + event.due_offset_days * 86400000).toISOString().slice(0, 10),
      });
    }

    // Update session day counter
    await supabase.from("workspace_sessions")
      .update({ metadata: { ...meta, simulation_day: nextDay } })
      .eq("id", session.id);

    return { day: nextDay, events };
  });
