"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLive } from "@/components/live/LiveProvider";
import type { Gif } from "@/components/feed/gif";
import type { Conversation, Message } from "@/lib/messages";
import { markRead, sendMessage } from "./actions";
import { isEvent } from "./format";

export type Msg = Message & { status?: "sending" | "failed" };
export type Draft = { text?: string; like?: boolean; file?: File; sticker?: string; gif?: Gif; audio?: { file: File; duration: number } };

type MessageEvent = { type: string; threadId: string; messageId: string; senderId: string };
type TypingEvent = { type: string; threadId: string; userId: string; typing: boolean };
type SeenEvent = { type: string; threadId: string; userId: string; at: number };
type PresenceEvent = { type: string; userId: string; online: boolean };

const getJSON = (url: string) =>
  fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

const onVisibility = (fn: () => void) => {
  document.addEventListener("visibilitychange", fn);
  return () => document.removeEventListener("visibilitychange", fn);
};

export const usePageVisible = () =>
  useSyncExternalStore(
    onVisibility,
    () => document.visibilityState === "visible",
    () => false,
  );

const measure = (file: File) =>
  new Promise<{ url: string; width: number; height: number }>((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ url, width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => resolve({ url, width: 1, height: 1 });
    img.src = url;
  });

export function draftForm(d: Draft) {
  const form = new FormData();
  if (d.file) form.set("photo", d.file);
  else if (d.audio) form.set("audio", d.audio.file);
  else if (d.sticker) form.set("sticker", d.sticker);
  else if (d.gif) form.set("gif", JSON.stringify(d.gif));
  else if (d.like) form.set("like", "1");
  else form.set("text", d.text ?? "");
  return form;
}

function upsert(list: Msg[], m: Message) {
  if (list.some((x) => x.id === m.id)) return list;
  const i = list.findIndex((x) => x.status === "sending" && x.senderId === m.senderId && x.kind === m.kind && (x.kind === "photo" || x.text === m.text));
  return i < 0 ? [...list, m] : list.map((x, j) => (j === i ? m : x));
}

