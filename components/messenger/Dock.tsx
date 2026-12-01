"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useMe } from "@/components/feed/me";
import { useLive } from "@/components/live/LiveProvider";
import { ChatWindow } from "./ChatWindow";

type Entry = { id: string; min: boolean };

const EMPTY: Entry[] = [];
const WIDTH = 328;
const GAP = 10;
const EDGE = 80;
const BUBBLES = 6;

const listeners = new Set<() => void>();
let cache: { key: string; list: Entry[] } | null = null;

function read(key: string) {
  if (cache?.key !== key) {
    let list: Entry[] = [];
    try {
      list = JSON.parse(localStorage.getItem(key) ?? "[]");
    } catch {}
    cache = { key, list: Array.isArray(list) ? list : [] };
  }
  return cache.list;
}

function write(key: string, list: Entry[]) {
  cache = { key, list };
  localStorage.setItem(key, JSON.stringify(list));
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const onResize = (fn: () => void) => {
  window.addEventListener("resize", fn);
  return () => window.removeEventListener("resize", fn);
};

export function Dock() {
  const me = useMe();
  const pathname = usePathname();
  const key = `chats:${me.id}`;
  const chats = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const width = useSyncExternalStore(onResize, () => window.innerWidth, () => 1280);
  const [focus, setFocus] = useState<string | null>(null);
  const hidden = pathname.startsWith("/messages") || pathname.startsWith("/stories");

  const update = (fn: (list: Entry[]) => Entry[]) => write(key, fn(read(key)));

  const open = useCallback(
    (id: string, user: boolean) => {
      if (id === me.id) return;
      write(key, [...read(key).filter((c) => c.id !== id), { id, min: false }].slice(-(BUBBLES + 3)));
      if (user) setFocus(id);
    },
    [key, me.id],
  );

  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<{ userId: string }>).detail.userId, true);
    window.addEventListener("open-chat", onOpen);
    return () => {
      window.removeEventListener("open-chat", onOpen);
    };
  }, [open]);

  useLive<{ type: string; senderId: string }>("message", (e) => {
    if (e.senderId !== me.id && !hidden && !read(key).some((c) => c.id === e.senderId)) open(e.senderId, false);
  });

  if (hidden) return null;

  const slots = Math.max(1, Math.floor((width - EDGE - 16) / (WIDTH + GAP)));
  const shown = chats.filter((c) => !c.min).slice(-Math.max(0, slots));
  const bubbles = chats.filter((c) => !shown.includes(c)).reverse();

  return (
    <>
      {chats.map((c) => {
        const k = shown.length - 1 - shown.indexOf(c);
        const j = bubbles.indexOf(c);
        if (j >= BUBBLES) return null;
        return (
          <ChatWindow
            key={c.id}
            userId={c.id}
            minimized={j >= 0}
            right={EDGE + k * (WIDTH + GAP)}
            bottom={76 + j * 60}
            focus={focus === c.id}
            onMinimize={() => update((list) => list.map((x) => (x.id === c.id ? { ...x, min: true } : x)))}
            onExpand={() => open(c.id, true)}
            onClose={() => update((list) => list.filter((x) => x.id !== c.id))}
          />
        );
      })}
    </>
  );
}
