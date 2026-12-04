"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { cancelGroupRequest, joinGroup } from "@/app/(app)/groups/actions";
import type { Membership } from "@/lib/groups";

const base = "flex h-9 items-center justify-center rounded-md px-3 text-[15px] font-semibold disabled:opacity-60";

export function JoinButton({ groupId, slug, membership: initial, className = "" }: { groupId: string; slug: string; membership: Membership; className?: string }) {
  const [membership, setMembership] = useState(initial);
  const [pending, start] = useTransition();
  if (membership === "admin" || membership === "member")
    return (
      <Link href={`/groups/${slug}`} className={`${base} bg-blue-soft text-link hover:brightness-95 ${className}`}>
        Visit group
      </Link>
    );
  if (membership === "requested")
    return (
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            await cancelGroupRequest(groupId);
            setMembership("none");
          })
        }
        className={`${base} bg-btn text-text hover:bg-press ${className}`}
      >
        Cancel request
      </button>
    );
  return (
    <button
      disabled={pending}
      onClick={() => start(async () => setMembership(await joinGroup(groupId)))}
      className={`${base} bg-btn text-text hover:bg-press ${className}`}
    >
      Join group
    </button>
  );
}
