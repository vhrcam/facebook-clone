"use client";

import { useState } from "react";
import { STICKER_PACKS, stickerOf } from "./stickerPacks";

const OUTLINE = "drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 2px 3px rgb(0 0 0 / 0.25))";

export function Sticker({ id, size = 120 }: { id: string | null; size?: number }) {
  const emoji = stickerOf(id);
  if (!emoji) return null;
  return (
    <span role="img" aria-label="Sticker" className="inline-block leading-none select-none" style={{ fontSize: Math.round(size * 0.8), filter: OUTLINE }}>
      {emoji}
    </span>
  );
}

export function StickerPicker({ onPick, className = "" }: { onPick: (id: string) => void; className?: string }) {
  const [pack, setPack] = useState(STICKER_PACKS[0].key);
  const current = STICKER_PACKS.find((p) => p.key === pack) ?? STICKER_PACKS[0];
  return (
    <div className={`absolute z-30 w-[300px] rounded-lg bg-card shadow-menu ${className}`}>
      <div className="flex gap-1 border-b border-line px-2 pt-2 pb-1.5">
        {STICKER_PACKS.map((p) => (
          <button
            key={p.key}
            type="button"
            title={p.label}
            aria-label={p.label}
            onClick={() => setPack(p.key)}
            className={`grid h-9 w-9 place-items-center rounded-md text-xl ${p.key === pack ? "bg-blue-soft" : "hover:bg-hover"}`}
          >
            {p.stickers[0]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1 p-2">
        {current.stickers.map((s, i) => (
          <button key={s} type="button" aria-label={`Send ${current.label} sticker ${i + 1}`} onClick={() => onPick(`${current.key}-${i}`)} className="grid h-[66px] place-items-center rounded-lg hover:bg-hover">
            <Sticker id={`${current.key}-${i}`} size={56} />
          </button>
        ))}
      </div>
    </div>
  );
}
