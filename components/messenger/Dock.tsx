"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/Avatar";
import { useMe } from "@/components/feed/me";
import { CloseIcon, ComposeIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import type { Person } from "@/lib/messages";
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

function NewMessage({ right, onClose, onPick }: { right: number; onClose: () => void; onPick: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => {
    if (!q.trim()) return;
    const timer = setTimeout(() => {
      fetch(`/api/messages?people=${encodeURIComponent(q.trim())}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((list) => list && setPeople(list), () => {});
    }, 150);
    return () => clearTimeout(timer);
  }, [q]);

  return (
    <div role="dialog" aria-label="New message" className="fixed bottom-0 z-30 flex h-[455px] w-[328px] flex-col overflow-hidden rounded-t-lg bg-card shadow-menu" style={{ right }}>
      <div className="flex h-12 shrink-0 items-center justify-between pr-1.5 pl-4 shadow-[0_1px_2px_var(--shadow)]">
        <span className="text-[15px] font-semibold">New message</span>
        <button type="button" aria-label="Close chat" title="Close chat" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-purple hover:bg-hover">
          <CloseIcon width={18} height={18} />
        </button>
      </div>
      <label className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-3 text-[15px]">
        To:
        <input
          autoFocus
          value={q}
          aria-label="To"
          onChange={(e) => {
            setQ(e.target.value);
            if (!e.target.value.trim()) setPeople([]);
          }}
          className="min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
        {people.map((p) => (
          <button key={p.id} type="button" onClick={() => onPick(p.id)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
            <Avatar user={p} size={36} online={p.online} />
            <span className="truncate text-[15px] font-medium">{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Dock() {
  const me = useMe();
  const pathname = usePathname();
  const key = `chats:${me.id}`;
  const chats = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const width = useSyncExternalStore(onResize, () => window.innerWidth, () => 1280);
  const [composing, setComposing] = useState(false);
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
    const onOpen = (e: Event) => {
      e.preventDefault();
      const { userId, threadId } = (e as CustomEvent<{ userId?: string; threadId?: string }>).detail;
      if (threadId ?? userId) open((threadId ?? userId)!, true);
    };
    const onNew = (e: Event) => {
      e.preventDefault();
      setComposing(true);
    };
    window.addEventListener("open-chat", onOpen);
    window.addEventListener("new-chat", onNew);
    return () => {
      window.removeEventListener("open-chat", onOpen);
      window.removeEventListener("new-chat", onNew);
    };
  }, [open]);

  useLive<{ type: string; threadId: string; messageId: string; senderId: string }>("message", async (e) => {
    if (e.senderId === me.id || hidden || read(key).some((c) => c.id === e.threadId)) return;
    const res = await fetch(`/api/messages?message=${e.messageId}`).catch(() => null);
    const data: { group: boolean } | null = res?.ok ? await res.json().catch(() => null) : null;
    const id = data?.group ? e.threadId : e.senderId;
    if (data && !read(key).some((c) => c.id === id)) open(id, false);
  });

  if (hidden) return null;

  const slots = Math.max(1, Math.floor((width - EDGE - 16) / (WIDTH + GAP))) - (composing ? 1 : 0);
  const shown = chats.filter((c) => !c.min).slice(-Math.max(0, slots));
  const bubbles = chats.filter((c) => !shown.includes(c)).reverse();

  return (
    <>
      {chats.map((c) => {
        const k = shown.length - 1 - shown.indexOf(c) + (composing ? 1 : 0);
        const j = bubbles.indexOf(c);
        if (j >= BUBBLES) return null;
        return (
          <ChatWindow
            key={c.id}
            chatId={c.id}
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
      {composing && (
        <NewMessage
          right={EDGE}
          onClose={() => setComposing(false)}
          onPick={(id) => {
            setComposing(false);
            open(id, true);
          }}
        />
      )}
      <button
        type="button"
        aria-label="New message"
        title="New message"
        onClick={() => setComposing(true)}
        className="fixed right-4 bottom-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-card text-text shadow-[0_2px_12px_var(--shadow-strong)] hover:bg-[color-mix(in_srgb,var(--card),var(--text)_6%)]"
      >
        <ComposeIcon width={20} height={20} />
      </button>
    </>
  );
}
