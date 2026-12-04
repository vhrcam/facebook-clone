"use client";

import { useState, useTransition } from "react";
import { declineGroupInvite, joinGroup } from "@/app/(app)/groups/actions";

export function InviteButtons({ groupId }: { groupId: string }) {
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  if (done) return <p className="mt-2 text-[13px] text-muted">{done}</p>;
  return (
    <div className="mt-2 flex gap-2">
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            const state = await joinGroup(groupId);
            setDone(state === "requested" ? "Request sent" : "You joined the group");
          })
        }
        className="h-9 flex-1 rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60"
      >
        Join group
      </button>
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            await declineGroupInvite(groupId);
            setDone("Invite declined");
          })
        }
        className="h-9 flex-1 rounded-md bg-btn text-[15px] font-semibold text-text hover:bg-press disabled:opacity-60"
      >
        Decline
      </button>
    </div>
  );
}
