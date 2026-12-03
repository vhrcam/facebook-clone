import "server-only";

export type LiveEvent =
  | { type: "notification" }
  | { type: "friends" }
  | { type: "post"; postId: string }
  | { type: "presence"; userId: string; online: boolean }
  | { type: "message"; threadId: string; messageId: string; senderId: string }
  | { type: "typing"; threadId: string; userId: string; typing: boolean }
  | { type: "seen"; threadId: string; userId: string; at: number };

type Listener = (event: LiveEvent) => void;

const g = globalThis as unknown as { __live?: Map<string, Set<Listener>> };
const listeners = (g.__live ??= new Map());

export function subscribe(userId: string, fn: Listener) {
  let set = listeners.get(userId);
  if (!set) listeners.set(userId, (set = new Set()));
  set.add(fn);
  return () => {
    set.delete(fn);
    if (!set.size) listeners.delete(userId);
  };
}

export function publish(userIds: string | string[], event: LiveEvent) {
  for (const id of Array.isArray(userIds) ? userIds : [userIds]) {
    for (const fn of listeners.get(id) ?? []) fn(event);
  }
}

export const isOnline = (userId: string) => listeners.has(userId);

export const onlineIds = (ids: string[]) => new Set(ids.filter(isOnline));
