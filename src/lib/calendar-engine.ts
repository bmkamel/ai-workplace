/**
 * ECS-S06-10/11: work calendar and task management for virtual office.
 */

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: "meeting" | "deadline" | "task" | "break" | "training";
  description?: string;
  recurring?: "daily" | "weekly" | "monthly";
};

export type WorkTask = {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "in_progress" | "completed" | "blocked";
  dueDate: Date;
  assignee?: string;
  tags: string[];
};

export function generateWorkWeek(startDate: Date, tasks: WorkTask[]): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  for (let d = 0; d < 5; d++) {
    const day = new Date(start);
    day.setDate(day.getDate() + d);
    if (day.getDay() === 5 || day.getDay() === 6) continue;

    events.push({
      id: `standup-${d}`,
      title: "Daily Standup",
      start: setTime(day, 9, 0),
      end: setTime(day, 9, 15),
      type: "meeting",
      recurring: "daily",
    });

    events.push({
      id: `break-${d}`,
      title: "Lunch Break",
      start: setTime(day, 12, 0),
      end: setTime(day, 13, 0),
      type: "break",
      recurring: "daily",
    });

    const dayTasks = tasks.filter((t) => {
      const due = new Date(t.dueDate);
      return due.toDateString() === day.toDateString() && t.status !== "completed";
    });
    for (const task of dayTasks) {
      events.push({
        id: `task-${task.id}`,
        title: task.title,
        start: setTime(day, 10, 0),
        end: setTime(day, 11, 30),
        type: "task",
        description: task.description,
      });
    }
  }

  events.push({
    id: "weekly-review",
    title: "Weekly Performance Review",
    start: setTime(new Date(start.getTime() + 4 * 86400000), 15, 0),
    end: setTime(new Date(start.getTime() + 4 * 86400000), 16, 0),
    type: "meeting",
    recurring: "weekly",
  });

  return events.sort((a, b) => a.start.getTime() - b.start.getTime());
}

function setTime(date: Date, hours: number, minutes: number): Date {
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

export function getTasksByPriority(tasks: WorkTask[]): Record<string, WorkTask[]> {
  const groups: Record<string, WorkTask[]> = { high: [], medium: [], low: [] };
  for (const t of tasks) {
    (groups[t.priority] ??= []).push(t);
  }
  return groups;
}

export function calculateProductivity(tasks: WorkTask[]): {
  completionRate: number;
  onTimeRate: number;
  avgPriority: number;
} {
  if (!tasks.length) return { completionRate: 0, onTimeRate: 0, avgPriority: 0 };
  const completed = tasks.filter((t) => t.status === "completed");
  const now = new Date();
  const onTime = completed.filter((t) => new Date(t.dueDate) >= now);
  const priorityMap = { high: 3, medium: 2, low: 1 };
  const avgPriority = tasks.reduce((s, t) => s + priorityMap[t.priority], 0) / tasks.length;
  return {
    completionRate: completed.length / tasks.length,
    onTimeRate: completed.length ? onTime.length / completed.length : 0,
    avgPriority,
  };
}
