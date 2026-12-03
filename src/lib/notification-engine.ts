/**
 * G11 S11-12 — Notification engine: in-app notifications for learner engagement,
 * achievement alerts, deadline reminders, and system announcements.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type NotificationType =
  | "achievement"
  | "deadline"
  | "task_assigned"
  | "task_approved"
  | "certificate_ready"
  | "streak"
  | "system"
  | "promotion";

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  href?: string;
  read: boolean;
  created_at: string;
}

export const listNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AppNotification[]> => {
    const { supabase, userId } = context;

    const notifications: AppNotification[] = [];

    const [
      { data: recentCerts },
      { data: pendingTasks },
      { data: streakData },
    ] = await Promise.all([
      supabase.from("certificates").select("id, kind, title_en, title_ar, issued_at")
        .eq("user_id", userId).order("issued_at", { ascending: false }).limit(5),
      supabase.from("work_tasks")
        .select("id, title, title_ar, title_en, status, due_at, workspace_sessions!inner(user_id)")
        .eq("workspace_sessions.user_id", userId)
        .eq("status", "pending" as never)
        .order("due_at", { ascending: true }).limit(10),
      (supabase.from("user_streaks" as any).select("current_streak").eq("user_id", userId).maybeSingle() as any),
    ]);

    for (const cert of recentCerts ?? []) {
      notifications.push({
        id: `cert-${cert.id}`,
        user_id: userId,
        type: "certificate_ready",
        title_en: "Certificate Ready",
        title_ar: "شهادة جاهزة",
        body_en: `Your ${cert.title_en ?? cert.kind} certificate is ready to download.`,
        body_ar: `شهادة ${cert.title_ar ?? cert.kind} جاهزة للتحميل.`,
        href: "/certificates",
        read: false,
        created_at: cert.issued_at,
      });
    }

    for (const task of pendingTasks ?? []) {
      const isOverdue = task.due_at && new Date(task.due_at) < new Date();
      notifications.push({
        id: `task-${task.id}`,
        user_id: userId,
        type: isOverdue ? "deadline" : "task_assigned",
        title_en: isOverdue ? "Overdue Task" : "Task Assigned",
        title_ar: isOverdue ? "مهمة متأخرة" : "مهمة جديدة",
        body_en: `${task.title_en ?? task.title ?? "Task"}${isOverdue ? " — overdue!" : ""}`,
        body_ar: `${task.title_ar ?? task.title ?? "مهمة"}${isOverdue ? " — متأخرة!" : ""}`,
        href: "/workspace",
        read: false,
        created_at: task.due_at ?? new Date().toISOString(),
      });
    }

    const streak = (streakData as any)?.current_streak ?? 0;
    if (streak >= 7) {
      notifications.push({
        id: `streak-${streak}`,
        user_id: userId,
        type: "streak",
        title_en: `${streak}-Day Streak!`,
        title_ar: `سلسلة ${streak} يوم!`,
        body_en: `You've maintained a ${streak}-day learning streak. Keep it up!`,
        body_ar: `حافظت على سلسلة تعلّم لمدة ${streak} يوماً. استمر!`,
        read: false,
        created_at: new Date().toISOString(),
      });
    }

    return notifications.sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  });

export const markNotificationRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    return { id: data.id, read: true };
  });
