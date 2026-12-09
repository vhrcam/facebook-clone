import "server-only";

export type LiveEvent =
  | { type: "notification" }
  | { type: "signed_out" }
  | { type: "friends" }
  | { type: "post"; postId: string }
  | { type: "presence"; userId: string; online: boolean }
  | { type: "message"; threadId: string; messageId: string; senderId: string }
  | { type: "typing"; threadId: string; userId: string; typing: boolean }
  | { type: "seen"; threadId: string; userId: string; at: number }
  | {
      type: "call";
      event: "ring" | "answer" | "declined" | "ended" | "taken";
      callId: string;
      from?: { id: string; name: string; username: string; avatar: string | null };
      video?: boolean;
      sdp?: string;
    }
  | {
      type: "broadcast";
      event: "join" | "answer" | "leave" | "count" | "ended";
      liveId: string;
      peerId?: string;
      viewerId?: string;
      sdp?: string;
      viewers?: number;
    };

type Listener = (event: LiveEvent) => void;

const g = globalThis as unknown as { __live?: Map<string, Set<Listener>>; __liveSessions?: Map<string, Set<() => void>> };
const listeners = (g.__live ??= new Map());
const sessions = (g.__liveSessions ??= new Map());

export function subscribe(userId: string, fn: Listener) {
  let set = listeners.get(userId);
  if (!set) listeners.set(userId, (set = new Set()));
  set.add(fn);
  return () => {
    set.delete(fn);
    if (!set.size) listeners.delete(userId);
  };
}

export function onSessionEnd(sessionId: string, fn: () => void) {
  let set = sessions.get(sessionId);
  if (!set) sessions.set(sessionId, (set = new Set()));
  set.add(fn);
  return () => {
    set.delete(fn);
    if (!set.size) sessions.delete(sessionId);
  };
}

export function closeSessions(sessionIds: string[]) {
  for (const id of sessionIds) for (const fn of [...(sessions.get(id) ?? [])]) fn();
}

export function publish(userIds: string | string[], event: LiveEvent) {
  for (const id of Array.isArray(userIds) ? userIds : [userIds]) {
    for (const fn of listeners.get(id) ?? []) fn(event);
  }
}

export const isOnline = (userId: string) => listeners.has(userId);

export const onlineIds = (ids: string[]) => new Set(ids.filter(isOnline));
