"use client";

import { useState } from "react";
import { useTodos } from "@/hooks/useTodos";
import { TodoRow } from "@/components/tasks/TodoRow";
import { FilterBar } from "@/components/tasks/FilterBar";
import { TodoListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import type { TodoFilters } from "@/types/todo";

export function TodoList() {
  const [filters, setFilters] = useState<TodoFilters>({
    status: "all",
    sort: "createdAt",
  });
  const { data, isLoading, isError, isFetching, refetch } = useTodos(filters);

  return (
    <section className="space-y-4">
      <FilterBar filters={filters} onChange={setFilters} />

      {isLoading ? (
        <TodoListSkeleton />
      ) : isError ? (
        <ErrorState message="We couldn't load your tasks." onRetry={() => refetch()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          title={filters.status === "all" ? "No tasks yet" : `No ${filters.status} tasks`}
          description={
            filters.status === "all"
              ? "Add your first task using the form above."
              : "Try a different filter."
          }
        />
      ) : (
        <ul className={`space-y-2 ${isFetching ? "opacity-70" : ""}`}>
          {data!.data.map((todo) => (
            <TodoRow key={todo.id} todo={todo} />
          ))}
        </ul>
      )}
    </section>
  );
}
