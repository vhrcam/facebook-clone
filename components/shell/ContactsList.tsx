"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CloseIcon, DotsIcon, SearchIcon } from "@/components/icons";
import { Avatar } from "@/components/Avatar";
import { Dropdown } from "@/components/groups/Dropdown";
import { useLive } from "@/components/live/LiveProvider";

type Friend = { id: string; name: string; username: string; avatar: string | null };

export const openChat = (userId: string) => window.dispatchEvent(new CustomEvent("open-chat", { detail: { userId } }));

export function ContactsList({ friends, online: initial }: { friends: Friend[]; online: string[] }) {
  const router = useRouter();
  const [online, setOnline] = useState(() => new Set(initial));
  useLive<{ type: string; userId: string; online: boolean }>("presence", (e) =>
    setOnline((prev) => {
      const next = new Set(prev);
      if (e.online) next.add(e.userId);
      else next.delete(e.userId);
      return next;
    }),
  );
  const [search, setSearch] = useState<string | null>(null);
  const q = search?.trim().toLowerCase() ?? "";
  const sorted = [...friends]
    .filter((f) => !q || f.name.toLowerCase().includes(q))
    .sort((a, b) => Number(online.has(b.id)) - Number(online.has(a.id)));
  return (
    <>
      <div className="flex h-9 items-center justify-between px-2 pb-2">
        {search === null ? (
          <h3 className="text-[17px] font-semibold text-muted">Contacts</h3>
        ) : (
          <label className="mr-2 flex h-8 flex-1 items-center gap-2 rounded-full bg-input px-3">
            <SearchIcon width={14} height={14} className="text-muted" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name"
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
            />
          </label>
        )}
        <span className="flex gap-1 text-muted">
          <button
            aria-label={search === null ? "Search by name" : "Close search"}
            onClick={() => setSearch(search === null ? "" : null)}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-hover"
          >
            {search === null ? <SearchIcon width={16} height={16} /> : <CloseIcon width={14} height={14} />}
          </button>
          <Dropdown
            label="Options"
            button={<DotsIcon width={16} height={16} />}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-hover"
            items={[
              { label: "New message", onSelect: () => router.push("/messages/new") },
              { label: "See all in Messenger", onSelect: () => router.push("/messages") },
            ]}
          />
        </span>
      </div>
      <ul>
      {sorted.map((f) => (
        <li key={f.id}>
          <button onClick={() => openChat(f.id)} className="flex h-[52px] w-full items-center gap-3 rounded-lg px-2 text-left text-[15px] font-medium hover:bg-hover">
            <Avatar user={f} size={36} online={online.has(f.id)} />
            {f.name}
          </button>
        </li>
      ))}
      </ul>
    </>
  );
}
