import { z } from "zod";

const taskTitleSchema = z
  .string()
  .trim()
  .min(1, "Task title is required.")
  .max(200, "Task title must be at most 200 characters.");

const taskDescriptionSchema = z
  .string()
  .trim()
  .max(5_000, "Task description must be at most 5000 characters.")
  .nullable();

const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "DONE"]);
const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);
const taskDueDateSchema = z.union([
  z.iso.date().transform((date) => new Date(`${date}T00:00:00.000Z`)),
  z.iso.datetime({ offset: true }).transform((date) => new Date(date)),
]);
const assigneeIdSchema = z.uuid("Assignee id must be a valid UUID.").nullable();

export const createTaskSchema = z.object({
  projectId: z.uuid("Project id must be a valid UUID."),
  title: taskTitleSchema,
  description: taskDescriptionSchema.optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  dueDate: taskDueDateSchema,
  assignedTo: assigneeIdSchema.optional(),
});

export const updateTaskSchema = z
  .object({
    title: taskTitleSchema.optional(),
    description: taskDescriptionSchema.optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: taskDueDateSchema.optional(),
    assignedTo: assigneeIdSchema.optional(),
  })
  .refine((task) => Object.keys(task).length > 0, {
    message: "At least one task field must be provided.",
  });

export const taskIdParamsSchema = z.object({
  taskId: z.uuid("Task id must be a valid UUID."),
});

export const taskQuerySchema = z.object({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  dueDate: z.iso.date("dueDate must use YYYY-MM-DD format.").optional(),
  dueBefore: z.iso.date("dueBefore must use YYYY-MM-DD format.").optional(),
  search: z.string().trim().min(1).max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  assigneeId: z.string().optional()
});

export const userQuerySchema = z.object({
  search: z.string().trim().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQuery = z.infer<typeof taskQuerySchema>;
export type UserQuery = z.infer<typeof userQuerySchema>;
