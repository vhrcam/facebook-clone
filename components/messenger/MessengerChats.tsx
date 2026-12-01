"use client";

import { usePathname, useRouter } from "next/navigation";
import type { Chat } from "@/lib/messages";
import { ChatsPanel } from "./ChatsPanel";

export function MessengerChats({ meId, initial }: { meId: string; initial: Chat[] }) {
  const router = useRouter();
  const activeId = usePathname().split("/")[3];
  return (
    <ChatsPanel
      meId={meId}
      initial={initial}
      activeId={activeId}
      onOpen={(userId, threadId) => router.push(`/messages/t/${threadId ?? userId}`)}
      onNew={() => router.push("/messages/new")}
    />
  );
}
