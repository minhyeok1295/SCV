"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { todoFormSchema, type TodoFormValues } from "@/lib/schemas/todo";
import { useCreateTodo } from "@/hooks/useTodos";
import { FetchError } from "@/lib/fetcher";

export function TodoForm() {
  const create = useCreateTodo();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    mode: "onTouched",
    defaultValues: { title: "", description: "", priority: "medium", dueAt: "" },
  });

  async function onSubmit(values: TodoFormValues) {
    try {
      await create.mutateAsync({
        title: values.title,
        description: values.description?.trim() ? values.description : null,
        priority: values.priority,
        dueAt: values.dueAt ? new Date(values.dueAt).toISOString() : null,
      });
      reset();
    } catch (err) {
      // Map server-side validation back onto the form; never lose user input.
      if (err instanceof FetchError && err.fields) {
        for (const [field, message] of Object.entries(err.fields)) {
          setError(field as keyof TodoFormValues, { message });
        }
      } else {
        setError("title", { message: "Could not save. Please try again." });
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-3 rounded-lg border border-gray-200 p-4"
    >
      <div>
        <input
          {...register("title")}
          placeholder="Add a task…"
          aria-label="Task title"
          aria-invalid={!!errors.title}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        {errors.title ? (
          <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          {...register("priority")}
          aria-label="Priority"
          className="rounded-md border border-gray-300 px-2 py-2 text-sm"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <input
          type="datetime-local"
          {...register("dueAt")}
          aria-label="Due date"
          className="rounded-md border border-gray-300 px-2 py-2 text-sm"
        />

        <Button type="submit" isLoading={isSubmitting} className="ml-auto">
          Add task
        </Button>
      </div>
    </form>
  );
}
