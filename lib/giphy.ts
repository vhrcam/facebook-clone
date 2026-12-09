import "server-only";
import type { Gif } from "@/components/feed/gif";

export type GifResult = Gif & { title: string };
export type GifPage = { gifs: GifResult[]; next: number | null; off?: boolean };

type Raw = { id: string; title?: string; images?: { fixed_width?: { width: string; height: string } } };

const PAGE = 24;
const TTL = 10 * 60_000;
const cache = new Map<string, { at: number; page: GifPage }>();

export async function findGifs(q: string, offset: number): Promise<GifPage> {
  const key = process.env.GIPHY_API_KEY;
  if (!key) return { gifs: [], next: null, off: true };
  const query = q.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 50);
  const slot = `${query}\n${offset}`;
  const hit = cache.get(slot);
  if (hit && Date.now() - hit.at < TTL) return hit.page;
  const params = new URLSearchParams({ api_key: key, limit: String(PAGE), offset: String(offset), rating: "pg-13" });
  if (query) params.set("q", query);
  const res = await fetch(`https://api.giphy.com/v1/gifs/${query ? "search" : "trending"}?${params}`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok) return { gifs: [], next: null, off: true };
  const body = (await res.json().catch(() => null)) as { data?: Raw[]; pagination?: { total_count: number; count: number; offset: number } } | null;
  const data = body?.data ?? [];
  const gifs = data.flatMap((g) => {
    const w = Number(g.images?.fixed_width?.width);
    const h = Number(g.images?.fixed_width?.height);
    return /^[A-Za-z0-9]{1,64}$/.test(g.id) && w > 0 && h > 0 && w <= 1000 && h <= 1000 ? [{ id: g.id, w, h, title: (g.title ?? "").trim() }] : [];
  });
  const end = offset + data.length;
  const page = { gifs, next: data.length === PAGE && end < Math.min(body?.pagination?.total_count ?? 0, 4999) ? end : null };
  cache.set(slot, { at: Date.now(), page });
  if (cache.size > 300) cache.delete(cache.keys().next().value!);
  return page;
}
