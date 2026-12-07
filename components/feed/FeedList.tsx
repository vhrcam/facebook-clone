"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Ad } from "@/lib/ads";
import type { FeedSource } from "@/lib/feed";
import { AdCard } from "./AdCard";
import type { Post } from "@/lib/posts";
import { useMe } from "./me";
import { PostCard } from "./PostCard";
import { useNewPosts } from "./store";

const query = (source: FeedSource, cursor: string) => {
  const params = new URLSearchParams({ kind: source.kind, cursor });
  if (source.kind === "profile") {
    params.set("user", source.userId);
    if (source.year) params.set("year", String(source.year));
    if (source.by) params.set("by", source.by);
    if (source.privacy) params.set("privacy", source.privacy);
  }
  if (source.kind === "search") {
    params.set("q", source.q);
    if (source.media) params.set("media", source.media);
  }
  if (source.kind === "group") params.set("group", source.groupId);
  if (source.kind === "page") params.set("page", source.pageId);
  if (source.kind === "feeds") params.set("filter", source.filter);
  return `/api/feed?${params}`;
};

const fits = (source: FeedSource, p: Post) => {
  if (source.kind === "home") return true;
  if (source.kind === "profile")
    return (
      !p.group &&
      !p.page &&
      (p.author.id === source.userId || p.target?.id === source.userId) &&
      (!source.year || new Date(p.createdAt).getFullYear() === source.year) &&
      source.by !== "others" &&
      (!source.privacy || p.audience === source.privacy)
    );
  if (source.kind === "group") return p.group?.id === source.groupId;
  if (source.kind === "page") return p.page?.id === source.pageId;
  if (source.kind === "videos") return p.photos.some((x) => x.video);
  if (source.kind === "feeds")
    return source.filter === "all" || (source.filter === "friends" ? !p.group && !p.page : source.filter === "groups" ? !!p.group : source.filter === "pages" && !!p.page);
  return source.kind === "groups" && !!p.group;
};

export function PostSkeleton() {
  return (
    <div className="mb-4 rounded-lg bg-card p-4 shadow-card">
      <div className="flex animate-pulse items-center gap-2">
        <div className="h-10 w-10 rounded-full bg-btn" />
        <div className="flex-1 space-y-2">
          <div className="h-2.5 w-36 rounded-full bg-btn" />
          <div className="h-2.5 w-20 rounded-full bg-btn" />
        </div>
      </div>
      <div className="mt-4 h-40 animate-pulse rounded-md bg-btn" />
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <>
      <PostSkeleton />
      <PostSkeleton />
    </>
  );
}

export function FeedList({
  source,
  initial,
  next: first,
  extra,
  ads = [],
}: {
  source: FeedSource;
  initial: Post[];
  next: string | null;
  extra?: ReactNode;
  ads?: Ad[];
}) {
  const [posts, setPosts] = useState(initial);
  const [next, setNext] = useState(first);
  const me = useMe();
  const created = useNewPosts().filter((p) => p.author.id === me.id && !posts.some((q) => q.id === p.id) && fits(source, p));
  const shown = [...created, ...posts];
  const loading = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!next || loading.current) return;
    loading.current = true;
    const res = await fetch(query(source, next)).catch(() => null);
    const data = res?.ok ? ((await res.json()) as { posts: Post[]; next: string | null }) : null;
    if (data) {
      setPosts((list) => [...list, ...data.posts.filter((p) => !list.some((q) => q.id === p.id))]);
      setNext(data.next);
    }
    loading.current = false;
  }, [next, source]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && load(), { rootMargin: "1500px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  const cards = shown.flatMap((post, i) => {
    const card = <PostCard key={post.id} post={post} hideable={source.kind === "home" || source.kind === "groups" || source.kind === "feeds"} inGroup={source.kind === "group"} />;
    const ad = ads.length && i % 6 === 3 ? ads[Math.floor(i / 6) % ads.length] : null;
    return ad ? [card, <AdCard key={`ad-${i}`} ad={ad} />] : [card];
  });
  if (extra)
    cards.splice(
      3,
      0,
      <div key="extra" className="mb-4 empty:hidden">
        {extra}
      </div>,
    );

  return (
    <div>
      {cards}
      {next && (
        <div ref={sentinel}>
          <PostSkeleton />
          <PostSkeleton />
        </div>
      )}
      {!next && !shown.length && <div className="rounded-lg bg-card p-4 text-center text-[17px] font-bold text-muted shadow-card">No posts available</div>}
    </div>
  );
}
