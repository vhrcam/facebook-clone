"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMe } from "@/components/feed/me";
import { CloseIcon, ComposeIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import type { Person } from "@/lib/messages";
import { startChat } from "./actions";
import { ChatComposer } from "./ChatComposer";
import { ChatWindow } from "./ChatWindow";
import { PeopleResults, ToField, usePeople } from "./PickPeople";
import { draftForm, type Draft } from "./useConversation";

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

function NewMessage({ right, onClose, onStarted }: { right: number; onClose: () => void; onStarted: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Person[]>([]);
  const people = usePeople(q);
  const busy = useRef(false);

  const send = async (d: Draft) => {
    if (!picked.length || busy.current) return;
    busy.current = true;
    const started = await startChat(
      picked.map((p) => p.id),
      draftForm(d),
    ).catch(() => null);
    busy.current = false;
    if (started) onStarted(started.group ? started.threadId : picked[0].id);
  };

  return (
    <div role="dialog" aria-label="New message" className="fixed bottom-0 z-30 flex h-[455px] w-[328px] flex-col overflow-hidden rounded-t-lg bg-card shadow-menu" style={{ right }}>
      <div className="flex h-12 shrink-0 items-center justify-between pr-1.5 pl-4 shadow-[0_1px_2px_var(--shadow)]">
        <span className="text-[15px] font-semibold">New message</span>
        <button type="button" aria-label="Close chat" title="Close chat" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-purple hover:bg-hover">
          <CloseIcon width={18} height={18} />
        </button>
      </div>
      <ToField
        picked={picked}
        q={q}
        onQ={setQ}
        onRemove={(id) => setPicked((list) => list.filter((p) => p.id !== id))}
      />
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
        <PeopleResults
          people={people}
          picked={picked}
          onPick={(p) => {
            setPicked((list) => [...list, p]);
            setQ("");
          }}
        />
      </div>
      {picked.length > 0 && <ChatComposer onSend={send} onTyping={() => {}} compact />}
    </div>
  );
}

export function Dock() {
  const me = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const key = `chats:${me.id}`;
  const chats = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const width = useSyncExternalStore(onResize, () => window.innerWidth, () => 1280);
  const [composing, setComposing] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);
  const phone = width < 768;
  const hidden = phone || pathname.startsWith("/messages") || pathname.startsWith("/stories");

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
      const id = threadId ?? userId;
      if (!id) return;
      if (phone) router.push(`/messages/t/${id}`);
      else open(id, true);
    };
    const onNew = (e: Event) => {
      e.preventDefault();
      if (phone) router.push("/messages/new");
      else setComposing(true);
    };
    window.addEventListener("open-chat", onOpen);
    window.addEventListener("new-chat", onNew);
    return () => {
      window.removeEventListener("open-chat", onOpen);
      window.removeEventListener("new-chat", onNew);
    };
  }, [open, phone, router]);

  useLive<{ type: string; threadId: string; messageId: string; senderId: string }>("message", async (e) => {
    if (e.senderId === me.id || hidden || read(key).some((c) => c.id === e.threadId)) return;
    const res = await fetch(`/api/messages?message=${e.messageId}`).catch(() => null);
    const data: { group: boolean; request: boolean; muted: boolean } | null = res?.ok ? await res.json().catch(() => null) : null;
    const id = data?.group ? e.threadId : e.senderId;
    if (data && !data.request && !data.muted && !read(key).some((c) => c.id === id)) open(id, false);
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
          onStarted={(id) => {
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
