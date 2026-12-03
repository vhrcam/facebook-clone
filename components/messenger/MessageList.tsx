"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { LikeSolid } from "@/components/feed/icons";
import type { Person } from "@/lib/messages";
import { stamp } from "./format";
import { SendingIcon, SentIcon } from "./icons";
import { StoryReply } from "./StoryReply";
import type { Msg } from "./useConversation";

const GAP = 15 * 60_000;
const GROUP = 5 * 60_000;

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter() : null;
const bigEmoji = (text: string | null) =>
  !!text && /^[\p{Extended_Pictographic}\p{Emoji_Component}‍️]+$/u.test(text) && !/^[\d#*]+$/.test(text) && (segmenter ? [...segmenter.segment(text)].length <= 3 : text.length <= 6);

function shape(mine: boolean, first: boolean, last: boolean) {
  const side = mine ? ["rounded-tr-[4px]", "rounded-br-[4px]"] : ["rounded-tl-[4px]", "rounded-bl-[4px]"];
  return `rounded-[18px] ${first ? "" : side[0]} ${last ? "" : side[1]}`;
}

function Body({ m, mine, first, last, compact, onImage }: { m: Msg; mine: boolean; first: boolean; last: boolean; compact?: boolean; onImage: () => void }) {
  const title = stamp(m.createdAt);
  if (m.kind === "like") return <LikeSolid width={compact ? 32 : 40} height={compact ? 32 : 40} className="text-blue" aria-label="Like" />;
  if (m.kind === "photo" && m.photo)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={m.photo.url}
        alt=""
        title={title}
        onLoad={onImage}
        className={`block w-auto object-cover ${shape(mine, first, last)} ${compact ? "max-h-[240px] max-w-[200px]" : "max-h-[340px] max-w-[320px]"} ${m.status ? "opacity-70" : ""}`}
        style={{ aspectRatio: `${m.photo.width} / ${m.photo.height}` }}
      />
    );
  if (bigEmoji(m.text)) return <span title={title} className="text-[32px] leading-10">{m.text}</span>;
  return (
    <div
      title={title}
      className={`whitespace-pre-wrap break-words px-3 py-2 text-[15px] leading-5 ${shape(mine, first, last)} ${mine ? "bg-blue text-white" : "bg-bubble text-text"}`}
    >
      {m.text}
    </div>
  );
}

function Typing({ other }: { other: Person }) {
  return (
    <div className="mt-2 flex items-end gap-2">
      <Avatar user={other} size={28} />
      <span className="flex h-[34px] items-center gap-1 rounded-[18px] bg-bubble px-3" aria-label={`${other.firstName} is typing`}>
        {[0, 200, 400].map((d) => (
          <span key={d} className="h-2 w-2 animate-pulse rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
        ))}
      </span>
    </div>
  );
}

export function Intro({ other, friends, size = 60 }: { other: Person; friends: boolean; size?: number }) {
  return (
    <div className="flex flex-col items-center px-4 pt-6 pb-4 text-center">
      <Avatar user={other} size={size} />
      <div className="mt-2 text-[17px] font-semibold">{other.name}</div>
      <div className="text-[13px] text-muted">Facebook</div>
      {friends && <div className="text-[13px] text-muted">You&apos;re friends on Facebook</div>}
      <Link href={`/${other.username}`} className="mt-3 rounded-md bg-btn px-3 py-1.5 text-[15px] font-semibold hover:bg-press">
        View profile
      </Link>
    </div>
  );
}

export function MessageList({
  messages,
  meId,
  other,
  typing,
  seenAt,
  more,
  intro,
  compact,
  onTop,
}: {
  messages: Msg[];
  meId: string;
  other: Person;
  typing: boolean;
  seenAt: number;
  more: boolean;
  intro: ReactNode;
  compact?: boolean;
  onTop: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const height = useRef(0);
  const firstId = useRef<string | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const prepended = firstId.current !== null && messages[0]?.id !== firstId.current && messages.some((m) => m.id === firstId.current);
    if (prepended) el.scrollTop += el.scrollHeight - height.current;
    else if (stick.current || messages[messages.length - 1]?.senderId === meId) el.scrollTop = el.scrollHeight;
    firstId.current = messages[0]?.id ?? null;
    height.current = el.scrollHeight;
  }, [messages, typing, meId]);

  const toBottom = () => {
    const el = box.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  };

  let run = messages.length;
  while (run > 0 && messages[run - 1].senderId === meId) run--;
  const trailing = messages.slice(run);
  const seenIndex = trailing.findLastIndex((m) => !m.status && m.createdAt <= seenAt);
  const lastMine = trailing[trailing.length - 1];

  return (
    <div
      ref={box}
      onScroll={(e) => {
        const el = e.currentTarget;
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        height.current = el.scrollHeight;
        if (el.scrollTop < 80 && more) onTop();
      }}
      className={`thin-scrollbar min-h-0 flex-1 overflow-y-auto ${compact ? "px-2" : "px-4"} pb-2`}
    >
      {!more && intro}
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const next = messages[i + 1];
        const mine = m.senderId === meId;
        const time = !prev || m.createdAt - prev.createdAt > GAP;
        const first = time || !!m.story || prev.senderId !== m.senderId || m.createdAt - prev.createdAt > GROUP;
        const last = !next || !!next.story || next.senderId !== m.senderId || next.createdAt - m.createdAt > GROUP;
        const t = i - run;
        const seenHere = mine && t >= 0 && t === seenIndex;
        const statusHere = mine && m === lastMine && t !== seenIndex;
        return (
          <div key={m.id}>
            {time && (
              <div className="py-3 text-center text-[12px] font-medium text-muted" suppressHydrationWarning>
                {stamp(m.createdAt)}
              </div>
            )}
            <div className={`flex items-end gap-2 ${mine ? "justify-end" : ""} ${first && !time ? "mt-2" : "mt-0.5"}`}>
              {!mine && (last ? <Avatar user={other} size={28} /> : <span className="w-7 shrink-0" />)}
              <div className={`flex min-w-0 flex-col ${compact ? "max-w-[75%]" : "max-w-[min(65%,560px)]"} ${mine ? "items-end" : "items-start"}`}>
                {m.story && <StoryReply message={m} mine={mine} />}
                <Body m={m} mine={mine} first={first} last={last} compact={compact} onImage={toBottom} />
              </div>
            </div>
            {seenHere && (
              <div className="mt-0.5 flex justify-end" title={`Seen by ${other.name}`}>
                <Avatar user={other} size={14} />
              </div>
            )}
            {statusHere && (
              <div className="mt-0.5 flex justify-end text-muted">
                {m.status === "failed" ? (
                  <span className="text-[12px] text-red">Failed to send</span>
                ) : m.status === "sending" ? (
                  <span title="Sending">
                    <SendingIcon width={14} height={14} />
                  </span>
                ) : (
                  <span title="Sent">
                    <SentIcon width={14} height={14} />
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
      {typing && <Typing other={other} />}
    </div>
  );
}
