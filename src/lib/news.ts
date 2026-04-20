import "server-only";

export type NewsArticle = {
  title: string | null;
  description: string | null;
  url: string | null;
  urlToImage: string | null;
  source?: { name?: string | null } | null;
  publishedAt?: string | null;
};

type CacheEntry = { at: number; articles: NewsArticle[] };
const CACHE_TTL_MS = 15 * 60 * 1000;
let cache: CacheEntry | null = null;

export async function fetchTechNews(): Promise<NewsArticle[]> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) {
    return cache.articles;
  }

  const key = process.env.NEWSAPI_KEY;
  if (!key) {
    throw new Error("NEWSAPI_KEY is not configured");
  }

  const url = `https://newsapi.org/v2/top-headlines?category=technology&language=en&pageSize=20&apiKey=${key}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 900 },
  });

  const data = (await res.json()) as {
    status?: string;
    message?: string;
    articles?: NewsArticle[];
  };

  if (!res.ok || data.status === "error") {
    throw new Error(data?.message ?? `NewsAPI request failed (${res.status})`);
  }
  if (!Array.isArray(data.articles)) {
    throw new Error("Unexpected NewsAPI response format");
  }

  cache = { at: Date.now(), articles: data.articles };
  return data.articles;
}
