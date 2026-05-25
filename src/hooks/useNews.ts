"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";
import { newsKeys } from "@/lib/query-keys";
import type { NewsResponse } from "@/types/news";

export function useNews() {
  return useQuery({
    queryKey: newsKeys.all,
    queryFn: () => fetchJson<NewsResponse>("/api/news"),
    // News changes slowly and the server caches the feed for 5 min; match that.
    staleTime: 5 * 60_000,
  });
}
