"use client";

import { useSyncExternalStore } from "react";
import type { Post } from "@/lib/posts";

export type PostPatch = Partial<Post> & { deleted?: boolean; hidden?: boolean; commentsDelta?: number; sharesDelta?: number };

const patches = new Map<string, PostPatch>();
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

export function patchPost(id: string, patch: PostPatch) {
  patches.set(id, { ...patches.get(id), ...patch });
  listeners.forEach((fn) => fn());
}

export function bumpPost(id: string, key: "commentsDelta" | "sharesDelta", by: number) {
  patchPost(id, { [key]: (patches.get(id)?.[key] ?? 0) + by });
}

export function useLivePost(post: Post): Post & { deleted?: boolean; hidden?: boolean } {
  const patch = useSyncExternalStore(subscribe, () => patches.get(post.id), () => undefined);
  if (!patch) return post;
  return { ...post, ...patch, comments: post.comments + (patch.commentsDelta ?? 0), shares: post.shares + (patch.sharesDelta ?? 0) };
}
