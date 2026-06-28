import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 24) || "employee";
}
function pad(n: number, w: number) { return String(n).padStart(w, "0"); }
function rand(n: number) { return Math.floor(Math.random() * n); }

export const getOrCreateEmployeeIdentity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ sessionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: existing } = await supabase
      .from("employee_identities")
      .select("*")
      .eq("session_id", data.sessionId)
      .eq("user_id", userId)
      .maybeSingle();
    if (existing) return { identity: existing, created: false };

    const { data: session } = await supabase
      .from("workspace_sessions")
      .select("id, user_id, job_title, virtual_company_id, virtual_companies(name_en, name_ar, industry_id, industries(name_en))")
      .eq("id", data.sessionId)
      .maybeSingle();
    if (!session || session.user_id !== userId) throw new Error("Session not found");

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", userId)
      .maybeSingle();

    const co = session.virtual_companies as { name_en: string; name_ar: string; industries?: { name_en?: string } } | null;
    const companyEn = co?.name_en ?? "BMK Corp";
    const domain = slug(companyEn).replace(/\./g, "") + ".bmk";
    const personSlug = slug(profile?.full_name || profile?.email?.split("@")[0] || "employee");
    const year = new Date().getFullYear();
    const seq = pad(rand(9000) + 1000, 4);

    const departments = ["Finance", "Accounting", "Treasury", "Procurement", "Audit", "FP&A"];
    const managers = [
      { name: "Bassem Kamel", email: "b.kamel" },
      { name: "Khaled Al-Mansouri", email: "k.mansouri" },
      { name: "Sarah Hassan", email: "s.hassan" },
      { name: "Ahmed Rashid", email: "a.rashid" },
    ];
    const offices = ["HQ — Floor 7", "Riyadh Tower — 12F", "Dubai DIFC — 22F", "Cairo Smart Village — 3F"];
    const dept = co?.industries?.name_en?.includes("Public") ? "Public Sector Finance" : departments[rand(departments.length)];
    const mgr = managers[rand(managers.length)];

    const row = {
      session_id: data.sessionId,
      user_id: userId,
      employee_no: `EMP-${year}-${seq}`,
      badge_no: `BMK${pad(rand(99999), 5)}`,
      corp_email: `${personSlug}@${domain}`,
      laptop_id: `LT-${["DELL", "HP", "MAC"][rand(3)]}-${pad(rand(9999), 4)}`,
      department_name: dept,
      manager_name: mgr.name,
      manager_email: `${mgr.email}@${domain}`,
      office_location: offices[rand(offices.length)],
    };

    const { data: inserted, error } = await supabase
      .from("employee_identities")
      .insert(row)
      .select("*")
      .single();
    if (error || !inserted) throw new Error(error?.message ?? "Failed to provision identity");

    // First-day welcome email from the assigned manager (in addition to HR welcome email)
    await supabase.from("internal_emails").insert({
      session_id: data.sessionId,
      user_id: userId,
      direction: "inbound",
      from_name: row.manager_name,
      from_role: "Direct Manager",
      to_name: profile?.full_name || "You",
      subject: `Welcome aboard — your first day at ${companyEn}`,
      body: `Hi ${profile?.full_name?.split(" ")[0] || "there"},\n\nGreat to have you on the ${dept} team as ${session.job_title}. Your badge (${row.badge_no}) and laptop (${row.laptop_id}) are ready at the front desk — ${row.office_location}.\n\nI've left a couple of small tasks in your inbox to get you warmed up. Don't worry about being perfect; ask anything anytime.\n\n— ${row.manager_name}\n${row.manager_email}`,
    });

    // First easy welcome task
    await supabase.from("work_tasks").insert({
      session_id: data.sessionId,
      user_id: userId,
      title: "Reply to your manager's welcome email",
      description: `Open the welcome email from ${row.manager_name} and send a short professional reply confirming you're settled in and ready to start.`,
      category: "communication",
      difficulty: "easy",
      status: "pending",
    });

    return { identity: inserted, created: true };
  });
