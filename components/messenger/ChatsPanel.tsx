"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Avatar } from "@/components/Avatar";
import { Dropdown } from "@/components/groups/Dropdown";
import { BackIcon } from "@/components/feed/icons";
import { CheckIcon, ComposeIcon, DotsIcon, SearchIcon } from "@/components/icons";
import { useLive } from "@/components/live/LiveProvider";
import type { Chat, Folder, Person } from "@/lib/messages";
import { fbAgo } from "@/lib/time";
import { markAllRead } from "./actions";
import { ChatAvatar } from "./ChatAvatar";
import { ChatMenu, useChatActions } from "./ChatOptions";
import { chatTitle, preview } from "./format";
import { ArchiveIcon, ExpandIcon, MutedIcon, RequestsIcon } from "./icons";

type Filter = "all" | "unread" | "groups" | "communities";

const FILTERS: [Filter, string][] = [
  ["all", "All"],
  ["unread", "Unread"],
  ["groups", "Groups"],
  ["communities", "Communities"],
];

const FOLDERS: Record<Folder, { title: string; empty: string }> = {
  requests: { title: "Message requests", empty: "No message requests" },
  archived: { title: "Archived chats", empty: "No archived chats" },
};

const fetchChats = (f: Filter | Folder): Promise<Chat[] | null> =>
  f === "communities"
    ? Promise.resolve([])
    : fetch(`/api/messages?filter=${f}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d?.chats ?? null, () => null);

const round = "grid h-9 w-9 place-items-center rounded-full text-icon hover:bg-hover";

type RowProps = { chat: Chat; meId: string; active: boolean; muted: boolean; menuOpen: boolean; onOpen: () => void; onMenu: (el: HTMLElement) => void };

function ChatRow({ chat, meId, active, muted, menuOpen, onOpen, onMenu }: RowProps) {
  const { other, last, unread } = chat;
  const seenBy = last.senderId === meId ? chat.people.filter((p) => chat.seen.some((s) => s.userId === p.id && s.at >= last.createdAt)) : [];
  return (
    <div className="group relative">
      <button type="button" onClick={onOpen} className={`flex w-full items-center gap-3 rounded-lg p-2 text-left ${active ? "bg-blue-wash" : "hover:bg-hover"}`}>
        <ChatAvatar chat={chat} size={56} />
        <div className="min-w-0 flex-1">
          <div className={`truncate text-[15px] ${unread ? "font-semibold" : "font-medium"}`}>{chatTitle(chat)}</div>
          <div className={`flex text-[13px] ${unread ? "font-semibold text-text" : "text-muted"}`}>
            <span className="truncate">{preview(last, meId, other, chat.group)}</span>
            <span className="shrink-0 whitespace-pre" suppressHydrationWarning>
              {` · ${fbAgo(last.createdAt)}`}
            </span>
          </div>
        </div>
        {muted && <MutedIcon width={16} height={16} aria-label="Muted" className="shrink-0 text-muted" />}
        {unread && <span className="h-3 w-3 shrink-0 rounded-full bg-blue" />}
        {seenBy.length > 0 && (
          <span className="flex shrink-0 -space-x-1">
            {seenBy.slice(0, 3).map((p) => (
              <Avatar key={p.id} user={p} size={14} />
            ))}
          </span>
        )}
      </button>
      <button
        type="button"
        data-chat-options
        aria-label={`More options for ${chatTitle(chat)}`}
        aria-expanded={menuOpen}
        onClick={(e) => onMenu(e.currentTarget)}
        className={`absolute top-1/2 right-4 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-card text-icon shadow-[0_1px_4px_var(--shadow-strong)] hover:bg-hover focus-visible:opacity-100 md:grid ${menuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
      >
        <DotsIcon width={16} height={16} />
      </button>
    </div>
  );
}

function PersonRow({ person, onOpen }: { person: Person; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
      <Avatar user={person} size={36} online={person.online} />
      <span className="truncate text-[15px] font-medium">{person.name}</span>
    </button>
  );
}

export function ChatsSkeleton() {
  return (
    <div className="space-y-1 p-2">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 py-1">
          <span className="h-14 w-14 rounded-full bg-btn" />
          <span className="flex-1 space-y-2">
            <span className="block h-3 w-32 rounded-full bg-btn" />
            <span className="block h-3 w-48 rounded-full bg-btn" />
          </span>
        </div>
      ))}
    </div>
  );
}

