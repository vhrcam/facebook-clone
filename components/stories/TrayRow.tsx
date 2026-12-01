"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar, Silhouette } from "@/components/Avatar";
import { backgroundOf } from "@/components/feed/backgrounds";
import { ChevronLeft, ChevronRight, PlusIcon } from "@/components/icons";
import type { Story, StoryAuthor } from "@/lib/stories";

const card = "group relative h-[230px] w-[calc((100%-32px)/5)] min-w-[108px] shrink-0 snap-start overflow-hidden rounded-lg bg-card shadow-card";

export function StoryFace({ story, className }: { story: Story; className?: string }) {
  if (story.photo) return <Image src={story.photo.url} alt="" fill sizes="140px" className={`object-cover ${className ?? ""}`} />;
  const bg = backgroundOf(story.background) ?? backgroundOf("ocean")!;
  return (
    <span className={`absolute inset-0 flex items-center justify-center p-3 text-center text-[13px] font-bold leading-4 ${className ?? ""}`} style={{ background: bg.bg, color: bg.color }}>
      <span className="line-clamp-5 break-words">{story.text}</span>
    </span>
  );
}

export const firstStory = (a: StoryAuthor) => a.stories.find((s) => !s.seen) ?? a.stories[0];

export function TrayRow({ me, authors }: { me: { id: string; name: string; avatar: string | null }; authors: StoryAuthor[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = () => {
    const el = row.current;
    if (el) setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scroll = (dir: number) => row.current?.scrollBy({ left: dir * (row.current.clientWidth - 60), behavior: "smooth" });
  const arrow = "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-card text-icon shadow-[0_2px_8px_var(--shadow-strong)] hover:bg-[color-mix(in_srgb,var(--card),var(--text)_6%)]";

  return (
    <div className="relative mb-4">
      <div ref={row} onScroll={measure} className="no-scrollbar flex snap-x gap-2 overflow-x-auto">
        <Link href="/stories/create" className={card}>
          <span className="absolute inset-x-0 top-0 h-[75%] overflow-hidden">
            {me.avatar ? (
              <Image src={me.avatar} alt="" fill sizes="140px" className="object-cover transition-transform duration-200 group-hover:scale-[1.02]" />
            ) : (
              <Silhouette className="h-full w-full" />
            )}
            <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
          </span>
          <span className="absolute inset-x-0 bottom-0 flex h-[25%] flex-col items-center justify-end pb-3 text-[13px] font-semibold">
            <span className="absolute -top-5 grid h-10 w-10 place-items-center rounded-full border-4 border-card bg-blue text-white">
              <PlusIcon width={20} height={20} />
            </span>
            Create story
          </span>
        </Link>
        {authors.map((a) => {
          const first = firstStory(a);
          return (
            <Link key={a.user.id} href={`/stories/${a.user.id}/${first.id}`} className={card}>
              <StoryFace story={first} className="transition-transform duration-200 group-hover:scale-[1.02]" />
              <span className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60 transition-colors group-hover:bg-black/10" />
              <span className="absolute top-3 left-3">
                <Avatar user={a.user} size={36} className={a.unseen ? "ring-[3px] ring-blue" : "ring-[3px] ring-white/60"} />
              </span>
              <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-[13px] font-semibold leading-4 text-white">{a.user.id === me.id ? "Your story" : a.user.name}</span>
            </Link>
          );
        })}
      </div>
      {!edges.start && (
        <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className={`${arrow} left-2`}>
          <ChevronLeft />
        </button>
      )}
      {!edges.end && (
        <button type="button" aria-label="Next" onClick={() => scroll(1)} className={`${arrow} right-2`}>
          <ChevronRight />
        </button>
      )}
    </div>
  );
}
