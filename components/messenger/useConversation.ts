"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLive } from "@/components/live/LiveProvider";
import type { Conversation, Message } from "@/lib/messages";
import { markRead, sendMessage } from "./actions";

export type Msg = Message & { status?: "sending" | "failed" };
export type Draft = { text?: string; like?: boolean; file?: File };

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

function upsert(list: Msg[], m: Message) {
  if (list.some((x) => x.id === m.id)) return list;
  const i = list.findIndex((x) => x.status === "sending" && x.senderId === m.senderId && x.kind === m.kind && (x.kind === "photo" || x.text === m.text));
  return i < 0 ? [...list, m] : list.map((x, j) => (j === i ? m : x));
}

export function useConversation(otherId: string, meId: string, initial: Conversation | null, active: boolean) {
  const [convo, setConvo] = useState(initial);
  const [messages, setMessages] = useState<Msg[]>(initial?.messages ?? []);
  const [typing, setTyping] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastPing = useRef(0);
  const seq = useRef(0);
  const loadingOlder = useRef(false);
  const loaded = useRef(false);
  const threadId = convo?.threadId ?? null;
  const unread = convo ? messages.filter((m) => m.senderId === otherId && m.createdAt > convo.readAt).length : 0;

  useEffect(() => {
    if (initial && !loaded.current) {
      loaded.current = true;
      return;
    }
    let live = true;
    getJSON(`/api/messages?with=${otherId}`).then((c: Conversation | null) => {
      if (!live || !c) return;
      setConvo(c);
      setMessages(c.messages);
    });
    return () => {
      live = false;
    };
  }, [initial, otherId]);

  useEffect(() => {
    if (!active || !unread || !threadId) return;
    markRead(threadId).then(() => setConvo((c) => c && { ...c, readAt: Date.now() }), () => {});
  }, [active, unread, threadId]);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  useLive<MessageEvent>("message", async (e) => {
    const ours = e.threadId === threadId || (!threadId && (e.senderId === otherId || e.senderId === meId));
    if (!ours) return;
    const data: { message: Message; otherId: string } | null = await getJSON(`/api/messages?message=${e.messageId}`);
    if (!data || data.otherId !== otherId) return;
    setConvo((c) => c && (c.threadId ? c : { ...c, threadId: data.message.threadId }));
    if (e.senderId === otherId) {
      clearTimeout(typingTimer.current);
      setTyping(false);
    }
    setMessages((list) => upsert(list, data.message));
  });

  useLive<TypingEvent>("typing", (e) => {
    if (e.threadId !== threadId || e.userId !== otherId) return;
    clearTimeout(typingTimer.current);
    setTyping(e.typing);
    if (e.typing) typingTimer.current = setTimeout(() => setTyping(false), 8000);
  });

  useLive<SeenEvent>("seen", (e) => {
    if (e.threadId !== threadId) return;
    if (e.userId === otherId) setConvo((c) => c && { ...c, seenAt: e.at });
    if (e.userId === meId) setConvo((c) => c && { ...c, readAt: Math.max(c.readAt, e.at) });
  });

  useLive<PresenceEvent>("presence", (e) => {
    if (e.userId !== otherId) return;
    setConvo((c) => c && { ...c, other: { ...c.other, online: e.online, activeAt: e.online ? c.other.activeAt : Date.now() } });
  });

  const ping = (on: boolean) => {
    if (!threadId || (on && Date.now() - lastPing.current < 3000) || (!on && !lastPing.current)) return;
    lastPing.current = on ? Date.now() : 0;
    fetch("/api/messages", { method: "POST", body: JSON.stringify({ threadId, typing: on }), keepalive: true }).catch(() => {});
  };

  const send = async (d: Draft) => {
    const id = `tmp-${++seq.current}`;
    const photo = d.file ? { id, ...(await measure(d.file)) } : null;
    const kind = d.file ? "photo" : d.like ? "like" : "text";
    setMessages((list) => [...list, { id, threadId: threadId ?? "", senderId: meId, kind, text: d.text ?? null, photo, story: null, sender: null, target: null, createdAt: Date.now(), status: "sending" }]);
    const form = new FormData();
    form.set("to", threadId ?? otherId);
    if (d.file) form.set("photo", d.file);
    else if (d.like) form.set("like", "1");
    else form.set("text", d.text ?? "");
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

  return { convo, messages, typing, unread, send, ping, loadOlder };
}
