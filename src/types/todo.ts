import type { TodoPriority } from "@/lib/schemas/todo";

/** Wire shape of a Todo (dates serialized to ISO strings). */
export interface Todo {
  id: string;
  title: string;
  description: string | null;
  priority: TodoPriority;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoListResponse {
  data: Todo[];
  nextCursor: string | null;
}

export interface TodoFilters {
  status: "open" | "done" | "all";
  sort: "dueAt" | "priority" | "createdAt";
}
