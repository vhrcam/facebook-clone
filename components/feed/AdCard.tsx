"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { CloseIcon, DotsIcon, GlobeIcon, PinIcon, ReportIcon } from "@/components/icons";
import { InfoIcon, ProfileIcon } from "@/components/messenger/icons";
import { useDismiss } from "@/components/shell/useDismiss";
import type { Ad } from "@/lib/ads";
import { hideAd, hideAdvertiser, reportAd } from "./actions";
import { AdExperience } from "./AdExperience";
import { Dialog } from "./Dialog";
import { CommentIcon, HideIcon, LikeIcon, ShareIcon } from "./icons";
import { compact, PostText } from "./PostCard";
import { Item } from "./PostMenu";
import { reactionIcon } from "./reactions";
import { ReportDialog } from "./ReportDialog";

const AD_REASONS = [
  "I just don't like it",
  "Scam, fraud or false information",
  "Violence, hate or exploitation",
  "Adult content",
  "Selling or promoting restricted items",
  "Intellectual property",
];

const round = "grid h-9 w-9 place-items-center rounded-full text-icon hover:bg-hover";

function AdMenu({ onHide, onReport, onWhy }: { onHide: () => void; onReport: () => void; onWhy: () => void }) {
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
          <Item icon={<ReportIcon />} title="Report ad" hint="Tell us about a problem with this ad." onClick={run(onReport)} />
          <div className="mx-2 my-1 border-t border-line" />
          <Item icon={<InfoIcon />} title="Why am I seeing this ad?" onClick={run(onWhy)} />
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

function WhyDialog({ ad, onHideAll, onClose }: { ad: Ad; onHideAll: () => void; onClose: () => void }) {
  const row = "flex items-center gap-3 py-2 text-[15px]";
  const icon = "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-btn text-text";
  return (
    <Dialog title="Why you're seeing this ad" onClose={onClose} width={548}>
      <div className="thin-scrollbar overflow-y-auto p-4">
        <div className="flex items-center gap-3">
          <AdLogo ad={ad} size={40} />
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold">{ad.advertiser}</div>
            <div className="text-[13px] text-muted">Sponsored</div>
          </div>
        </div>
        <p className="mt-4 text-[15px] text-muted">These are the main reasons you&apos;re seeing this ad. Advertisers choose who they want to reach.</p>
        <div className="mt-2">
          <div className={row}>
            <span className={icon}>
              <ProfileIcon width={20} height={20} />
            </span>
            {ad.advertiser} wants to reach people ages 18 and older.
          </div>
          <div className={row}>
            <span className={icon}>
              <PinIcon width={20} height={20} />
            </span>
            {ad.advertiser} wants to reach people who live in or were recently in the United States.
          </div>
        </div>
        <h3 className="mt-3 border-t border-line pt-4 text-[17px] font-bold">Manage what you see</h3>
        <div className={row}>
          <span className={icon}>
            <HideIcon width={20} height={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Hide all ads from this advertiser</span>
            <span className="block text-[13px] text-muted">You won&apos;t see ads from {ad.advertiser}.</span>
          </span>
          <button
            type="button"
            onClick={() => {
              onHideAll();
              onClose();
            }}
            className="h-9 shrink-0 rounded-md bg-btn px-3 font-semibold hover:bg-press"
          >
            Hide
          </button>
        </div>
      </div>
    </Dialog>
  );
}

type Gone = "ad" | "advertiser" | "reported";

export function AdCard({ ad }: { ad: Ad }) {
  const [gone, setGone] = useState<Gone | null>(null);
  const [dialog, setDialog] = useState<"why" | "report" | "cta" | null>(null);
  const [submitted, setSubmitted] = useState(ad.submitted);
  const cta = () => setDialog("cta");
  const stat = "flex h-9 items-center gap-1.5 px-2 text-[15px] text-muted";
  const hide = (how: "ad" | "advertiser", on: boolean) => {
    setGone(on ? how : null);
    (how === "ad" ? hideAd(ad.id, on) : hideAdvertiser(ad.id, on)).catch(() => setGone(on ? null : how));
  };
  const report = (reason: string) => {
    setGone("reported");
    reportAd(ad.id, reason).then(
      (ok) => ok || setGone(null),
      () => setGone(null),
    );
  };

  if (gone) {
    const [title, body] =
      gone === "ad"
        ? ["Ad hidden", "You won't see this ad again."]
        : gone === "advertiser"
          ? [`Ads from ${ad.advertiser} hidden`, `You won't see ads from ${ad.advertiser} again.`]
          : ["Thanks for reporting this ad", "Your feedback helps us improve ads. You won't see this ad again."];
    return (
      <div className="mb-4 flex items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-card">
        <HideIcon width={24} height={24} className="shrink-0 text-icon" />
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">{title}</div>
          <div className="text-[13px] text-muted">{body}</div>
        </div>
        {gone !== "reported" && (
          <button type="button" onClick={() => hide(gone, false)} className="h-9 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
            Undo
          </button>
        )}
      </div>
    );
  }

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
          <AdMenu onHide={() => hide("ad", true)} onReport={() => setDialog("report")} onWhy={() => setDialog("why")} />
          <button type="button" aria-label="Hide ad" onClick={() => hide("ad", true)} className={round}>
            <CloseIcon />
          </button>
        </div>
      </header>
      <PostText text={ad.text} className="px-4 pb-3" />
      {ad.image && (
        <button type="button" tabIndex={-1} aria-hidden="true" onClick={cta} className="relative block aspect-[1.91/1] w-full bg-wash">
          <Image src={ad.image} alt="" fill sizes="680px" className="object-cover" />
        </button>
      )}
      <div className="flex items-center gap-3 bg-wash px-4 py-3">
        <button type="button" tabIndex={-1} onClick={cta} className="min-w-0 flex-1 text-left">
          <div className="truncate text-[13px] text-muted uppercase">{ad.domain}</div>
          <div className="truncate text-[17px] leading-6 font-semibold">{ad.headline}</div>
        </button>
        <button type="button" onClick={cta} className="h-9 shrink-0 rounded-md bg-btn px-3 text-[15px] font-semibold hover:bg-press">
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
      {dialog === "why" && <WhyDialog ad={ad} onHideAll={() => hide("advertiser", true)} onClose={() => setDialog(null)} />}
      {dialog === "cta" && <AdExperience ad={ad} submitted={submitted} onSubmitted={setSubmitted} onClose={() => setDialog(null)} />}
      {dialog === "report" && <ReportDialog what="ad" who={ad.advertiser} reasons={AD_REASONS} onSubmit={report} onClose={() => setDialog(null)} />}
    </article>
  );
}
