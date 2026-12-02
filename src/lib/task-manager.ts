export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "critical" | "high" | "medium" | "low";

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  due_date: string;
  dependencies: string[];
  created_at: string;
}

export function createTask(params: Omit<ProjectTask, "id" | "created_at">): ProjectTask {
  return { ...params, id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, created_at: new Date().toISOString() };
}

export function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  const transitions: Record<TaskStatus, TaskStatus[]> = {
    backlog: ["todo"],
    todo: ["in_progress", "backlog"],
    in_progress: ["review", "todo"],
    review: ["done", "in_progress"],
    done: [],
  };
  return transitions[from].includes(to);
}

export function getBlockedTasks(tasks: ProjectTask[]): ProjectTask[] {
  const doneIds = new Set(tasks.filter(t => t.status === "done").map(t => t.id));
  return tasks.filter(t => t.status !== "done" && t.dependencies.some(d => !doneIds.has(d)));
}

export function computeBoardStats(tasks: ProjectTask[]) {
  const counts: Record<TaskStatus, number> = { backlog: 0, todo: 0, in_progress: 0, review: 0, done: 0 };
  for (const t of tasks) counts[t.status]++;
  const total = tasks.length;
  return { counts, total, completion_pct: total > 0 ? Math.round((counts.done / total) * 100) : 0 };
}
