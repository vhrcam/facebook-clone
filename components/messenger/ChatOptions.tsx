"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, ReactNode, Ref } from "react";
import type { Person } from "@/lib/messages";
import { archiveChat } from "./actions";
import { ArchiveIcon, ProfileIcon } from "./icons";

export type ChatTarget = { threadId: string; group: boolean; other: Person; archived: boolean };
export type ChatItem = { label: string; icon: ReactNode; run: () => void };

export function useChatActions(onDone?: () => void) {
  const router = useRouter();
  const items = (c: ChatTarget): ChatItem[] => [
    ...(c.group
      ? []
      : [
          {
            label: "View profile",
            icon: <ProfileIcon />,
            run: () => {
              onDone?.();
              router.push(`/${c.other.username}`);
            },
          },
        ]),
    { label: c.archived ? "Unarchive chat" : "Archive chat", icon: <ArchiveIcon />, run: () => void archiveChat(c.threadId, !c.archived).catch(() => false) },
  ];
  return { items };
}

export function ChatMenu({ items, style, ref, onClose }: { items: ChatItem[]; style: CSSProperties; ref: Ref<HTMLDivElement>; onClose: () => void }) {
  return (
    <div ref={ref} role="menu" style={style} className="animate-pop absolute right-3 z-30 w-[280px] rounded-lg bg-card p-2 shadow-menu">
      {items.map((i) => (
        <button
          key={i.label}
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            i.run();
          }}
          className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-medium hover:bg-hover"
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center text-text">{i.icon}</span>
          {i.label}
        </button>
      ))}
    </div>
  );
}
