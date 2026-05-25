import { z } from "zod";

export const todoPriorityEnum = z.enum(["low", "medium", "high"]);
export type TodoPriority = z.infer<typeof todoPriorityEnum>;

const isoDate = z.string().datetime({ message: "Must be a valid date" });

/** Body schema for POST /api/todos. */
export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  description: z.string().max(5000, "Description is too long").nullish(),
  priority: todoPriorityEnum.default("medium"),
  dueAt: isoDate.nullish(),
});
export type CreateTodoInput = z.infer<typeof createTodoSchema>;

/** Body schema for PATCH /api/todos/:id — every field optional, but not empty. */
export const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(200),
    description: z.string().max(5000).nullable(),
    priority: todoPriorityEnum,
    dueAt: isoDate.nullable(),
    completedAt: isoDate.nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "No fields to update" });
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;

/** Query schema for GET /api/todos. */
export const listTodosQuerySchema = z.object({
  status: z.enum(["open", "done", "all"]).default("all"),
  sort: z.enum(["dueAt", "priority", "createdAt"]).default("createdAt"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().uuid().optional(),
});
export type ListTodosQuery = z.infer<typeof listTodosQuerySchema>;

/**
 * Client form schema. Uses a raw `datetime-local` string (or "") for the due
 * date, transformed to ISO on submit. Title/length rules mirror the API so the
 * client and server agree.
 */
export const todoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  description: z.string().max(5000, "Description is too long").optional(),
  priority: todoPriorityEnum,
  dueAt: z.string().optional(),
});
export type TodoFormValues = z.infer<typeof todoFormSchema>;
