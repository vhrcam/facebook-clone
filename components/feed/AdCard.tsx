"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { CloseIcon, DotsIcon, GlobeIcon } from "@/components/icons";
import { useDismiss } from "@/components/shell/useDismiss";
import type { Ad } from "@/lib/ads";
import { hideAd } from "./actions";
import { CommentIcon, HideIcon, LikeIcon, ShareIcon } from "./icons";
import { compact, PostText } from "./PostCard";
import { Item } from "./PostMenu";
import { reactionIcon } from "./reactions";

const round = "grid h-9 w-9 place-items-center rounded-full text-icon hover:bg-hover";

function AdMenu({ onHide }: { onHide: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label="Actions for this ad" aria-expanded={open} onClick={() => setOpen(!open)} className={`${round} ${open ? "bg-hover" : ""}`}>
        <DotsIcon />
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-30 mt-1 w-[344px] animate-pop rounded-lg bg-card p-2 shadow-menu">
          <Item icon={<HideIcon />} title="Hide ad" hint="See fewer posts like this." onClick={run(onHide)} />
        </div>
      )}
    </div>
  );
}

export function AdLogo({ ad, size }: { ad: Pick<Ad, "advertiser" | "color">; size: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: ad.color, fontSize: size * 0.45 }}>
      {ad.advertiser[0]}
    </span>
  );
}

export function AdCard({ ad }: { ad: Ad }) {
  const [hidden, setHidden] = useState(false);
  const stat = "flex h-9 items-center gap-1.5 px-2 text-[15px] text-muted";
  const toggle = (on: boolean) => {
    setHidden(on);
    hideAd(ad.id, on).catch(() => setHidden(!on));
  };

  if (hidden)
    return (
      <div className="mb-4 flex items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-card">
        <HideIcon width={24} height={24} className="shrink-0 text-icon" />
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">Ad hidden</div>
          <div className="text-[13px] text-muted">You won&apos;t see this ad again.</div>
        </div>
        <button type="button" onClick={() => toggle(false)} className="h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
          Undo
        </button>
      </div>
    );

  return (
    <article aria-label={`Sponsored by ${ad.advertiser}`} className="mb-4 rounded-lg bg-card shadow-card">
      <header className="flex items-start gap-2 px-4 pt-3 pb-3">
        <AdLogo ad={ad} size={40} />
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="truncate text-[15px] leading-5 font-semibold">{ad.advertiser}</div>
          <div className="mt-0.5 flex items-center gap-1 text-[13px] leading-4 text-muted">
            Sponsored
            <span>·</span>
            <GlobeIcon width={12} height={12} />
          </div>
        </div>
        <div className="-mt-1 -mr-2 flex">
          <AdMenu onHide={() => toggle(true)} />
          <button type="button" aria-label="Hide ad" onClick={() => toggle(true)} className={round}>
            <CloseIcon />
          </button>
        </div>
      </header>
      <PostText text={ad.text} className="px-4 pb-3" />
      {ad.image && (
        <div className="relative aspect-[1.91/1] w-full bg-wash">
          <Image src={ad.image} alt="" fill sizes="680px" className="object-cover" />
        </div>
      )}
      <div className="flex items-center gap-3 bg-wash px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] text-muted uppercase">{ad.domain}</div>
          <div className="truncate text-[17px] leading-6 font-semibold">{ad.headline}</div>
        </div>
        <button type="button" className="h-9 shrink-0 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
          {ad.cta}
        </button>
      </div>
      <div className="flex items-center gap-1 px-2 py-1">
        <span className={stat}>
          <LikeIcon />
          {compact(ad.likes)}
        </span>
        <span className={stat}>
          <CommentIcon />
          {compact(ad.comments)}
        </span>
        <span className={stat}>
          <ShareIcon />
          {compact(ad.shares)}
        </span>
        <span className="ml-auto flex p-1">
          {(["like", "love"] as const).map((t, i) => (
            <Image key={t} src={reactionIcon(t)} alt="" width={18} height={18} className={`rounded-full ring-2 ring-card ${i ? "-ml-1" : ""}`} style={{ zIndex: 2 - i }} />
          ))}
        </span>
      </div>
    </article>
  );
}
