"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FeedSource } from "@/lib/feed";
import type { Post } from "@/lib/posts";
import { PostCard } from "./PostCard";

const query = (source: FeedSource, cursor: string) => {
  const params = new URLSearchParams({ kind: source.kind, cursor });
  if (source.kind === "profile") params.set("user", source.userId);
  if (source.kind === "search") params.set("q", source.q);
  return `/api/feed?${params}`;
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

export function FeedList({ source, initial, next: first }: { source: FeedSource; initial: Post[]; next: string | null }) {
  const [posts, setPosts] = useState(initial);
  const [next, setNext] = useState(first);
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
    const onPost = (e: Event) => {
      const post = (e as CustomEvent<Post>).detail;
      const mine = source.kind === "home" || (source.kind === "profile" && (post.author.id === source.userId || post.target?.id === source.userId));
      if (mine) setPosts((list) => [post, ...list.filter((p) => p.id !== post.id)]);
    };
    const onEdit = (e: Event) => {
      const post = (e as CustomEvent<Post>).detail;
      setPosts((list) => list.map((p) => (p.id === post.id ? post : p)));
    };
    window.addEventListener("fb:post", onPost);
    window.addEventListener("fb:post-edited", onEdit);
    return () => {
      window.removeEventListener("fb:post", onPost);
      window.removeEventListener("fb:post-edited", onEdit);
    };
  }, [source]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && load(), { rootMargin: "1500px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  return (
    <div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {next && (
        <div ref={sentinel}>
          <PostSkeleton />
          <PostSkeleton />
        </div>
      )}
      {!next && !posts.length && <div className="rounded-lg bg-card p-4 text-center text-[17px] font-bold text-muted shadow-card">No posts available</div>}
    </div>
  );
}
