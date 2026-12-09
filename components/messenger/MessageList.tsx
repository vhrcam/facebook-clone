"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { LikeSolid } from "@/components/feed/icons";
import { CallMessage } from "@/components/calls/CallMessage";
import { GifImage } from "@/components/feed/Gifs";
import { Sticker } from "@/components/feed/Stickers";
import { formatPrice } from "@/components/marketplace/categories";
import type { ListingCard } from "@/lib/marketplace";
import type { Person, Seen, Thread } from "@/lib/messages";
import { ChatAvatar } from "./ChatAvatar";
import { chatTitle, eventText, isEvent, stamp } from "./format";
import { VoiceClip } from "./VoiceClip";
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

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function marked(text: string | null, q?: string) {
  if (!text || !q) return text;
  return text.split(new RegExp(`(${escapeRe(q)})`, "gi")).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-[#ffd75e] text-[#050505]">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

type BodyProps = { m: Msg; mine: boolean; first: boolean; last: boolean; compact?: boolean; q?: string; peer: Person; onImage: () => void };

function Body({ m, mine, first, last, compact, q, peer, onImage }: BodyProps) {
  const title = stamp(m.createdAt);
  if (m.kind === "like") return <LikeSolid width={compact ? 32 : 40} height={compact ? 32 : 40} className="text-blue" aria-label="Like" />;
  if (m.kind === "sticker") return <Sticker id={m.sticker} size={compact ? 96 : 120} />;
  if (m.kind === "gif" && m.gif) return <GifImage gif={m.gif} max={compact ? 200 : 240} title={title} className={`${shape(mine, first, last)} ${m.status ? "opacity-70" : ""}`} />;
  if (m.kind === "audio" && m.audio) return <VoiceClip id={m.id} url={m.audio.url} duration={m.audio.duration} mine={mine} />;
  if (m.kind === "call" && m.call) return <CallMessage call={m.call} peer={peer} mine={mine} />;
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
      {marked(m.text, q)}
    </div>
  );
}

function Listing({ listing, compact }: { listing: ListingCard; compact?: boolean }) {
  return (
    <Link
      href={`/marketplace/item/${listing.id}`}
      className={`mb-1 block overflow-hidden rounded-[18px] border border-line bg-card hover:bg-hover ${compact ? "w-[200px]" : "w-[240px]"}`}
    >
      {listing.photo && (
        <span className="relative block aspect-square w-full bg-wash">
          <Image src={listing.photo} alt={listing.title} fill sizes="240px" className="object-cover" />
        </span>
      )}
      <span className="block px-3 py-2">
        <span className="block truncate text-[15px] font-semibold">{listing.title}</span>
        <span className="block truncate text-[13px] text-muted">
          {listing.status === "sold" ? "Sold" : formatPrice(listing.price)}
          {listing.location ? ` · ${listing.location}` : ""}
        </span>
      </span>
    </Link>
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

export function GroupIntro({ chat, size = 60 }: { chat: Pick<Thread, "group" | "name" | "photo" | "people">; size?: number }) {
  return (
    <div className="flex flex-col items-center px-4 pt-6 pb-4 text-center">
      <ChatAvatar chat={chat} size={size} online={false} />
      <div className="mt-2 text-[17px] font-semibold">{chatTitle(chat)}</div>
      <div className="text-[13px] text-muted">{chat.people.length + 1} members</div>
    </div>
  );
}

export function MessageList({
  messages,
  meId,
  people,
  group,
  typing,
  seen,
  more,
  intro,
  compact,
  find,
  onTop,
}: {
  messages: Msg[];
  meId: string;
  people: Person[];
  group: boolean;
  typing: string[];
  seen: Seen[];
  more: boolean;
  intro: ReactNode;
  compact?: boolean;
  find?: { id: string; q: string } | null;
  onTop: () => void;
}) {
  const other = people[0];
  const seenAt = group ? 0 : (seen.find((x) => x.userId === other?.id)?.at ?? 0);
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

  useEffect(() => {
    const el = box.current;
    const target = find && el?.querySelector<HTMLElement>(`[data-mid="${find.id}"]`);
    if (!el || !target) return;
    stick.current = false;
    el.scrollTop += target.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight / 2 + target.offsetHeight / 2;
  }, [find, messages]);

  const toBottom = () => {
    const el = box.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  };

  let run = messages.length;
  while (run > 0 && messages[run - 1].senderId === meId) run--;
  const trailing = messages.slice(run);
  const seenIndex = trailing.findLastIndex((m) => !m.status && m.createdAt <= seenAt);
  const lastMine = trailing[trailing.length - 1];
  const heads = new Map<number, Person[]>();
  if (group)
    for (const p of people) {
      const at = seen.find((x) => x.userId === p.id)?.at ?? 0;
      const i = messages.findLastIndex((m) => !m.status && m.createdAt <= at);
      if (i >= 0 && messages[i].senderId !== p.id) heads.set(i, [...(heads.get(i) ?? []), p]);
    }
  const typers = typing.map((id) => people.find((p) => p.id === id)).filter((p): p is Person => !!p);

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
        const first = time || !!m.story || isEvent(prev) || prev.senderId !== m.senderId || m.createdAt - prev.createdAt > GROUP;
        const last = !next || !!next.story || isEvent(next) || next.senderId !== m.senderId || next.createdAt - m.createdAt > GROUP;
        const t = i - run;
        const seenHere = !group && mine && t >= 0 && t === seenIndex;
        const statusHere = mine && (group ? i === messages.length - 1 && !heads.has(i) : m === lastMine && t !== seenIndex);
        const seenBy = heads.get(i);
        const stampRow = time && (
          <div className="py-3 text-center text-[12px] font-medium text-muted" suppressHydrationWarning>
            {stamp(m.createdAt)}
          </div>
        );
        const headRow = seenBy && (
          <div className="mt-0.5 flex justify-end gap-0.5" title={`Seen by ${seenBy.map((p) => p.name).join(", ")}`}>
            {seenBy.map((p) => (
              <Avatar key={p.id} user={p} size={14} />
            ))}
          </div>
        );
        if (isEvent(m))
          return (
            <div key={m.id}>
              {stampRow}
              <div className="px-4 py-2 text-center text-[12px] text-muted">{eventText(m, meId)}</div>
              {headRow}
            </div>
          );
        return (
          <div key={m.id} data-mid={m.id}>
            {stampRow}
            {group && !mine && first && <div className={`mt-2 ml-9 px-3 text-[12px] text-muted`}>{m.sender?.firstName ?? ""}</div>}
            <div className={`flex items-end gap-2 ${mine ? "justify-end" : ""} ${first && !time && !(group && !mine) ? "mt-2" : "mt-0.5"}`}>
              {!mine && (last ? <Avatar user={group ? (m.sender ?? other) : other} size={28} /> : <span className="w-7 shrink-0" />)}
              <div className={`flex min-w-0 flex-col ${compact ? "max-w-[75%]" : "max-w-[min(65%,560px)]"} ${mine ? "items-end" : "items-start"}`}>
                {m.story && <StoryReply message={m} mine={mine} />}
                {m.listing && <Listing listing={m.listing} compact={compact} />}
                <Body m={m} mine={mine} first={first} last={last} compact={compact} q={find?.q} peer={group ? (m.sender ? { ...other, ...m.sender } : other) : other} onImage={toBottom} />
              </div>
            </div>
            {seenHere && (
              <div className="mt-0.5 flex justify-end" title={`Seen by ${other.name}`}>
                <Avatar user={other} size={14} />
              </div>
            )}
            {headRow}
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
      {typers.map((p) => (
        <Typing key={p.id} other={p} />
      ))}
    </div>
  );
}
