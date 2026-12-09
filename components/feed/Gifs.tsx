"use client";

import { useEffect, useRef, useState } from "react";
import { gifSrc, type Gif } from "./gif";

type Result = Gif & { title: string };
type Page = { q: string; gifs: Result[]; next: number | null; off?: boolean };

const load = (q: string, offset = 0) =>
  fetch(`/api/gifs?q=${encodeURIComponent(q)}&offset=${offset}`)
    .then((r) => (r.ok ? r.json() : { gifs: [], next: null, off: true }))
    .then((p) => ({ ...p, q }) as Page);

export function GifImage({ gif, max = 200, title, className = "" }: { gif: Gif; max?: number; title?: string; className?: string }) {
  const scale = Math.min(max / gif.w, (max * 1.25) / gif.h);
  const width = Math.round(gif.w * scale);
  const height = Math.round(gif.h * scale);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={gifSrc(gif.id)} alt="GIF" title={title} width={width} height={height} className={`block bg-hover object-cover ${className}`} style={{ width, height }} />
  );
}

export function GifPicker({ onPick, className = "" }: { onPick: (gif: Gif) => void; className?: string }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState<Page | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let live = true;
    const term = q.trim();
    const timer = setTimeout(() => load(term).then((p) => live && setPage(p), () => {}), term ? 350 : 0);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [q]);

  const more = () => {
    if (!page?.next || busy.current) return;
    busy.current = true;
    const at = page.next;
    load(page.q, at)
      .then(
        (p) =>
          setPage((cur) =>
            cur && cur.q === p.q && cur.next === at ? { ...cur, gifs: [...cur.gifs, ...p.gifs.filter((g) => !cur.gifs.some((x) => x.id === g.id))], next: p.next } : cur,
          ),
        () => {},
      )
      .finally(() => (busy.current = false));
  };

  const cols: Result[][] = [[], []];
  const heights = [0, 0];
  for (const g of page?.gifs ?? []) {
    const i = heights[0] <= heights[1] ? 0 : 1;
    cols[i].push(g);
    heights[i] += g.h / g.w;
  }

  const note = !page ? "Loading GIFs..." : page.off ? "GIFs aren't available right now." : !page.gifs.length ? "No GIFs found" : null;

  return (
    <div className={`absolute z-30 flex w-[300px] flex-col rounded-lg bg-card shadow-menu ${className}`}>
      <div className="p-2">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search"
          aria-label="Search GIFs"
          className="h-9 w-full rounded-full bg-input px-3 text-[15px] outline-none placeholder:text-muted"
        />
      </div>
      <div
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollTop + el.clientHeight > el.scrollHeight - 240) more();
        }}
        className="h-[320px] overflow-y-auto px-2"
      >
        {note ? (
          <p className="py-12 text-center text-[13px] text-muted">{note}</p>
        ) : (
          <div className="flex gap-1 pb-2">
            {cols.map((col, i) => (
              <div key={i} className="flex min-w-0 flex-1 flex-col gap-1">
                {col.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    title={g.title || "GIF"}
                    aria-label={g.title || "GIF"}
                    onClick={() => onPick({ id: g.id, w: g.w, h: g.h })}
                    className="overflow-hidden rounded-md bg-hover hover:opacity-85"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={gifSrc(g.id)} alt="" loading="lazy" className="block h-auto w-full" style={{ aspectRatio: `${g.w} / ${g.h}` }} />
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-line px-3 py-1.5 text-right text-[11px] text-muted">
        Powered by <span className="font-extrabold tracking-wide text-text">GIPHY</span>
      </div>
    </div>
  );
}
