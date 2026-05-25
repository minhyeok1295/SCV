import { TodoForm } from "@/components/tasks/TodoForm";
import { TodoList } from "@/components/tasks/TodoList";

export default function TasksPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900">Tasks</h1>
        <p className="text-sm text-gray-500">Capture and track what you need to do.</p>
      </header>

      <TodoForm />
      <TodoList />
    </main>
  );
}
