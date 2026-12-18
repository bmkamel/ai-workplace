import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertDistinctApprover, assertNotSelfApproval } from "@/lib/security-warnings-6";

/**
 * Approval decisions are server-only and admin-only. The browser can create
 * its own requests/runs, but deciding another person's request requires an
 * explicit admin role row: being merely signed in, or merely not being the
 * requester, is never enough. Segregation of duties is also enforced here
 * (requester/creator != decider, one decision per person), and writes use
 * the service role only after every check passes.
 */

type CallerClient = {
  from: (table: string) => {
    select: (cols: string) => {
      eq: (col: string, val: string) => {
        eq: (col: string, val: string) => {
          maybeSingle: () => Promise<{ data: { role: string } | null; error: unknown }>;
        };
      };
    };
  };
};

async function assertApproverAdmin(supabase: CallerClient, userId: string) {
  // Exact role row for the caller, read with the caller's own RLS-bound
  // client (own-row policy), failing closed on any error or missing row.
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data || data.role !== "admin") {
    throw new Error("Only an authorised approver may decide / البت مقصور على معتمِد مخوَّل");
  }
}

const DecideInput = z
  .object({
    requestId: z.string().uuid(),
    decision: z.enum(["approved", "rejected"]),
  })
  .strict();

export const decideWorkflowRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => DecideInput.parse(i))
  .handler(async ({ data, context }) => {
    await assertApproverAdmin(context.supabase as CallerClient, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: req, error } = await supabaseAdmin
      .from("workflow_requests")
      .select("id,user_id,status,current_step,total_steps")
      .eq("id", data.requestId)
      .maybeSingle();
    if (error || !req) throw new Error("Request not found / الطلب غير موجود");
    assertNotSelfApproval(req.user_id, context.userId);
    if (req.status !== "pending") throw new Error("Request already decided / سبق البت في الطلب");

    const { data: prior, error: priorError } = await supabaseAdmin
      .from("workflow_approvals")
      .select("user_id,step")
      .eq("request_id", req.id);
    if (priorError) throw new Error("Approvals unavailable");
    assertDistinctApprover((prior ?? []).map((p) => p.user_id), context.userId);
    if ((prior ?? []).some((p) => p.step === req.current_step)) {
      throw new Error("Step already decided / سبق البت في هذه الخطوة");
    }

    const { error: insertError } = await supabaseAdmin.from("workflow_approvals").insert({
      request_id: req.id,
      user_id: context.userId,
      step: req.current_step,
      approver_role: "admin",
      decision: data.decision,
    });
    if (insertError) throw new Error("Decision could not be recorded");

    const patch =
      data.decision === "rejected"
        ? { status: "rejected" }
        : req.current_step >= req.total_steps
          ? { status: "approved", current_step: req.total_steps }
          : { current_step: req.current_step + 1 };
    const { data: updated, error: updateError } = await supabaseAdmin
      .from("workflow_requests")
      .update(patch)
      .eq("id", req.id)
      .eq("status", "pending")
      .eq("current_step", req.current_step)
      .select("id,status,current_step")
      .maybeSingle();
    if (updateError || !updated) throw new Error("Request changed; retry / تغير الطلب، حاول مجدداً");
    return { ok: true as const, status: updated.status, currentStep: updated.current_step };
  });

const ApprovePayrollInput = z.object({ runId: z.string().uuid() }).strict();

export const approvePayrollRun = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => ApprovePayrollInput.parse(i))
  .handler(async ({ data, context }) => {
    await assertApproverAdmin(context.supabase as CallerClient, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: run, error } = await supabaseAdmin
      .from("payroll_runs")
      .select("id,user_id,status")
      .eq("id", data.runId)
      .maybeSingle();
    if (error || !run) throw new Error("Payroll run not found / كشف الرواتب غير موجود");
    assertNotSelfApproval(run.user_id, context.userId);
    if (run.status !== "draft") throw new Error("Run already decided / سبق البت في الكشف");

    // Totals are recomputed server-side from items; client totals are ignored.
    const { data: items, error: itemsError } = await supabaseAdmin
      .from("payroll_items")
      .select("basic_salary,allowances,deductions,tax,net_pay")
      .eq("run_id", run.id);
    if (itemsError || !items?.length) throw new Error("Run has no employees / لا يوجد موظفون في الكشف");
    const gross = items.reduce((s, i) => s + Number(i.basic_salary) + Number(i.allowances), 0);
    const ded = items.reduce((s, i) => s + Number(i.deductions) + Number(i.tax), 0);
    const net = items.reduce((s, i) => s + Number(i.net_pay), 0);
    if (![gross, ded, net].every(Number.isFinite)) throw new Error("Invalid payroll totals");

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("payroll_runs")
      .update({ status: "approved", gross_total: gross, deductions_total: ded, net_total: net })
      .eq("id", run.id)
      .eq("status", "draft")
      .select("id,status")
      .maybeSingle();
    if (updateError || !updated) throw new Error("Run changed; retry / تغير الكشف، حاول مجدداً");
    return { ok: true as const, status: updated.status };
  });
