"use client";

import { useDeleteTodo, useToggleTodo } from "@/hooks/useTodos";
import { Button } from "@/components/ui/Button";
import type { Todo } from "@/types/todo";

const priorityTone: Record<Todo["priority"], string> = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

function formatDue(dueAt: string | null): { label: string; overdue: boolean } | null {
  if (!dueAt) return null;
  const date = new Date(dueAt);
  return {
    label: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    overdue: date.getTime() < Date.now(),
  };
}

export function TodoRow({ todo }: { todo: Todo }) {
  const toggle = useToggleTodo();
  const remove = useDeleteTodo();
  const done = todo.completedAt !== null;
  const due = formatDue(todo.dueAt);

  return (
    <li className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
      <input
        type="checkbox"
        checked={done}
        onChange={(e) => toggle.mutate({ id: todo.id, completed: e.target.checked })}
        aria-label={done ? "Mark as open" : "Mark as done"}
        className="h-5 w-5 rounded border-gray-300"
      />

      <span
        className={`flex-1 text-sm ${done ? "text-gray-400 line-through" : "text-gray-900"}`}
      >
        {todo.title}
      </span>

      {due ? (
        <span
          className={`text-xs ${due.overdue && !done ? "text-red-600" : "text-gray-500"}`}
        >
          {due.overdue && !done ? "Overdue · " : ""}
          {due.label}
        </span>
      ) : null}

      <span
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityTone[todo.priority]}`}
      >
        {todo.priority}
      </span>

      <Button
        variant="danger"
        onClick={() => remove.mutate(todo.id)}
        isLoading={remove.isPending}
        aria-label={`Delete ${todo.title}`}
      >
        Delete
      </Button>
    </li>
  );
}
