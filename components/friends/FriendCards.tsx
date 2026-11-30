"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { addFriend, cancelFriendRequest, removeSuggestion } from "@/app/(app)/friends/actions";
import { Silhouette } from "@/components/Avatar";
import { Mutual } from "./Mutual";
import { RequestButtons } from "./RequestButtons";

type Person = { id: string; name: string; username: string; avatar: string | null; firstName: string; gender: string };
type MutualData = { count: number; users: Person[] };

function Card({ user, mutual, children }: { user: Person; mutual: MutualData; children: ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-card shadow-card ring-1 ring-line">
      <Link href={`/${user.username}`} className="relative block aspect-square bg-btn">
        {user.avatar ? (
          <Image src={user.avatar} alt={user.name} fill sizes="250px" className="object-cover hover:brightness-95" />
        ) : (
          <Silhouette className="h-full w-full" />
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3">
        <Link href={`/${user.username}`} className="truncate text-[17px] font-semibold hover:underline">
          {user.name}
        </Link>
        <div className="mb-2 h-5">
          <Mutual mutual={mutual} className="text-[15px]" />
        </div>
        <div className="mt-auto">{children}</div>
      </div>
    </div>
  );
}

export function RequestCard({ user, mutual }: { user: Person; mutual: MutualData }) {
  return (
    <Card user={user} mutual={mutual}>
      <RequestButtons fromId={user.id} stacked />
    </Card>
  );
}

export function SuggestionCard({ user, mutual }: { user: Person; mutual: MutualData }) {
  const [state, setState] = useState<"idle" | "sent" | "removed">("idle");
  const [pending, start] = useTransition();
  if (state === "removed") return null;
  const act = (fn: (id: string) => Promise<void>, next: "idle" | "sent" | "removed") =>
    start(async () => {
      await fn(user.id);
      setState(next);
    });
  return (
    <Card user={user} mutual={mutual}>
      {state === "sent" ? (
        <div className="flex flex-col gap-1.5">
          <p className="flex h-9 items-center justify-center text-[13px] text-muted">Request sent</p>
          <button disabled={pending} onClick={() => act(cancelFriendRequest, "idle")} className="h-9 rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <button
            disabled={pending}
            onClick={() => act(addFriend, "sent")}
            className="h-9 rounded-md bg-blue-soft text-[15px] font-semibold text-link hover:brightness-95"
          >
            Add friend
          </button>
          <button disabled={pending} onClick={() => act(removeSuggestion, "removed")} className="h-9 rounded-md bg-btn text-[15px] font-semibold hover:bg-press">
            Remove
          </button>
        </div>
      )}
    </Card>
  );
}

export const cardGrid = "grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2";
