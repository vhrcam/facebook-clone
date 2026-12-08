"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { startCall } from "@/components/calls/startCall";
import { useMe } from "@/components/feed/me";
import { ChevronDown, CloseIcon } from "@/components/icons";
import { Badge } from "@/components/shell/Badge";
import { useDismiss } from "@/components/shell/useDismiss";
import { ChatComposer } from "./ChatComposer";
import { ChatAvatar } from "./ChatAvatar";
import { useChatActions } from "./ChatOptions";
import { chatTitle, peerOf, presence } from "./format";
import { GroupDialogs, type GroupDialog } from "./GroupSettings";
import { MinimizeIcon, PhoneIcon, VideoCallIcon } from "./icons";
import { GroupIntro, Intro, MessageList } from "./MessageList";
import { useConversation, usePageVisible } from "./useConversation";

const hbtn = "grid h-8 w-8 shrink-0 place-items-center rounded-full text-purple hover:bg-hover";
const item = "block rounded-md px-2 py-2 text-[15px] font-medium hover:bg-hover";

type Props = {
  chatId: string;
  minimized: boolean;
  right: number;
  bottom: number;
  focus: boolean;
  onMinimize: () => void;
  onExpand: () => void;
  onClose: () => void;
};

export function ChatWindow({ chatId, minimized, right, bottom, focus, onMinimize, onExpand, onClose }: Props) {
  const me = useMe();
  const visible = usePageVisible();
  const { convo, messages, typing, unread, send, ping, loadOlder } = useConversation(chatId, me.id, null, !minimized && visible);
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<GroupDialog>(null);
  const actions = useChatActions({ onDeleted: onClose });
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setMenu(false), []);
  useDismiss(menuRef, menu, closeMenu);
  const other = convo?.other;
  const title = convo ? chatTitle(convo) : "";
  const target = convo?.threadId ? { threadId: convo.threadId, group: convo.group, other: convo.other, archived: convo.archived, muted: convo.muted } : null;

  if (minimized)
    return (
      <div className="group fixed z-30" style={{ right: 16, bottom }}>
        <button type="button" onClick={onExpand} aria-label={convo ? `Open chat with ${title}` : "Open chat"} className="relative block rounded-full shadow-[0_2px_8px_var(--shadow-strong)]">
          {convo ? <ChatAvatar chat={convo} size={48} /> : <span className="block h-12 w-12 rounded-full bg-btn" />}
          <Badge count={unread} className="-right-1 -top-1" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="absolute -top-1 -left-1 hidden h-5 w-5 place-items-center rounded-full bg-card text-icon shadow-card group-hover:grid"
        >
          <CloseIcon width={10} height={10} />
        </button>
        {convo && (
          <span className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-card px-3 py-2 text-[15px] font-medium shadow-menu group-hover:block">
            {title}
          </span>
        )}
      </div>
    );

  const status = !convo ? null : convo.group ? (convo.people.some((p) => p.online) ? "Active now" : null) : presence(convo.other);
  return (
    <div
      role="dialog"
      aria-label={convo ? `Chat with ${title}` : "Chat"}
      className="fixed bottom-0 z-30 flex h-[455px] w-[328px] flex-col overflow-hidden rounded-t-lg bg-card shadow-menu"
      style={{ right }}
    >
      <div className="relative flex h-12 shrink-0 items-center gap-0.5 px-1.5 shadow-[0_1px_2px_var(--shadow)]">
        <div ref={menuRef} className="min-w-0 flex-1">
          <button type="button" onClick={() => setMenu(!menu)} className="flex max-w-full items-center gap-2 rounded-md p-1 text-left hover:bg-hover">
            {convo ? <ChatAvatar chat={convo} size={32} /> : <span className="h-8 w-8 shrink-0 rounded-full bg-btn" />}
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-[15px] font-semibold leading-5">
                <span className="truncate">{title}</span>
                <ChevronDown width={12} height={12} className="shrink-0 text-purple" />
              </span>
              {status && <span className="block text-[12px] leading-4 text-muted">{status}</span>}
            </span>
          </button>
          {menu && other && (
            <div className="animate-pop absolute left-2 top-12 z-10 w-[240px] rounded-lg bg-card p-2 shadow-menu">
              <Link href={`/messages/t/${convo.threadId ?? chatId}`} onClick={closeMenu} className={item}>
                Open in Messenger
              </Link>
              {convo.group ? (
                (
                  [
                    ["rename", "Change chat name"],
                    ["add", "Add people"],
                    ["leave", "Leave group"],
                  ] as const
                ).map(([d, label]) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      closeMenu();
                      setDialog(d);
                    }}
                    className={`${item} w-full text-left`}
                  >
                    {label}
                  </button>
                ))
              ) : (
                <Link href={`/${other.username}`} onClick={closeMenu} className={item}>
                  View profile
                </Link>
              )}
              {target && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    actions.mute(target);
                  }}
                  className={`${item} w-full text-left`}
                >
                  {actions.muted(target) ? "Unmute notifications" : "Mute notifications"}
                </button>
              )}
              {target && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    actions.remove(target);
                  }}
                  className={`${item} w-full text-left`}
                >
                  Delete chat
                </button>
              )}
            </div>
          )}
        </div>
        {convo && !convo.group && (
          <>
            <button type="button" className={hbtn} aria-label="Start a voice call" title="Start a voice call" onClick={() => startCall(peerOf(convo.other), false)}>
              <PhoneIcon width={18} height={18} />
            </button>
            <button type="button" className={hbtn} aria-label="Start a video call" title="Start a video call" onClick={() => startCall(peerOf(convo.other), true)}>
              <VideoCallIcon width={18} height={18} />
            </button>
          </>
        )}
        <button type="button" className={hbtn} aria-label="Minimize chat" title="Minimize chat" onClick={onMinimize}>
          <MinimizeIcon width={18} height={18} />
        </button>
        <button type="button" className={hbtn} aria-label="Close chat" title="Close chat" onClick={onClose}>
          <CloseIcon width={18} height={18} />
        </button>
      </div>
      {convo ? (
        <MessageList
          messages={messages}
          meId={me.id}
          people={convo.people}
          group={convo.group}
          typing={typing}
          seen={convo.seen}
          more={convo.more}
          intro={convo.group ? <GroupIntro chat={convo} /> : <Intro other={convo.other} friends={convo.friends} />}
          compact
          onTop={loadOlder}
        />
      ) : (
        <div className="grid flex-1 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-btn border-t-blue" />
        </div>
      )}
      <ChatComposer onSend={send} onTyping={ping} autoFocus={focus} compact />
      {convo && <GroupDialogs convo={convo} open={dialog} onClose={() => setDialog(null)} onLeft={onClose} />}
      {actions.dialogs}
    </div>
  );
}
