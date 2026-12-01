"use client";

import { useState, useTransition } from "react";
import { addFriend, cancelFriendRequest, confirmFriend } from "@/app/(app)/friends/actions";
import { MessengerIcon, PersonAddIcon, PersonCheckIcon } from "@/components/icons";
import { openChat } from "@/components/shell/ContactsList";

type Rel = "self" | "friends" | "sent" | "received" | "none";

const base = "flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-[15px] font-semibold disabled:opacity-60";

export function PersonActions({ userId, rel: initial }: { userId: string; rel: Rel }) {
  const [rel, setRel] = useState(initial);
  const [pending, start] = useTransition();
  const act = (fn: (id: string) => Promise<void>, next: Rel) =>
    start(async () => {
      await fn(userId);
      setRel(next);
    });
  if (rel === "self") return null;
  if (rel === "friends")
    return (
      <button onClick={() => openChat(userId)} className={`${base} bg-btn text-text hover:bg-press`}>
        <MessengerIcon width={16} height={16} />
        Message
      </button>
    );
  if (rel === "received")
    return (
      <button disabled={pending} onClick={() => act(confirmFriend, "friends")} className={`${base} bg-blue text-white hover:bg-blue-hover`}>
        <PersonCheckIcon width={16} height={16} />
        Confirm
      </button>
    );
  if (rel === "sent")
    return (
      <button disabled={pending} onClick={() => act(cancelFriendRequest, "none")} className={`${base} bg-btn text-text hover:bg-press`}>
        Cancel request
      </button>
    );
  return (
    <button disabled={pending} onClick={() => act(addFriend, "sent")} className={`${base} bg-blue-soft text-link hover:brightness-95`}>
      <PersonAddIcon width={16} height={16} />
      Add friend
    </button>
  );
}
