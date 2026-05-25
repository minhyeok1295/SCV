import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { TodoForm } from "@/components/tasks/TodoForm";
import { TodoList } from "@/components/tasks/TodoList";
import { NewsPanel } from "@/components/news/NewsPanel";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function HomePage() {
  // Authoritative auth check (verifies the signed session, not just presence).
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Home</h1>
          <p className="text-sm text-gray-500">Your tasks and the latest market news.</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm text-gray-500 sm:inline">
            {user.displayName || user.email}
          </span>
          <LogoutButton />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left: tasks */}
        <section className="space-y-6">
          <h2 className="sr-only">Tasks</h2>
          <TodoForm />
          <TodoList />
        </section>

        {/* Right: market news */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <NewsPanel />
        </aside>
      </div>
    </main>
  );
}
