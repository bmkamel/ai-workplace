import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { computePayrollTotals, payrollItemNet, PAYROLL_AMOUNT_MAX } from "@/lib/payroll-guard";

/**
 * Payroll writes are server-only. The browser reads its own runs/items
 * (RLS), but creating a run, adding/removing an employee and every total
 * go through here: ownership is checked against the session user, only a
 * draft run can change (an approved run is immutable from the client),
 * amounts are bounded, and net_pay/totals are computed server-side.
 * Panel 2026-12-19 17:06: "inflate approved payroll totals".
 */

const amount = z.number().finite().min(0).max(PAYROLL_AMOUNT_MAX);

async function ownedDraftRun(userId: string, runId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: run, error } = await supabaseAdmin
    .from("payroll_runs")
    .select("id,user_id,status")
    .eq("id", runId)
    .maybeSingle();
  if (error || !run || run.user_id !== userId) {
    throw new Error("Payroll run not found / كشف الرواتب غير موجود");
  }
  if (run.status !== "draft") {
    throw new Error("Approved payroll runs cannot be changed / لا يمكن تعديل كشف رواتب معتمد");
  }
  return { supabaseAdmin, run };
}

async function recomputeTotals(
  supabaseAdmin: Awaited<ReturnType<typeof ownedDraftRun>>["supabaseAdmin"],
  runId: string,
) {
  const { data: items, error } = await supabaseAdmin
    .from("payroll_items")
    .select("basic_salary,allowances,deductions,tax")
    .eq("run_id", runId);
  if (error) throw new Error("Payroll items unavailable");
  const totals = items?.length
    ? computePayrollTotals(items)
    : { gross_total: 0, deductions_total: 0, net_total: 0 };
  const { error: updateError } = await supabaseAdmin
    .from("payroll_runs")
    .update(totals)
    .eq("id", runId)
    .eq("status", "draft");
  if (updateError) throw new Error("Payroll totals could not be saved");
  return totals;
}

export const createPayrollRun = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z.object({ period: z.string().trim().regex(/^\d{4}-(0[1-9]|1[0-2])$/) }).strict().parse(i),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: run, error } = await supabaseAdmin
      .from("payroll_runs")
      .insert({ user_id: context.userId, period: data.period, status: "draft" })
      .select("id,period,status,gross_total,deductions_total,net_total")
      .single();
    if (error || !run) throw new Error("Payroll run could not be created");
    return run;
  });

export const addPayrollItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z
      .object({
        runId: z.string().uuid(),
        employee_name: z.string().trim().min(1).max(120),
        job_title: z.string().trim().max(120).nullable(),
        basic_salary: amount,
        allowances: amount,
        deductions: amount,
        tax: amount,
      })
      .strict()
      .parse(i),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await ownedDraftRun(context.userId, data.runId);
    const { count } = await supabaseAdmin
      .from("payroll_items")
      .select("id", { count: "exact", head: true })
      .eq("run_id", data.runId);
    if ((count ?? 0) >= 500) throw new Error("Payroll run is full / اكتمل عدد موظفي الكشف");
    const net_pay = payrollItemNet(data);
    const { error } = await supabaseAdmin.from("payroll_items").insert({
      run_id: data.runId,
      user_id: context.userId,
      employee_name: data.employee_name,
      job_title: data.job_title,
      basic_salary: data.basic_salary,
      allowances: data.allowances,
      deductions: data.deductions,
      tax: data.tax,
      net_pay,
    });
    if (error) throw new Error("Employee could not be added");
    return recomputeTotals(supabaseAdmin, data.runId);
  });

export const removePayrollItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z.object({ runId: z.string().uuid(), itemId: z.string().uuid() }).strict().parse(i),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await ownedDraftRun(context.userId, data.runId);
    const { data: deleted, error } = await supabaseAdmin
      .from("payroll_items")
      .delete()
      .eq("id", data.itemId)
      .eq("run_id", data.runId)
      .eq("user_id", context.userId)
      .select("id");
    if (error || !deleted?.length) throw new Error("Employee not found / الموظف غير موجود");
    return recomputeTotals(supabaseAdmin, data.runId);
  });
