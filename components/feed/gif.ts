export type Gif = { id: string; w: number; h: number };

export function parseGif(value: unknown): Gif | null {
  if (typeof value !== "string" || value.length > 200) return null;
  try {
    const g = JSON.parse(value);
    const w = Math.round(Number(g?.w));
    const h = Math.round(Number(g?.h));
    if (typeof g?.id !== "string" || !/^[A-Za-z0-9]{1,64}$/.test(g.id) || !(w > 0 && w <= 1000) || !(h > 0 && h <= 1000)) return null;
    return { id: g.id, w, h };
  } catch {
    return null;
  }
}

export const gifSrc = (id: string) => `https://media.giphy.com/media/${id}/200w.webp`;
