import { z } from "zod";

export const submissionTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required.")
    .max(120, "Title cannot exceed 120 characters."),
  description: z.string().trim().min(1, "Description is required."),
  deadline: z
    .string()
    .min(1, "Deadline is required.")
    .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid deadline date."),
  linkedMilestoneId: z.string().optional(),
});

export const kanbanTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required.")
    .max(120, "Title cannot exceed 120 characters."),
  description: z.string().trim().optional(),
  column: z.enum(["todo", "in_progress", "under_review", "completed"]),
  priority: z.enum(["low", "medium", "high"]),
  assigneeId: z.string().optional(),
  dueDate: z
    .string()
    .optional()
    .refine(
      (val) => !val || !Number.isNaN(Date.parse(val)),
      "Invalid due date.",
    ),
  tagsInput: z.string().optional(),
});

export type SubmissionTaskFormData = z.infer<typeof submissionTaskSchema>;
export type KanbanTaskFormData = z.infer<typeof kanbanTaskSchema>;