export function ChatsPanel({
  meId,
  initial,
  activeId,
  menu: dropdown,
  onOpen,
  onNew,
  onDone,
}: {
  meId: string;
  initial?: Chat[];
  activeId?: string;
  menu?: boolean;
  onOpen: (userId: string, threadId?: string, group?: boolean) => void;
  onNew: () => void;
  onDone?: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [folder, setFolder] = useState<Folder | null>(null);
  const [chats, setChats] = useState<Chat[] | null>(initial ?? null);
  const [q, setQ] = useState("");
  const [people, setPeople] = useState<Person[] | null>(null);
  const [menu, setMenu] = useState<{ chat: Chat; style: CSSProperties } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { items, muted, dialogs } = useChatActions({
    onNavigate: onDone,
    onDeleted: (c) => {
      if (activeId === c.threadId || activeId === c.other.id) router.push("/messages");
    },
  });

  const load = (f: Filter | Folder = folder ?? filter) => fetchChats(f).then((list) => list && setChats(list));
  const go = (f: Folder | null) => {
    setFolder(f);
    setQ("");
    setPeople(null);
    setChats(null);
    load(f ?? filter);
  };

  useEffect(() => {
    if (initial) return;
    let live = true;
    fetchChats("all").then((list) => live && list && setChats(list));
    return () => {
      live = false;
    };
  }, [initial]);

  useEffect(() => {
    if (!q.trim()) return;
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/messages?people=${encodeURIComponent(q.trim())}`).catch(() => null);
      if (res?.ok) setPeople(await res.json());
    }, 150);
    return () => clearTimeout(timer);
  }, [q]);

  useLive("message", () => load());
  useLive("seen", () => load());
  useLive<{ type: string; userId: string; online: boolean }>("presence", (e) => {
    const flip = (p: Person) => (p.id === e.userId ? { ...p, online: e.online, activeAt: Date.now() } : p);
    setChats((list) => list?.map((c) => ({ ...c, other: flip(c.other), people: c.people.map(flip) })) ?? null);
  });

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!menuRef.current?.contains(t) && !t.closest?.("[data-chat-options]")) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const toggleMenu = (chat: Chat, el: HTMLElement) => {
    const panel = el.closest("[data-chats-panel]");
    if (menu?.chat.threadId === chat.threadId || !panel) return setMenu(null);
    const box = panel.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setMenu({ chat, style: r.bottom + 240 > box.bottom ? { bottom: box.bottom - r.top + 4 } : { top: r.bottom - box.top + 4 } });
  };
  const closeMenu = () => menu && setMenu(null);
  const rows = (list: Chat[]) =>
    list.map((c) => (
      <ChatRow
        key={c.threadId}
        chat={c}
        meId={meId}
        active={activeId === c.threadId || activeId === c.other.id}
        muted={muted(c)}
        menuOpen={menu?.chat.threadId === c.threadId}
        onOpen={() => onOpen(c.other.id, c.threadId, c.group)}
        onMenu={(el) => toggleMenu(c, el)}
      />
    ));
  const popup = (
    <>
      {menu && <ChatMenu ref={menuRef} items={items(menu.chat)} style={menu.style} onClose={() => setMenu(null)} />}
      {dialogs}
    </>
  );

  const searching = !!q.trim();

  if (folder)
    return (
      <div data-chats-panel className="relative flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-2 px-2 pt-3 pb-1">
          <button type="button" className={round} aria-label="Back" onClick={() => go(null)}>
            <BackIcon />
          </button>
          <h2 className="text-[20px] font-bold">{FOLDERS[folder].title}</h2>
        </div>
        {folder === "requests" && (
          <p className="px-4 pb-2 text-[13px] text-muted">Open a request to see who&apos;s messaging you. They won&apos;t know you&apos;ve seen it until you reply.</p>
        )}
        <div onScroll={closeMenu} className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {chats === null ? <ChatsSkeleton /> : chats.length ? rows(chats) : <p className="py-6 text-center text-[15px] text-muted">{FOLDERS[folder].empty}</p>}
        </div>
        {popup}
      </div>
    );

  return (
    <div data-chats-panel className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <h2 className="text-[24px] font-bold">Chats</h2>
        <div className="flex">
          <Dropdown
            label="Options"
            button={<DotsIcon />}
            className={round}
            items={[
              { label: "Mark all as read", icon: <CheckIcon width={18} height={18} />, onSelect: () => markAllRead().then(() => load(), () => {}) },
              { label: "Message requests", icon: <RequestsIcon width={18} height={18} />, onSelect: () => go("requests") },
              { label: "Archived chats", icon: <ArchiveIcon width={18} height={18} />, onSelect: () => go("archived") },
            ]}
          />
          {dropdown && (
            <Link href="/messages" className={round} aria-label="See all in Messenger" title="See all in Messenger">
              <ExpandIcon width={18} height={18} />
            </Link>
          )}
          <button type="button" className={round} aria-label="New message" title="New message" onClick={onNew}>
            <ComposeIcon />
          </button>
        </div>
      </div>
      <label className="mx-4 my-2 flex h-9 shrink-0 items-center gap-2 rounded-full bg-input px-3 text-muted">
        <SearchIcon width={16} height={16} />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (!e.target.value.trim()) setPeople(null);
          }}
          placeholder="Search Messenger"
          aria-label="Search Messenger"
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-text outline-none placeholder:text-muted"
        />
      </label>
      {!searching && (
        <div className="flex shrink-0 gap-1 px-4 pb-1">
          {FILTERS.map(([f, label]) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                load(f);
              }}
              className={`h-9 rounded-full px-3 text-[15px] font-semibold ${filter === f ? "bg-blue-soft text-link" : "hover:bg-hover"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div onScroll={closeMenu} className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {searching ? (
          people === null ? (
            <ChatsSkeleton />
          ) : people.length ? (
            people.map((p) => <PersonRow key={p.id} person={p} onOpen={() => onOpen(p.id)} />)
          ) : (
            <p className="py-6 text-center text-[15px] text-muted">No results</p>
          )
        ) : (
          <>
            <button type="button" onClick={() => go("requests")} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-hover">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-btn text-text">
                <RequestsIcon width={18} height={18} />
              </span>
              <span className="text-[15px] font-medium">Message requests</span>
            </button>
            {chats === null ? (
              <ChatsSkeleton />
            ) : chats.length ? (
              rows(chats)
            ) : (
              <p className="py-6 text-center text-[15px] text-muted">{filter === "unread" ? "No unread chats" : filter === "groups" ? "No group chats" : "No chats"}</p>
            )}
          </>
        )}
      </div>
      {dropdown && (
        <Link href="/messages" className="block shrink-0 border-t border-line py-3 text-center text-[15px] font-semibold text-link hover:underline">
          See all in Messenger
        </Link>
      )}
      {popup}
    </div>
  );
}
