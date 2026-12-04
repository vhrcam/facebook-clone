"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, CloseIcon } from "@/components/icons";
import { FLogo } from "@/components/Logo";
import { ExpandIcon } from "@/components/messenger/icons";
import type { Comment } from "@/lib/comments";
import type { Post } from "@/lib/posts";
import { CommentGate, Discussion } from "./Comments";
import { ZoomInIcon, ZoomOutIcon } from "./icons";
import { Counts, PostHeader, PostText } from "./PostCard";
import { useLivePost } from "./store";

const tool = "grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/15 disabled:opacity-40";
const arrow = "absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30";

export function PhotoViewer({ post: initial, start, comments, more, actions }: { post: Post; start: string; comments: Comment[]; more: boolean; actions: ReactNode }) {
  const router = useRouter();
  const post = useLivePost(initial);
  const photos = post.photos;
  const [index, setIndex] = useState(() => Math.max(0, initial.photos.findIndex((p) => p.id === start)));
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [wide, setWide] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const photo = photos[Math.min(index, photos.length - 1)];

  const close = useCallback(() => {
    const loaded = performance.getEntriesByType("navigation")[0]?.name;
    if (loaded && new URL(loaded).pathname.startsWith("/photo/")) router.push("/");
    else router.back();
  }, [router]);

  const scale = (next: number) => {
    setZoom(Math.min(3, Math.max(1, next)));
    if (next <= 1) setPan({ x: 0, y: 0 });
  };

  const go = useCallback(
    (dir: 1 | -1) => {
      if (photos.length < 2) return;
      const next = (Math.min(index, photos.length - 1) + dir + photos.length) % photos.length;
      setIndex(next);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      window.history.replaceState(null, "", `/photo/${photos[next].id}`);
    },
    [index, photos],
  );

  useEffect(() => {
    if (post.deleted || !photo) close();
  }, [post.deleted, photo, close]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea") || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, close]);

  if (!photo) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-black max-md:flex-col">
      <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
        <div className="absolute top-2 left-4 z-10 flex items-center gap-2">
          <button type="button" aria-label="Close" onClick={close} className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30">
            <CloseIcon />
          </button>
          <Link href="/" aria-label="Facebook">
            <FLogo size={40} />
          </Link>
        </div>
        <div className="absolute top-2 right-4 z-10 flex">
          <button type="button" className={tool} aria-label="Zoom in" title="Zoom in" disabled={zoom >= 3} onClick={() => scale(zoom + 0.5)}>
            <ZoomInIcon width={24} height={24} />
          </button>
          <button type="button" className={tool} aria-label="Zoom out" title="Zoom out" disabled={zoom <= 1} onClick={() => scale(zoom - 0.5)}>
            <ZoomOutIcon width={24} height={24} />
          </button>
          <button type="button" className={tool} aria-label={wide ? "Exit full screen" : "Enter full screen"} title={wide ? "Exit full screen" : "Enter full screen"} onClick={() => setWide(!wide)}>
            <ExpandIcon />
          </button>
        </div>
        <div
          className={`relative h-full w-full ${zoom > 1 ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
          onPointerMove={(e) => zoom > 1 && e.buttons === 1 && setPan((p) => ({ x: p.x + e.movementX, y: p.y + e.movementY }))}
        >
          {photo.video ? (
            <video key={photo.id} src={photo.url} poster={photo.video.poster ?? undefined} controls autoPlay playsInline className="h-full w-full object-contain" />
          ) : (
            <Image
              key={photo.id}
              src={photo.url}
              alt={post.text ?? `Photo by ${post.author.name}`}
              fill
              priority
              draggable={false}
              sizes="(max-width: 768px) 100vw, 75vw"
              className="object-contain"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            />
          )}
        </div>
        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className={`${arrow} left-4`}>
              <ChevronLeft />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(1)} className={`${arrow} right-4`}>
              <ChevronRight />
            </button>
          </>
        )}
      </div>
      {!wide && (
        <aside className="flex h-full w-[360px] shrink-0 flex-col bg-card max-md:h-1/2 max-md:w-full">
          <div className="flex h-14 shrink-0 items-center justify-end border-b border-line px-4">{actions}</div>
          <div ref={root} className="contents">
            <CommentGate post={post}>
              <Discussion postId={post.id} postAuthorId={post.author.id} initial={comments} more={more} pinned>
                <PostHeader post={post} />
                {post.text && <PostText text={post.text} className="px-4 pb-3" />}
                <Counts post={post} onComment={() => root.current?.querySelector<HTMLTextAreaElement>('textarea[aria-label="Write a comment..."]')?.focus()} />
              </Discussion>
            </CommentGate>
          </div>
        </aside>
      )}
    </div>
  );
}
