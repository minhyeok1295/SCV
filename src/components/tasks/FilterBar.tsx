import type { TodoFilters } from "@/types/todo";

const statuses: { value: TodoFilters["status"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "done", label: "Done" },
];

export function FilterBar({
  filters,
  onChange,
}: {
  filters: TodoFilters;
  onChange: (next: TodoFilters) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex rounded-md border border-gray-200 p-0.5" role="tablist">
        {statuses.map((s) => (
          <button
            key={s.value}
            role="tab"
            aria-selected={filters.status === s.value}
            onClick={() => onChange({ ...filters, status: s.value })}
            className={`rounded px-3 py-1 text-sm transition-colors ${
              filters.status === s.value
                ? "bg-gray-900 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <label className="ml-auto flex items-center gap-2 text-sm text-gray-600">
        Sort
        <select
          value={filters.sort}
          onChange={(e) =>
            onChange({ ...filters, sort: e.target.value as TodoFilters["sort"] })
          }
          className="rounded-md border border-gray-200 px-2 py-1 text-sm"
        >
          <option value="createdAt">Newest</option>
          <option value="dueAt">Due date</option>
          <option value="priority">Priority</option>
        </select>
      </label>
    </div>
  );
}
