"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useLive } from "@/components/live/LiveProvider";

type Friend = { id: string; name: string; username: string; avatar: string | null };

export const openChat = (userId: string) => window.dispatchEvent(new CustomEvent("open-chat", { detail: { userId } }));

export function ContactsList({ friends, online: initial }: { friends: Friend[]; online: string[] }) {
  const [online, setOnline] = useState(() => new Set(initial));
  useLive<{ type: string; userId: string; online: boolean }>("presence", (e) =>
    setOnline((prev) => {
      const next = new Set(prev);
      if (e.online) next.add(e.userId);
      else next.delete(e.userId);
      return next;
    }),
  );
  const sorted = [...friends].sort((a, b) => Number(online.has(b.id)) - Number(online.has(a.id)));
  return (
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
  );
}
