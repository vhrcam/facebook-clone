"use client";

import { useSyncExternalStore } from "react";
import { useLive } from "@/components/live/LiveProvider";
import type { Post } from "@/lib/posts";

export type PostPatch = Partial<Post> & { deleted?: boolean; hidden?: boolean };

const patches = new Map<string, PostPatch[]>();
const listeners = new Set<() => void>();
const refreshing = new Map<string, boolean>();
const NONE: Post[] = [];
let created = NONE;

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

export function patchPost(id: string, patch: PostPatch) {
  const kept = (patches.get(id) ?? []).filter((p) => !patch.asOf || p.asOf! > patch.asOf);
  patches.set(id, [...kept, { asOf: Date.now(), ...patch }].sort((a, b) => a.asOf! - b.asOf!));
  listeners.forEach((fn) => fn());
}

export function announcePost(post: Post) {
  created = [post, ...created];
  listeners.forEach((fn) => fn());
}

export const useNewPosts = () => useSyncExternalStore(subscribe, () => created, () => NONE);

export async function refreshPost(id: string) {
  if (refreshing.has(id)) return void refreshing.set(id, true);
  refreshing.set(id, false);
  const res = await fetch(`/api/posts/${id}`).catch(() => null);
  const fresh = res?.ok ? await res.json().catch(() => null) : null;
  const again = refreshing.get(id);
  refreshing.delete(id);
  if (fresh) patchPost(id, { deleted: false, ...fresh });
  else if (res?.status === 404) patchPost(id, { deleted: true });
  if (again) refreshPost(id);
}

export function useLivePost(post: Post): Post & { deleted?: boolean; hidden?: boolean } {
  const list = useSyncExternalStore(subscribe, () => patches.get(post.id), () => undefined);
  const current = (list ?? []).reduce<Post & PostPatch>((p, patch) => (patch.asOf! >= post.asOf ? { ...p, ...patch } : p), post);
  useLive<{ type: string; postId: string }>("post", (e) => {
    if (e.postId === post.id || e.postId === current.shared?.id) refreshPost(post.id);
  });
  return current;
}
