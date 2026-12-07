"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMe } from "@/components/feed/me";
import { BellIcon, SearchIcon } from "@/components/icons";
import type { Conversation } from "@/lib/messages";
import { ChatComposer } from "./ChatComposer";
import { ChatAvatar } from "./ChatAvatar";
import { useChatActions } from "./ChatOptions";
import { chatTitle, presence } from "./format";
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
  const { convo, messages, typing, send, ping, loadOlder } = useConversation(initial.group ? initial.threadId! : initial.other.id, me.id, initial, visible);
  const router = useRouter();
  const [info, setInfo] = useState(false);
  const [dialog, setDialog] = useState<GroupDialog>(null);
  const actions = useChatActions();
  const c = convo ?? initial;
  const other = c.other;
  const title = chatTitle(c);
  const status = c.group ? (c.people.some((p) => p.online) ? "Active now" : null) : presence(other);
  const target = c.threadId ? { threadId: c.threadId, group: c.group, other, archived: c.archived, muted: c.muted } : null;
  const muted = !!target && actions.muted(target);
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
    <div className="flex min-w-0 flex-1 gap-4">
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg bg-card shadow-card">
        <div className="flex h-16 shrink-0 items-center gap-2 px-2 shadow-[0_1px_2px_var(--shadow)]">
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
            <button type="button" className={hbtn} aria-label="Start a voice call" title="Start a voice call">
              <PhoneIcon />
            </button>
            <button type="button" className={hbtn} aria-label="Start a video call" title="Start a video call">
              <VideoCallIcon />
            </button>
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
        <MessageList
          messages={messages}
          meId={me.id}
          people={c.people}
          group={c.group}
          typing={typing}
          seen={c.seen}
          more={c.more}
          intro={c.group ? <GroupIntro chat={c} size={72} /> : <Intro other={other} friends={c.friends} size={72} />}
          onTop={loadOlder}
        />
        <ChatComposer key={c.threadId ?? other.id} onSend={send} onTyping={ping} autoFocus />
      </section>
      {info && (
        <aside className="hidden w-[300px] shrink-0 overflow-y-auto rounded-lg bg-card p-4 shadow-card lg:block">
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
              <button type="button" className="flex flex-col items-center gap-1">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-btn hover:bg-press">
                  <SearchIcon />
                </span>
                Search
              </button>
            </div>
          </div>
        </aside>
      )}
      <GroupDialogs convo={c} open={dialog} onClose={() => setDialog(null)} onLeft={() => router.push("/messages")} />
      {actions.dialogs}
    </div>
  );
}
