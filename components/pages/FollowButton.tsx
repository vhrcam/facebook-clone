"use client";

import { useState, useTransition } from "react";
import { declinePageInvite, followPage, unfollowPage } from "@/app/(app)/pages/actions";
import { CheckIcon, PersonAddIcon } from "@/components/icons";

export function FollowButton({ pageId, following: initial, primary, className = "" }: { pageId: string; following: boolean; primary?: boolean; className?: string }) {
  const [following, setFollowing] = useState(initial);
  const [pending, start] = useTransition();
  const look = following ? "bg-btn text-text hover:bg-press" : primary ? "bg-blue text-white hover:bg-blue-hover" : "bg-blue-soft text-link hover:brightness-95";
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={following}
      onClick={() =>
        start(async () => {
          const next = !following;
          setFollowing(next);
          await (next ? followPage(pageId) : unfollowPage(pageId));
        })
      }
      className={`flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-[15px] font-semibold disabled:opacity-60 ${look} ${className}`}
    >
      {following ? <CheckIcon width={16} height={16} /> : <PersonAddIcon width={16} height={16} />}
      {following ? "Following" : "Follow"}
    </button>
  );
}

export function PageInviteButtons({ pageId }: { pageId: string }) {
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  if (done) return <p className="mt-2 text-[13px] text-muted">{done}</p>;
  return (
    <div className="mt-2 flex gap-2">
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            await followPage(pageId);
            setDone("You're following this Page");
          })
        }
        className="h-9 flex-1 rounded-md bg-blue text-[15px] font-semibold text-white hover:bg-blue-hover disabled:opacity-60"
      >
        Follow
      </button>
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            await declinePageInvite(pageId);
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
