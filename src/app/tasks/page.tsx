import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { TodoForm } from "@/components/tasks/TodoForm";
import { TodoList } from "@/components/tasks/TodoList";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function TasksPage() {
  // Authoritative auth check (verifies the signed session, not just presence).
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Tasks</h1>
          <p className="text-sm text-gray-500">Capture and track what you need to do.</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm text-gray-500 sm:inline">
            {user.displayName || user.email}
          </span>
          <LogoutButton />
        </div>
      </header>

      <TodoForm />
      <TodoList />
    </main>
  );
}
