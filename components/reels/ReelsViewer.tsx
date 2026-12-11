"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { reactToPost } from "@/components/feed/actions";
import { CommentGate, Discussion } from "@/components/feed/Comments";
import { CommentIcon, LikeIcon, LikeSolid, ShareIcon } from "@/components/feed/icons";
import { compact, PostText } from "@/components/feed/PostCard";
import { ReactionButton } from "@/components/feed/ReactionPicker";
import { reactionIcon, reactionOf, type ReactionSummary, type ReactionType } from "@/components/feed/reactions";
import { ShareButton } from "@/components/feed/Share";
import { patchPost, useLivePost } from "@/components/feed/store";
import { ChevronDown, CloseIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { PauseIcon, PlayIcon, SoundOffIcon, SoundOnIcon } from "@/components/stories/icons";
import { BRAND } from "@/lib/brand";
import type { Comment } from "@/lib/comments";
import type { Post } from "@/lib/posts";

const round = "grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20";
const small = "grid h-10 w-10 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60";

function guess(s: ReactionSummary, type: ReactionType | null): ReactionSummary {
  const total = s.total + (type && !s.mine ? 1 : !type && s.mine ? -1 : 0);
  const top = !total ? [] : type && !s.top.includes(type) && s.top.length < 3 ? [...s.top, type] : s.top;
  return { total, top, mine: type };
}

function Comments({ reel, onClose }: { reel: Post; onClose: () => void }) {
  const [data, setData] = useState<{ comments: Comment[]; more: boolean } | null>(null);
  useEffect(() => {
    fetch(`/api/posts/${reel.id}?comments=10`)
      .then((r) => (r.ok ? r.json() : { comments: [], more: false }))
      .then(setData, () => setData({ comments: [], more: false }));
  }, [reel.id]);
  return (
    <aside aria-label="Comments" className="flex h-full w-[380px] shrink-0 flex-col bg-card max-md:fixed max-md:inset-0 max-md:z-40 max-md:w-full">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
        <span className="text-[17px] font-semibold">Comments</span>
        <button type="button" aria-label="Close comments" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-btn text-icon hover:bg-press">
          <CloseIcon />
        </button>
      </div>
      {data ? (
        <CommentGate post={reel}>
          <Discussion postId={reel.id} postAuthorId={reel.author.id} initial={data.comments} more={data.more} pinned>
            {!data.comments.length && <p className="px-4 py-6 text-center text-[15px] text-muted">No comments yet</p>}
          </Discussion>
        </CommentGate>
      ) : (
        <div className="grid flex-1 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-btn border-t-blue" />
        </div>
      )}
    </aside>
  );
}

export function ReelsViewer({ reels, startId, actions }: { reels: Post[]; startId?: string; actions: ReactNode }) {
  const [index, setIndex] = useState(() => Math.max(0, reels.findIndex((r) => r.id === startId)));
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [talk, setTalk] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const wheel = useRef(0);
  const touch = useRef<number | null>(null);
  const reel = useLivePost(reels[index] ?? reels[0]);
  const clip = reel?.photos.find((p) => p.video);
  const go = (step: number) => {
    setIndex((i) => Math.min(reels.length - 1, Math.max(0, i + step)));
    setProgress(0);
  };

  useEffect(() => {
    if (reels[index]) history.replaceState(null, "", `/reel/${reels[index].id}`);
  }, [index, reels]);

  useEffect(() => {
    if (video.current) video.current.muted = muted;
  }, [muted, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("textarea, input")) return;
      if (e.key === "ArrowDown") go(1);
      if (e.key === "ArrowUp") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!reel || !clip)
    return (
      <div className="grid h-screen place-items-center bg-black text-[17px] font-semibold text-white">
        No reels to show right now
      </div>
    );

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };
  const react = async (type: ReactionType | null) => {
    patchPost(reel.id, { reactions: guess(reel.reactions, type) });
    const fresh = await reactToPost(reel.id, type).catch(() => null);
    if (fresh) patchPost(reel.id, { reactions: fresh });
  };
  const mine = reel.reactions.mine;

  return (
    <div className="flex h-screen overflow-hidden bg-black">
      <main
        className="relative flex min-w-0 flex-1 items-center justify-center"
        onWheel={(e) => {
          if (Math.abs(e.deltaY) < 30 || Date.now() - wheel.current < 700) return;
          wheel.current = Date.now();
          go(e.deltaY > 0 ? 1 : -1);
        }}
        onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (start === null) return;
          const dy = e.changedTouches[0].clientY - start;
          if (Math.abs(dy) > 60) go(dy < 0 ? 1 : -1);
        }}
      >
        <div className="absolute top-2 left-4 z-30 flex items-center gap-2">
          <Link href="/" aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30">
            <CloseIcon />
          </Link>
          <Link href="/" aria-label={BRAND}>
            <FLogo size={40} />
          </Link>
        </div>
        {!talk && <div className="absolute top-2 right-4 z-30">{actions}</div>}
        <div className="relative flex h-[calc(100dvh-64px)] w-full items-end gap-4 px-2 max-md:mt-14 md:h-[calc(100vh-32px)] md:w-auto md:px-0">
          <div className="relative h-full overflow-hidden rounded-xl bg-neutral-900 max-md:w-full md:aspect-[9/16]">
            <video
              key={reel.id}
              ref={video}
              src={clip.url}
              poster={clip.video?.poster ?? undefined}
              autoPlay
              muted
              loop
              playsInline
              onClick={toggle}
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
              onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
              className="h-full w-full cursor-pointer object-cover"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={toggle} className={small}>
                {paused ? <PlayIcon width={20} height={20} /> : <PauseIcon width={20} height={20} />}
              </button>
              <button type="button" aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted(!muted)} className={small}>
                {muted ? <SoundOffIcon width={20} height={20} /> : <SoundOnIcon width={20} height={20} />}
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 pt-16 pb-4 text-white max-md:pr-20">
              <Link href={`/${reel.author.username}`} className="flex items-center gap-2">
                <Avatar user={reel.author} size={32} />
                <span className="text-[15px] font-semibold hover:underline">{reel.author.name}</span>
              </Link>
              {reel.text && <PostText text={reel.text} className="mt-2 text-white" />}
              <div className="mt-2 truncate text-[13px] text-white/80">♪ {reel.author.name} · Original audio</div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
              <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
          <div className="flex flex-col items-center gap-4 pb-2 text-[13px] font-semibold text-white max-md:absolute max-md:right-4 max-md:bottom-6 max-md:z-10">
            <div className="flex flex-col items-center gap-1">
              <ReactionButton mine={mine} onReact={react} className={round} label={mine ? reactionOf(mine).label : "Like"} pickerClass="right-0">
                {mine === "like" ? (
                  <LikeSolid className="text-blue" />
                ) : mine ? (
                  <Image src={reactionIcon(mine)} alt="" width={24} height={24} />
                ) : (
                  <LikeIcon />
                )}
              </ReactionButton>
              {compact(reel.reactions.total)}
            </div>
            <div className="flex flex-col items-center gap-1">
              <button type="button" aria-label="Comment" aria-pressed={talk} onClick={() => setTalk(!talk)} className={round}>
                <CommentIcon />
              </button>
              {compact(reel.comments)}
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShareButton post={reel} className={round}>
                <ShareIcon />
              </ShareButton>
              {compact(reel.shares)}
            </div>
          </div>
        </div>
        <div className="absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          <button type="button" aria-label="Previous reel" disabled={index === 0} onClick={() => go(-1)} className={`${round} disabled:opacity-30`}>
            <ChevronDown className="rotate-180" />
          </button>
          <button type="button" aria-label="Next reel" disabled={index >= reels.length - 1} onClick={() => go(1)} className={`${round} disabled:opacity-30`}>
            <ChevronDown />
          </button>
        </div>
      </main>
      {talk && <Comments key={reel.id} reel={reel} onClose={() => setTalk(false)} />}
    </div>
  );
}
