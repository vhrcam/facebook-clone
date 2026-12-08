"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { startCall } from "@/components/calls/startCall";
import { BackIcon } from "@/components/feed/icons";
import { useMe } from "@/components/feed/me";
import { BellIcon, ChevronDown, SearchIcon } from "@/components/icons";
import type { Conversation } from "@/lib/messages";
import { ChatComposer } from "./ChatComposer";
import { ChatAvatar } from "./ChatAvatar";
import { useChatActions } from "./ChatOptions";
import { chatTitle, peerOf, presence } from "./format";
import { GroupDialogs, GroupInfo, type GroupDialog } from "./GroupSettings";
import { InfoIcon, MutedIcon, PhoneIcon, ProfileIcon, VideoCallIcon } from "./icons";
import { GroupIntro, Intro, MessageList } from "./MessageList";
import { useConversation, usePageVisible } from "./useConversation";

const hbtn = "grid h-9 w-9 place-items-center rounded-full text-purple hover:bg-hover";

export function ConversationSkeleton() {
  return (
    <section className="flex min-w-0 flex-1 flex-col rounded-lg bg-card shadow-card">
      <div className="flex h-16 animate-pulse items-center gap-2 px-4 shadow-[0_1px_2px_var(--shadow)]">
        <span className="h-10 w-10 rounded-full bg-btn" />
        <span className="h-3 w-40 rounded-full bg-btn" />
      </div>
    </section>
  );
}

