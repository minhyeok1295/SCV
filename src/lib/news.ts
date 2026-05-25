import { XMLParser } from "fast-xml-parser";
import type { NewsItem } from "@/types/news";

/**
 * Keyless market-news source: MarketWatch RSS feeds. We merge a couple of feeds,
 * dedupe, and sort newest-first. Swapping in a ticker-specific API later only
 * means changing FEEDS + the fetch/parse below — callers use `fetchMarketNews`.
 */
const FEEDS = [
  { url: "https://feeds.content.dowjones.io/public/rss/mw_topstories", source: "MarketWatch" },
  { url: "https://feeds.content.dowjones.io/public/rss/mw_marketpulse", source: "MarketWatch" },
];

// Some feeds reject requests without a browser-like User-Agent.
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 SCV-news-reader";

const parser = new XMLParser({ ignoreAttributes: true, trimValues: true });

interface RssItem {
  title?: string;
  link?: string;
  pubDate?: string;
  description?: string;
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Decode HTML entities the XML parser leaves behind (notably numeric character
 * references like `&#x2019;`, common in news headlines). `&amp;` is handled last
 * so an already-decoded ampersand isn't re-expanded.
 */
function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

async function fetchFeed(url: string, source: string): Promise<NewsItem[]> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    next: { revalidate: 300 }, // cache the upstream feed for 5 minutes
  });
  if (!res.ok) throw new Error(`Feed "${source}" responded ${res.status}`);

  const parsed = parser.parse(await res.text());
  const items = toArray<RssItem>(parsed?.rss?.channel?.item);

  return items
    .filter((it): it is RssItem & { title: string; link: string } => !!it.title && !!it.link)
    .map((it) => ({
      title: decodeEntities(String(it.title).trim()),
      link: String(it.link).trim(),
      source,
      publishedAt: it.pubDate ? toIso(String(it.pubDate)) : null,
      summary: it.description ? decodeEntities(String(it.description).trim()) : null,
    }));
}

function toIso(pubDate: string): string | null {
  const ms = Date.parse(pubDate);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

export async function fetchMarketNews(limit = 18): Promise<NewsItem[]> {
  const results = await Promise.allSettled(FEEDS.map((f) => fetchFeed(f.url, f.source)));
  const all = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));

  // Only fail if *every* feed failed — a single flaky feed shouldn't blank the panel.
  if (all.length === 0) {
    throw new Error("Could not load market news from any feed");
  }

  const byLink = new Map<string, NewsItem>();
  for (const item of all) {
    if (!byLink.has(item.link)) byLink.set(item.link, item);
  }

  return [...byLink.values()]
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, limit);
}
