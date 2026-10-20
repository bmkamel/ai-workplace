import { z } from "zod";
export const TaskEvaluation = z.object({
  score: z.number().finite().min(0).max(100),
  feedback: z.string().trim().min(1).max(5000),
});
export const GeneratedTask = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(10).max(12000),
  category: z.enum(["journal", "reconciliation", "report", "analysis", "communication"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
});