export function ConversationView({ initial }: { initial: Conversation }) {
  const me = useMe();
  const visible = usePageVisible();
  const { convo, messages, typing, send, ping, loadOlder, loadUntil } = useConversation(initial.group ? initial.threadId! : initial.other.id, me.id, initial, visible);
  const router = useRouter();
  const [info, setInfo] = useState(false);
  const [dialog, setDialog] = useState<GroupDialog>(null);
  const [search, setSearch] = useState<{ q: string; asked: string; hits: { id: string }[] | null; i: number } | null>(null);
  const [find, setFind] = useState<{ id: string; q: string } | null>(null);
  const actions = useChatActions({ onDeleted: () => router.push("/messages") });
  const c = convo ?? initial;
  const other = c.other;
  const title = chatTitle(c);
  const status = c.group ? (c.people.some((p) => p.online) ? "Active now" : null) : presence(other);
  const target = c.threadId ? { threadId: c.threadId, group: c.group, other, archived: c.archived, muted: c.muted } : null;
  const muted = !!target && actions.muted(target);

  const jump = async (hits: { id: string }[], i: number, q: string) => {
    setSearch((s) => s && { ...s, hits, i, asked: q });
    if (hits[i] && (await loadUntil(hits[i].id))) setFind({ id: hits[i].id, q });
  };
  const runSearch = async () => {
    const q = search?.q.trim();
    if (!q || !c.threadId) return;
    const res = await fetch(`/api/messages?thread=${c.threadId}&q=${encodeURIComponent(q)}`).catch(() => null);
    const hits: { id: string }[] = res?.ok ? await res.json() : [];
    if (!hits.length) setFind(null);
    jump(hits, 0, q);
  };
  const closeSearch = () => {
    setSearch(null);
    setFind(null);
  };
  const who = (
    <>
      <ChatAvatar chat={c} size={40} />
      <span className="min-w-0">
        <span className="block truncate text-[17px] font-semibold leading-5">{title}</span>
        {status && <span className="block text-[13px] text-muted">{status}</span>}
      </span>
    </>
  );

  return (
    <div className="relative flex min-w-0 flex-1 gap-4">
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-lg md:shadow-card">
        <div className="flex h-16 shrink-0 items-center gap-1 px-2 shadow-[0_1px_2px_var(--shadow)] md:gap-2">
          <Link href="/messages" aria-label="Back to chats" className={`${hbtn} shrink-0 md:hidden`}>
            <BackIcon />
          </Link>
          {c.group ? (
            <button type="button" onClick={() => setInfo(!info)} className="flex min-w-0 items-center gap-2 rounded-md p-1.5 text-left hover:bg-hover">
              {who}
            </button>
          ) : (
            <Link href={`/${other.username}`} className="flex min-w-0 items-center gap-2 rounded-md p-1.5 hover:bg-hover">
              {who}
            </Link>
          )}
          <div className="ml-auto flex">
            {!c.group && (
              <>
                <button type="button" className={hbtn} aria-label="Start a voice call" title="Start a voice call" onClick={() => startCall(peerOf(other), false)}>
                  <PhoneIcon />
                </button>
                <button type="button" className={hbtn} aria-label="Start a video call" title="Start a video call" onClick={() => startCall(peerOf(other), true)}>
                  <VideoCallIcon />
                </button>
              </>
            )}
            <button
              type="button"
              className={`${hbtn} ${info ? "bg-hover" : ""}`}
              aria-label="Conversation information"
              title="Conversation information"
              aria-pressed={info}
              onClick={() => setInfo(!info)}
            >
              <InfoIcon />
            </button>
          </div>
        </div>
        {search && (
          <div className="flex h-14 shrink-0 items-center gap-1 border-b border-line px-3">
            <label className="mr-1 flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-input px-3 text-muted">
              <SearchIcon width={16} height={16} />
              <input
                autoFocus
                value={search.q}
                onChange={(e) => setSearch({ ...search, q: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch();
                  if (e.key === "Escape") closeSearch();
                }}
                placeholder="Search in conversation"
                aria-label="Search in conversation"
                className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-muted"
              />
            </label>
            {search.hits && (
              <span className="shrink-0 px-1 text-[13px] text-muted">{search.hits.length ? `${search.i + 1} of ${search.hits.length}` : "No results"}</span>
            )}
            <button
              type="button"
              aria-label="Older result"
              disabled={!search.hits || search.i >= search.hits.length - 1}
              onClick={() => search.hits && jump(search.hits, search.i + 1, search.asked)}
              className={`${hbtn} disabled:opacity-40`}
            >
              <ChevronDown className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Newer result"
              disabled={!search.hits || search.i <= 0}
              onClick={() => search.hits && jump(search.hits, search.i - 1, search.asked)}
              className={`${hbtn} disabled:opacity-40`}
            >
              <ChevronDown />
            </button>
            <button type="button" onClick={closeSearch} className="h-9 shrink-0 rounded-md px-3 text-[15px] font-semibold text-link hover:bg-hover">
              Done
            </button>
          </div>
        )}
        <MessageList
          messages={messages}
          meId={me.id}
          people={c.people}
          group={c.group}
          typing={typing}
          seen={c.seen}
          more={c.more}
          intro={c.group ? <GroupIntro chat={c} size={72} /> : <Intro other={other} friends={c.friends} size={72} />}
          find={find}
          onTop={loadOlder}
        />
        <ChatComposer key={c.threadId ?? other.id} onSend={send} onTyping={ping} autoFocus />
      </section>
      {info && (
        <aside className="absolute inset-0 z-10 overflow-y-auto bg-card p-4 lg:static lg:w-[300px] lg:shrink-0 lg:rounded-lg lg:shadow-card">
          <button type="button" aria-label="Back to chat" onClick={() => setInfo(false)} className={`${hbtn} -mt-2 -ml-2 lg:hidden`}>
            <BackIcon />
          </button>
          <div className="flex flex-col items-center pt-4 text-center">
            <ChatAvatar chat={c} size={72} />
            <div className="mt-3 text-[17px] font-semibold">{title}</div>
            {status && <div className="text-[13px] text-muted">{status}</div>}
            {c.group && <GroupInfo convo={c} onOpen={setDialog} />}
            <div className={`mt-4 flex gap-6 text-[13px] ${c.group ? "hidden" : ""}`}>
              <Link href={`/${other.username}`} className="flex flex-col items-center gap-1">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
                  <ProfileIcon />
                </span>
                Profile
              </Link>
              <button type="button" disabled={!target} onClick={() => target && actions.mute(target)} className="flex flex-col items-center gap-1">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">{muted ? <MutedIcon /> : <BellIcon />}</span>
                {muted ? "Unmute" : "Mute"}
              </button>
              <button type="button" disabled={!c.threadId} onClick={() => {
                  setSearch({ q: "", asked: "", hits: null, i: 0 });
                  if (!window.matchMedia("(min-width: 1024px)").matches) setInfo(false);
                }} className="flex flex-col items-center gap-1">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
                  <SearchIcon />
                </span>
                Search
              </button>
            </div>
          </div>
          {target && (
            <div className="mt-4 border-t border-line pt-3">
              <h3 className="px-2 pb-1 text-[15px] font-semibold">Privacy &amp; support</h3>
              {actions
                .items(target)
                .filter((i) => i.key === "archive" || i.key === "delete" || i.key === "report")
                .map((i) => (
                  <button key={i.key} type="button" onClick={i.run} className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-medium hover:bg-hover">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-btn">{i.icon}</span>
                    {i.label}
                  </button>
                ))}
            </div>
          )}
        </aside>
      )}
      <GroupDialogs convo={c} open={dialog} onClose={() => setDialog(null)} onLeft={() => router.push("/messages")} />
      {actions.dialogs}
    </div>
  );
}