export function useConversation(chatId: string, meId: string, initial: Conversation | null, active: boolean) {
  const [convo, setConvo] = useState(initial);
  const [messages, setMessages] = useState<Msg[]>(initial?.messages ?? []);
  const [typing, setTyping] = useState<string[]>([]);
  const typingTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const lastPing = useRef(0);
  const seq = useRef(0);
  const loadingOlder = useRef(false);
  const loaded = useRef(false);
  const threadId = convo?.threadId ?? null;
  const unread = convo ? messages.filter((m) => m.senderId !== meId && !m.status && m.createdAt > convo.readAt).length : 0;

  useEffect(() => {
    if (initial && !loaded.current) {
      loaded.current = true;
      return;
    }
    let live = true;
    getJSON(`/api/messages?with=${chatId}`).then((c: Conversation | null) => {
      if (!live || !c) return;
      setConvo(c);
      setMessages(c.messages);
    });
    return () => {
      live = false;
    };
  }, [initial, chatId]);

  useEffect(() => {
    if (!active || !unread || !threadId) return;
    markRead(threadId).then(() => setConvo((c) => c && { ...c, readAt: Date.now() }), () => {});
  }, [active, unread, threadId]);

  useEffect(() => {
    const timers = typingTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const setTyper = (userId: string, on: boolean) => {
    clearTimeout(typingTimers.current.get(userId));
    if (on) typingTimers.current.set(userId, setTimeout(() => setTyper(userId, false), 8000));
    setTyping((list) => (on ? (list.includes(userId) ? list : [...list, userId]) : list.filter((id) => id !== userId)));
  };

  useLive<MessageEvent>("message", async (e) => {
    const ours = e.threadId === threadId || (!threadId && (e.senderId === chatId || e.senderId === meId));
    if (!ours) return;
    const data: { message: Message; otherId: string | null; group: boolean } | null = await getJSON(`/api/messages?message=${e.messageId}`);
    if (!data || (threadId ? data.message.threadId !== threadId : data.group || data.otherId !== chatId)) return;
    setConvo((c) => c && (c.threadId ? c : { ...c, threadId: data.message.threadId }));
    if (e.senderId !== meId) setTyper(e.senderId, false);
    setMessages((list) => upsert(list, data.message));
    if (isEvent(data.message))
      getJSON(`/api/messages?with=${data.message.threadId}`).then(
        (fresh: Conversation | null) =>
          fresh && setConvo((c) => c && { ...c, name: fresh.name, photo: fresh.photo, people: fresh.people, other: fresh.other, seen: fresh.seen, seenAt: fresh.seenAt }),
      );
  });

  useLive<TypingEvent>("typing", (e) => {
    if (e.threadId === threadId && e.userId !== meId) setTyper(e.userId, e.typing);
  });

  useLive<SeenEvent>("seen", (e) => {
    if (e.threadId !== threadId) return;
    if (e.userId === meId) return setConvo((c) => c && { ...c, readAt: Math.max(c.readAt, e.at) });
    setConvo((c) => {
      if (!c) return c;
      const seen = [...c.seen.filter((x) => x.userId !== e.userId), { userId: e.userId, at: e.at }];
      return { ...c, seen, seenAt: Math.max(...seen.map((x) => x.at)) };
    });
  });

  useLive<PresenceEvent>("presence", (e) => {
    const flip = <P extends { id: string; online: boolean; activeAt: number | null }>(p: P) =>
      p.id === e.userId ? { ...p, online: e.online, activeAt: e.online ? p.activeAt : Date.now() } : p;
    setConvo((c) => c && { ...c, other: flip(c.other), people: c.people.map(flip) });
  });

  const ping = (on: boolean) => {
    if (!threadId || (on && Date.now() - lastPing.current < 3000) || (!on && !lastPing.current)) return;
    lastPing.current = on ? Date.now() : 0;
    fetch("/api/messages", { method: "POST", body: JSON.stringify({ threadId, typing: on }), keepalive: true }).catch(() => {});
  };

  const send = async (d: Draft) => {
    const id = `tmp-${++seq.current}`;
    const photo = d.file ? { id, ...(await measure(d.file)) } : null;
    const kind = d.file ? "photo" : d.audio ? "audio" : d.sticker ? "sticker" : d.gif ? "gif" : d.like ? "like" : "text";
    const audio = d.audio ? { url: URL.createObjectURL(d.audio.file), duration: d.audio.duration } : null;
    setMessages((list) => [
      ...list,
      { id, threadId: threadId ?? "", senderId: meId, kind, text: d.text ?? null, photo, sticker: d.sticker ?? null, gif: d.gif ?? null, audio, call: null, story: null, sender: null, target: null, listing: null, createdAt: Date.now(), status: "sending" },
    ]);
    const form = draftForm(d);
    form.set("to", threadId ?? chatId);
    const real = await sendMessage(form).catch(() => null);
    if (!real) return setMessages((list) => list.map((x) => (x.id === id ? { ...x, status: "failed" } : x)));
    setConvo((c) => c && (c.threadId ? c : { ...c, threadId: real.threadId }));
    setMessages((list) => (list.some((x) => x.id === real.id) ? list.filter((x) => x.id !== id) : list.map((x) => (x.id === id ? real : x))));
  };

  const loadOlder = async () => {
    const first = messages.find((m) => !m.status);
    if (!threadId || !convo?.more || !first || loadingOlder.current) return;
    loadingOlder.current = true;
    const data: { messages: Message[]; more: boolean } | null = await getJSON(`/api/messages?thread=${threadId}&before=${first.createdAt}_${first.id}`);
    loadingOlder.current = false;
    if (!data) return;
    setMessages((list) => [...data.messages.filter((m) => !list.some((x) => x.id === m.id)), ...list]);
    setConvo((c) => c && { ...c, more: data.more });
  };

  const loadUntil = async (id: string) => {
    if (messages.some((m) => m.id === id)) return true;
    const first = messages.find((m) => !m.status);
    if (!threadId || !first || !convo?.more) return false;
    const got: Message[] = [];
    let before = `${first.createdAt}_${first.id}`;
    let more = true;
    while (more) {
      const data: { messages: Message[]; more: boolean } | null = await getJSON(`/api/messages?thread=${threadId}&before=${before}`);
      if (!data?.messages.length) break;
      got.unshift(...data.messages);
      more = data.more;
      if (data.messages.some((m) => m.id === id)) break;
      before = `${data.messages[0].createdAt}_${data.messages[0].id}`;
    }
    setMessages((list) => [...got.filter((m) => !list.some((x) => x.id === m.id)), ...list]);
    setConvo((c) => c && { ...c, more });
    return got.some((m) => m.id === id);
  };

  return { convo, messages, typing, unread, send, ping, loadOlder, loadUntil };
}
