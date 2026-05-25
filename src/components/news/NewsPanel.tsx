"use client";

import { useNews } from "@/hooks/useNews";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";

/** Compact relative time, e.g. "5m", "3h", "2d". Falls back to "" when unknown. */
function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  if (diffMs < 0 || Number.isNaN(diffMs)) return "";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function NewsSkeleton() {
  return (
    <ul className="space-y-4" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-24" />
        </li>
      ))}
    </ul>
  );
}

export function NewsPanel() {
  const { data, isLoading, isError, isFetching, refetch } = useNews();
  const items = data?.items ?? [];

  return (
    <section className="rounded-lg border border-gray-200 bg-white">
      <header className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Market news</h2>
          <p className="text-xs text-gray-400">MarketWatch</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 disabled:text-gray-300"
        >
          {isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      <div className="p-4">
        {isLoading ? (
          <NewsSkeleton />
        ) : isError ? (
          <ErrorState message="We couldn't load market news." onRetry={() => refetch()} />
        ) : items.length === 0 ? (
          <EmptyState title="No headlines right now" description="Try refreshing in a moment." />
        ) : (
          <ul className={`space-y-4 ${isFetching ? "opacity-70" : ""}`}>
            {items.map((item) => (
              <li key={item.link}>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <p className="text-sm font-medium text-gray-800 group-hover:text-blue-600">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {item.source}
                    {timeAgo(item.publishedAt) ? ` · ${timeAgo(item.publishedAt)}` : ""}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
