"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { backgroundOf } from "@/components/feed/backgrounds";
import { ChevronLeft, ChevronRight, CloseIcon } from "@/components/icons";
import type { Story } from "@/lib/stories";
import { EyeIcon } from "./icons";
import { StoryFrame } from "./StoryFrame";
import { StoryContent } from "./StoryViewer";

const day = (at: number) => new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function Thumb({ story }: { story: Story }) {
  if (story.photo) return <Image src={story.photo.url} alt="" fill sizes="200px" className="object-cover" />;
  const bg = backgroundOf(story.background) ?? backgroundOf("ocean")!;
  return (
    <span className="absolute inset-0 flex items-center justify-center p-3 text-center text-[13px] leading-4 font-bold break-words" style={{ background: bg.bg, color: bg.color }}>
      {story.text}
    </span>
  );
}

function Lightbox({ stories, index, onMove, onClose }: { stories: Story[]; index: number; onMove: (i: number) => void; onClose: () => void }) {
  const story = stories[index];
  const arrow = "hidden h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e4e6eb] text-[#050505] hover:bg-[#d8dadf] disabled:invisible md:grid";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && index < stories.length - 1) onMove(index + 1);
      else if (e.key === "ArrowLeft" && index > 0) onMove(index - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, stories.length, onMove, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Archived story" className="fixed inset-0 z-50 flex items-center justify-center gap-6 bg-black/90 px-4">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
        <CloseIcon />
      </button>
      <button type="button" aria-label="Previous card" disabled={index === 0} onClick={() => onMove(index - 1)} className={arrow}>
        <ChevronLeft />
      </button>
      <div className="relative h-[calc(100dvh-136px)] w-full overflow-hidden rounded-xl bg-[#242526] md:aspect-[9/16] md:h-[min(calc(100vh-120px),900px)] md:w-auto">
        <StoryContent story={story} />
        <button type="button" aria-label="Previous card" onClick={() => index > 0 && onMove(index - 1)} className="absolute inset-y-0 left-0 w-1/3 md:hidden" />
        <button type="button" aria-label="Next card" onClick={() => index < stories.length - 1 && onMove(index + 1)} className="absolute inset-y-0 right-0 w-2/3 md:hidden" />
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent px-4 pt-4 pb-10 text-[15px] font-semibold text-white" suppressHydrationWarning>
          {day(story.createdAt)}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/50 to-transparent px-4 pt-10 pb-4 text-[15px] font-semibold text-white">
          <EyeIcon width={18} height={18} />
          {story.views ? `${story.views} ${story.views === 1 ? "viewer" : "viewers"}` : "No viewers"}
        </div>
      </div>
      <button type="button" aria-label="Next card" disabled={index === stories.length - 1} onClick={() => onMove(index + 1)} className={arrow}>
        <ChevronRight />
      </button>
    </div>
  );
}

export function StoryArchive({ stories, actions }: { stories: Story[]; actions: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const panel = (
    <div className="px-4 pb-4">
      <h1 className="text-[24px] font-bold">Story archive</h1>
      <p className="mt-2 text-[15px] text-muted">Your stories are saved here after they disappear from your story, so you can look back at them. Only you can see your archive.</p>
      <Link href="/stories/create" className="mt-4 flex h-9 items-center justify-center rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:bg-blue-wash">
        Create a story
      </Link>
    </div>
  );

  return (
    <StoryFrame panel={panel} actions={actions}>
      <div className="thin-scrollbar h-full overflow-y-auto px-6 pt-16 pb-8">
        <div className="-mx-4 mb-4 md:hidden">{panel}</div>
        {stories.length ? (
          <div className="mx-auto grid max-w-[960px] grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
            {stories.map((s, i) => (
              <button key={s.id} type="button" onClick={() => setOpen(i)} className="relative aspect-[9/16] overflow-hidden rounded-lg bg-card shadow-card hover:brightness-95">
                <Thumb story={s} />
                <span className="absolute top-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[12px] font-semibold text-white" suppressHydrationWarning>
                  {day(s.createdAt)}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center pb-16 text-center">
            <div className="text-[20px] font-bold text-muted">No stories in your archive</div>
            <p className="mt-1 max-w-[360px] text-[15px] text-muted">Stories you share will show up here after they expire.</p>
          </div>
        )}
      </div>
      {open !== null && stories[open] && <Lightbox stories={stories} index={open} onMove={setOpen} onClose={() => setOpen(null)} />}
    </StoryFrame>
  );
}
