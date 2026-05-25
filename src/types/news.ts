export interface NewsItem {
  title: string;
  link: string;
  source: string;
  /** ISO timestamp, or null if the feed omitted a date. */
  publishedAt: string | null;
  summary: string | null;
}

export interface NewsResponse {
  items: NewsItem[];
}
