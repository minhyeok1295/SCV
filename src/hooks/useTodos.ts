"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";
import { todoKeys } from "@/lib/query-keys";
import type { CreateTodoInput, UpdateTodoInput } from "@/lib/schemas/todo";
import type { Todo, TodoFilters, TodoListResponse } from "@/types/todo";

function listUrl(filters: TodoFilters): string {
  const params = new URLSearchParams({ status: filters.status, sort: filters.sort });
  return `/api/todos?${params.toString()}`;
}

export function useTodos(filters: TodoFilters) {
  return useQuery({
    queryKey: todoKeys.list(filters),
    queryFn: () => fetchJson<TodoListResponse>(listUrl(filters)),
  });
}

export function useCreateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTodoInput) =>
      fetchJson<Todo>("/api/todos", { method: "POST", body: JSON.stringify(input) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  });
}

export function useUpdateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTodoInput }) =>
      fetchJson<Todo>(`/api/todos/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  });
}

/** Toggle completion with an optimistic update + rollback on error. */
export function useToggleTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      fetchJson<Todo>(`/api/todos/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ completedAt: completed ? new Date().toISOString() : null }),
      }),
    onMutate: async ({ id, completed }) => {
      await qc.cancelQueries({ queryKey: todoKeys.lists() });
      const snapshots = qc.getQueriesData<TodoListResponse>({ queryKey: todoKeys.lists() });
      for (const [key, value] of snapshots) {
        if (!value) continue;
        qc.setQueryData<TodoListResponse>(key, {
          ...value,
          data: value.data.map((t) =>
            t.id === id
              ? { ...t, completedAt: completed ? new Date().toISOString() : null }
              : t,
          ),
        });
      }
      return { snapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.snapshots.forEach(([key, value]) => qc.setQueryData(key, value));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  });
}

export function useDeleteTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchJson<void>(`/api/todos/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  });
}
